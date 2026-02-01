import requests
import json

API_URL = "http://localhost:8001/api"

print("Λήψη κατηγοριών...")
categories = requests.get(f"{API_URL}/categories").json()

# Βρες τα IDs
kafedes_id = next((c['id'] for c in categories if c['name_el'] == 'Καφέδες'), None)
pota_id = next((c['id'] for c in categories if c['name_el'] == 'Ποτά'), None)
fagita_id = next((c['id'] for c in categories if c['name_el'] == 'Φαγητά'), None)
glyka_id = next((c['id'] for c in categories if c['name_el'] == 'Γλυκά'), None)

products = [
    {"name_el": "Εσπρέσο", "description_el": "Διπλό εσπρέσο", "price": 2.5, "category_id": kafedes_id, "department": "bar", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400"},
    {"name_el": "Καπουτσίνο", "description_el": "Με αφρόγαλα", "price": 3.0, "category_id": kafedes_id, "department": "bar", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400"},
    {"name_el": "Freddo Cappuccino", "description_el": "Κρύος καπουτσίνο", "price": 3.5, "category_id": kafedes_id, "department": "bar", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400"},
    {"name_el": "Κόκα Κόλα", "description_el": "330ml", "price": 2.0, "category_id": pota_id, "department": "bar", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400"},
    {"name_el": "Νερό", "description_el": "500ml", "price": 0.5, "category_id": pota_id, "department": "bar", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400"},
    {"name_el": "Μπύρα", "description_el": "Heineken 330ml", "price": 3.5, "category_id": pota_id, "department": "bar", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400"},
    {"name_el": "Σαλάτα Χωριάτικη", "description_el": "Με φέτα", "price": 6.5, "category_id": fagita_id, "department": "kitchen", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400"},
    {"name_el": "Μουσακάς", "description_el": "Παραδοσιακός", "price": 8.5, "category_id": fagita_id, "department": "kitchen", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400"},
    {"name_el": "Σουβλάκι Χοιρινό", "description_el": "Με πίτα", "price": 3.0, "category_id": fagita_id, "department": "kitchen", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400"},
    {"name_el": "Τιραμισού", "description_el": "Ιταλικό γλυκό", "price": 4.5, "category_id": glyka_id, "department": "kitchen", "modifier_ids": [], "image_url": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400"},
]

print(f"\nΠροσθήκη {len(products)} προϊόντων...")
for i, product in enumerate(products, 1):
    try:
        response = requests.post(f"{API_URL}/products", json=product)
        if response.status_code == 200:
            print(f"✓ {i}. {product['name_el']}")
        else:
            print(f"✗ {i}. {product['name_el']} - Σφάλμα")
    except Exception as e:
        print(f"✗ {i}. {product['name_el']} - {e}")

print("\n✓ Ολοκληρώθηκε!")
