from fastapi import FastAPI, APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from pathlib import Path
import os
import logging
import json
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

manager = ConnectionManager()

# ========== MODELS ==========

class WaiterCreate(BaseModel):
    name: str
    pin_code: str

class Waiter(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    pin_code: str
    active: bool = True

class LoginRequest(BaseModel):
    pin_code: str

class Table(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    number: int
    status: str = "free"  # free, occupied, bill_requested
    current_order_id: Optional[str] = None

class TableUpdate(BaseModel):
    status: Optional[str] = None
    current_order_id: Optional[str] = None

class CategoryCreate(BaseModel):
    name_el: str
    icon: str
    department: str  # kitchen, bar
    order: int = 0

class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name_el: str
    icon: str
    department: str
    order: int

class ModifierOption(BaseModel):
    name_el: str
    price: float = 0.0

class ModifierCreate(BaseModel):
    name_el: str
    type: str  # radio, checkbox
    options: List[ModifierOption]

class Modifier(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name_el: str
    type: str
    options: List[ModifierOption]

class ProductCreate(BaseModel):
    name_el: str
    description_el: Optional[str] = ""
    price: float
    category_id: str
    image_url: Optional[str] = ""
    department: str  # kitchen, bar
    modifier_ids: List[str] = []

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name_el: str
    description_el: str
    price: float
    category_id: str
    image_url: str
    department: str
    modifier_ids: List[str]

class OrderItemModifier(BaseModel):
    modifier_id: str
    modifier_name: str
    selected_option: str
    price: float

class OrderItem(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    price: float
    modifiers: List[OrderItemModifier] = []
    notes: str = ""
    department: str

class OrderCreate(BaseModel):
    table_id: str
    waiter_id: str
    items: List[OrderItem]
    notes: str = ""

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    table_id: str
    table_number: int
    waiter_id: str
    waiter_name: str
    items: List[OrderItem]
    status: str = "new"  # new, cooking, ready, completed
    notes: str
    timestamp: str
    total: float

class OrderStatusUpdate(BaseModel):
    status: str

class SettingsCreate(BaseModel):
    restaurant_name: str = "Petrino Order"
    printer_ip: Optional[str] = ""
    printer_port: int = 9100
    auto_print: bool = True

class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    restaurant_name: str
    printer_ip: str
    printer_port: int
    auto_print: bool

class PrintRequest(BaseModel):
    order_id: str

# ========== WEBSOCKET ==========

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# ========== AUTH ENDPOINTS ==========

@api_router.post("/auth/login")
async def login(request: LoginRequest):
    waiter = await db.waiters.find_one({"pin_code": request.pin_code, "active": True}, {"_id": 0})
    if not waiter:
        raise HTTPException(status_code=401, detail="Λάθος κωδικός")
    return waiter

# ========== WAITER ENDPOINTS ==========

@api_router.get("/waiters", response_model=List[Waiter])
async def get_waiters():
    waiters = await db.waiters.find({}, {"_id": 0}).to_list(1000)
    return waiters

@api_router.post("/waiters", response_model=Waiter)
async def create_waiter(waiter: WaiterCreate):
    # Check if PIN already exists
    existing = await db.waiters.find_one({"pin_code": waiter.pin_code})
    if existing:
        raise HTTPException(status_code=400, detail="Ο κωδικός PIN υπάρχει ήδη")
    
    import uuid
    waiter_id = str(uuid.uuid4())
    doc = {"id": waiter_id, "active": True, **waiter.model_dump()}
    await db.waiters.insert_one(doc)
    return Waiter(**doc)

@api_router.delete("/waiters/{waiter_id}")
async def delete_waiter(waiter_id: str):
    result = await db.waiters.delete_one({"id": waiter_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Δεν βρέθηκε")
    return {"message": "Deleted"}

# ========== TABLE ENDPOINTS ==========

@api_router.get("/tables", response_model=List[Table])
async def get_tables():
    tables = await db.tables.find({}, {"_id": 0}).sort("number", 1).to_list(1000)
    return tables

@api_router.put("/tables/{table_id}")
async def update_table(table_id: str, update: TableUpdate):
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    await db.tables.update_one({"id": table_id}, {"$set": update_data})
    table = await db.tables.find_one({"id": table_id}, {"_id": 0})
    await manager.broadcast({"type": "table_updated", "data": table})
    return table

# ========== CATEGORY ENDPOINTS ==========

@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    categories = await db.categories.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    return categories

@api_router.post("/categories", response_model=Category)
async def create_category(category: CategoryCreate):
    import uuid
    cat_id = str(uuid.uuid4())
    doc = {"id": cat_id, **category.model_dump()}
    await db.categories.insert_one(doc)
    return Category(**doc)

@api_router.put("/categories/{category_id}", response_model=Category)
async def update_category(category_id: str, category: CategoryCreate):
    await db.categories.update_one({"id": category_id}, {"$set": category.model_dump()})
    cat = await db.categories.find_one({"id": category_id}, {"_id": 0})
    return Category(**cat)

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str):
    result = await db.categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Δεν βρέθηκε")
    return {"message": "Deleted"}

# ========== MODIFIER ENDPOINTS ==========

@api_router.get("/modifiers", response_model=List[Modifier])
async def get_modifiers():
    modifiers = await db.modifiers.find({}, {"_id": 0}).to_list(1000)
    return modifiers

@api_router.post("/modifiers", response_model=Modifier)
async def create_modifier(modifier: ModifierCreate):
    import uuid
    mod_id = str(uuid.uuid4())
    doc = {"id": mod_id, **modifier.model_dump()}
    await db.modifiers.insert_one(doc)
    return Modifier(**doc)

@api_router.put("/modifiers/{modifier_id}", response_model=Modifier)
async def update_modifier(modifier_id: str, modifier: ModifierCreate):
    await db.modifiers.update_one({"id": modifier_id}, {"$set": modifier.model_dump()})
    mod = await db.modifiers.find_one({"id": modifier_id}, {"_id": 0})
    return Modifier(**mod)

@api_router.delete("/modifiers/{modifier_id}")
async def delete_modifier(modifier_id: str):
    result = await db.modifiers.delete_one({"id": modifier_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Δεν βρέθηκε")
    return {"message": "Deleted"}

# ========== PRODUCT ENDPOINTS ==========

@api_router.get("/products", response_model=List[Product])
async def get_products(category_id: Optional[str] = None):
    query = {"category_id": category_id} if category_id else {}
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    return products

@api_router.post("/products", response_model=Product)
async def create_product(product: ProductCreate):
    import uuid
    prod_id = str(uuid.uuid4())
    doc = {"id": prod_id, **product.model_dump()}
    await db.products.insert_one(doc)
    return Product(**doc)

@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product: ProductCreate):
    await db.products.update_one({"id": product_id}, {"$set": product.model_dump()})
    prod = await db.products.find_one({"id": product_id}, {"_id": 0})
    return Product(**prod)

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Δεν βρέθηκε")
    return {"message": "Deleted"}

# ========== ORDER ENDPOINTS ==========

@api_router.get("/orders", response_model=List[Order])
async def get_orders(status: Optional[str] = None, department: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    
    orders = await db.orders.find(query, {"_id": 0}).sort("timestamp", -1).to_list(1000)
    
    # Filter by department if specified
    if department:
        filtered_orders = []
        for order in orders:
            filtered_items = [item for item in order["items"] if item["department"] == department]
            if filtered_items:
                order["items"] = filtered_items
                filtered_orders.append(order)
        return filtered_orders
    
    return orders

@api_router.post("/orders", response_model=Order)
async def create_order(order: OrderCreate):
    import uuid
    
    # Get table and waiter info
    table = await db.tables.find_one({"id": order.table_id}, {"_id": 0})
    waiter = await db.waiters.find_one({"id": order.waiter_id}, {"_id": 0})
    
    if not table or not waiter:
        raise HTTPException(status_code=404, detail="Table or Waiter not found")
    
    # Calculate total
    total = 0
    for item in order.items:
        item_total = item.price * item.quantity
        for mod in item.modifiers:
            item_total += mod.price * item.quantity
        total += item_total
    
    order_id = str(uuid.uuid4())
    timestamp = datetime.now(timezone.utc).isoformat()
    
    doc = {
        "id": order_id,
        "table_id": order.table_id,
        "table_number": table["number"],
        "waiter_id": order.waiter_id,
        "waiter_name": waiter["name"],
        "items": [item.model_dump() for item in order.items],
        "status": "new",
        "notes": order.notes,
        "timestamp": timestamp,
        "total": round(total, 2)
    }
    
    await db.orders.insert_one(doc)
    
    # Update table status
    await db.tables.update_one(
        {"id": order.table_id},
        {"$set": {"status": "occupied", "current_order_id": order_id}}
    )
    
    # Broadcast new order
    await manager.broadcast({"type": "new_order", "data": doc})
    
    return Order(**doc)

@api_router.patch("/orders/{order_id}")
async def update_order_status(order_id: str, update: OrderStatusUpdate):
    await db.orders.update_one({"id": order_id}, {"$set": {"status": update.status}})
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    
    # If completed, free the table
    if update.status == "completed":
        await db.tables.update_one(
            {"id": order["table_id"]},
            {"$set": {"status": "free", "current_order_id": None}}
        )
    
    await manager.broadcast({"type": "order_updated", "data": order})
    return order

# ========== SETTINGS ENDPOINTS ==========

@api_router.get("/settings", response_model=Settings)
async def get_settings():
    settings = await db.settings.find_one({}, {"_id": 0})
    if not settings:
        # Create default settings
        import uuid
        default = {
            "id": str(uuid.uuid4()),
            "restaurant_name": "Petrino Order",
            "printer_ip": "",
            "printer_port": 9100,
            "auto_print": True
        }
        await db.settings.insert_one(default)
        return Settings(**default)
    return Settings(**settings)

@api_router.put("/settings", response_model=Settings)
async def update_settings(settings: SettingsCreate):
    existing = await db.settings.find_one({}, {"_id": 0})
    if existing:
        await db.settings.update_one({"id": existing["id"]}, {"$set": settings.model_dump()})
        updated = await db.settings.find_one({"id": existing["id"]}, {"_id": 0})
        return Settings(**updated)
    else:
        import uuid
        doc = {"id": str(uuid.uuid4()), **settings.model_dump()}
        await db.settings.insert_one(doc)
        return Settings(**doc)

# ========== PRINT ENDPOINT ==========

@api_router.post("/print")
async def print_order(request: PrintRequest):
    order = await db.orders.find_one({"id": request.order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Generate ESC/POS commands (simplified for now)
    # In production, this would use python-escpos library
    receipt = f"""
{'='*32}
ΠΕΤΡΙΝΟ ORDER
{'='*32}
Τραπέζι: {order['table_number']}
Σερβιτόρος: {order['waiter_name']}
Ημ/νία: {order['timestamp'][:19]}
{'='*32}
"""
    
    for item in order['items']:
        receipt += f"\n{item['product_name']} x{item['quantity']}"
        receipt += f" {item['price']*item['quantity']:.2f}€\n"
        for mod in item['modifiers']:
            receipt += f"  + {mod['selected_option']}"
            if mod['price'] > 0:
                receipt += f" (+{mod['price']:.2f}€)"
            receipt += "\n"
        if item['notes']:
            receipt += f"  Σημειώσεις: {item['notes']}\n"
    
    receipt += f"\n{'='*32}\n"
    receipt += f"ΣΥΝΟΛΟ: {order['total']:.2f}€\n"
    receipt += f"{'='*32}\n\n\n"
    
    return {"message": "Print command generated", "receipt": receipt}

# ========== INIT DATA ==========

@api_router.post("/init")
async def initialize_data():
    """Initialize database with default data"""
    import uuid
    
    # Create tables (25 tables)
    existing_tables = await db.tables.count_documents({})
    if existing_tables == 0:
        tables = [{" id": str(uuid.uuid4()), "number": i, "status": "free", "current_order_id": None} for i in range(1, 26)]
        await db.tables.insert_many(tables)
    
    # Create default waiter
    existing_waiters = await db.waiters.count_documents({})
    if existing_waiters == 0:
        default_waiter = {
            "id": str(uuid.uuid4()),
            "name": "Admin",
            "pin_code": "1234",
            "active": True
        }
        await db.waiters.insert_one(default_waiter)
    
    # Create sample categories
    existing_cats = await db.categories.count_documents({})
    if existing_cats == 0:
        categories = [
            {"id": str(uuid.uuid4()), "name_el": "Καφέδες", "icon": "Coffee", "department": "bar", "order": 1},
            {"id": str(uuid.uuid4()), "name_el": "Ποτά", "icon": "Wine", "department": "bar", "order": 2},
            {"id": str(uuid.uuid4()), "name_el": "Φαγητά", "icon": "UtensilsCrossed", "department": "kitchen", "order": 3},
            {"id": str(uuid.uuid4()), "name_el": "Γλυκά", "icon": "Cake", "department": "kitchen", "order": 4},
        ]
        await db.categories.insert_many(categories)
    
    return {"message": "Database initialized successfully"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()