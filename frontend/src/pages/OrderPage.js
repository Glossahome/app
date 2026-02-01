import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getCategories, getProducts, getModifiers, createOrder } from '../lib/api';
import { Button } from '../components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ScrollArea } from '../components/ui/scroll-area';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import * as Icons from 'lucide-react';
import CartPanel from '../components/order/CartPanel';
import ModifierDialog from '../components/order/ModifierDialog';

const OrderPage = () => {
  const { tableId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { waiter } = useAuth();
  
  const table = location.state?.table;
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [modifiers, setModifiers] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showModifierDialog, setShowModifierDialog] = useState(false);
  const [tempModifiers, setTempModifiers] = useState([]);
  const [tempNotes, setTempNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadProducts(selectedCategory.id);
    }
  }, [selectedCategory]);

  const loadData = async () => {
    try {
      const [catsRes, modsRes] = await Promise.all([
        getCategories(),
        getModifiers()
      ]);
      setCategories(catsRes.data);
      setModifiers(modsRes.data);
      if (catsRes.data.length > 0) {
        setSelectedCategory(catsRes.data[0]);
      }
    } catch (error) {
      toast.error('Σφάλμα φόρτωσης');
    }
  };

  const loadProducts = async (categoryId) => {
    try {
      const response = await getProducts(categoryId);
      setProducts(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleProductClick = (product) => {
    if (product.modifier_ids && product.modifier_ids.length > 0) {
      setSelectedProduct(product);
      setTempModifiers([]);
      setTempNotes('');
      setShowModifierDialog(true);
    } else {
      addToCart(product, [], '');
    }
  };

  const addToCart = (product, selectedMods, notes) => {
    const cartItem = {
      id: Date.now() + Math.random(),
      product_id: product.id,
      product_name: product.name_el,
      quantity: 1,
      price: product.price,
      modifiers: selectedMods,
      notes: notes,
      department: product.department
    };
    setCart([...cart, cartItem]);
    toast.success(`${product.name_el} προστέθηκε`);
  };

  const handleModifierToggle = (modId, modName, optionName, price) => {
    const existing = tempModifiers.find(m => m.modifier_id === modId);
    if (existing) {
      setTempModifiers(tempModifiers.map(m => 
        m.modifier_id === modId
          ? { modifier_id: modId, modifier_name: modName, selected_option: optionName, price: price }
          : m
      ));
    } else {
      setTempModifiers([...tempModifiers, {
        modifier_id: modId,
        modifier_name: modName,
        selected_option: optionName,
        price: price
      }]);
    }
  };

  const handleAddWithModifiers = () => {
    if (selectedProduct) {
      addToCart(selectedProduct, tempModifiers, tempNotes);
      setShowModifierDialog(false);
      setSelectedProduct(null);
    }
  };

  const updateCartItemQuantity = (itemId, delta) => {
    setCart(cart.map(item => {
      if (item.id === itemId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(item => item.id !== itemId));
    toast.success('Αφαιρέθηκε από το καλάθι');
  };

  const handleSubmitOrder = async () => {
    if (cart.length === 0) {
      toast.error('Το καλάθι είναι άδειο');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        table_id: tableId,
        waiter_id: waiter.id,
        items: cart.map(item => ({
          product_id: item.product_id,
          product_name: item.product_name,
          quantity: item.quantity,
          price: item.price,
          modifiers: item.modifiers,
          notes: item.notes,
          department: item.department
        })),
        notes: ''
      };
      
      await createOrder(orderData);
      toast.success('Η παραγγελία στάλθηκε!');
      navigate('/tables');
    } catch (error) {
      toast.error('Σφάλμα αποστολής παραγγελίας');
    } finally {
      setLoading(false);
    }
  };

  const getIconComponent = (iconName) => {
    const Icon = Icons[iconName];
    return Icon ? <Icon className="h-5 w-5" /> : <Icons.Coffee className="h-5 w-5" />;
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="h-16 border-b border-border flex items-center justify-between px-4 bg-muted/50">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/tables')}
            data-testid="back-btn"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Τραπέζι {table?.number}</h1>
            <p className="text-xs text-muted-foreground">{waiter?.name}</p>
          </div>
        </div>
        <Badge variant="outline" className="text-base">
          <ShoppingCart className="h-4 w-4 mr-1" />
          {cart.length}
        </Badge>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col">
          <Tabs value={selectedCategory?.id || ""} className="flex flex-col h-full">
            <ScrollArea className="border-b border-border">
              <TabsList className="w-full justify-start bg-transparent p-0 h-auto">
                <div className="flex px-2 py-2 gap-2">
                  {categories.map(cat => (
                    <TabsTrigger
                      key={cat.id}
                      value={cat.id}
                      onClick={() => setSelectedCategory(cat)}
                      className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2 rounded-lg min-w-[120px]"
                      data-testid={`category-tab-${cat.name_el}`}
                    >
                      <span className="mr-2">{getIconComponent(cat.icon)}</span>
                      {cat.name_el}
                    </TabsTrigger>
                  ))}
                </div>
              </TabsList>
            </ScrollArea>

            <ScrollArea className="flex-1">
              <div className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map(product => (
                  <button
                    key={product.id}
                    onClick={() => handleProductClick(product)}
                    className="bg-muted rounded-xl border border-border hover:border-primary/50 transition-all active:scale-95 overflow-hidden"
                    data-testid={`product-${product.name_el}`}
                  >
                    {product.image_url && (
                      <img
                        src={product.image_url}
                        alt={product.name_el}
                        className="w-full h-32 object-cover"
                      />
                    )}
                    <div className="p-3 space-y-1">
                      <h3 className="font-semibold text-foreground text-left">{product.name_el}</h3>
                      <p className="text-sm text-muted-foreground text-left line-clamp-2">{product.description_el}</p>
                      <p className="text-lg font-bold text-primary text-left">{product.price.toFixed(2)}€</p>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </Tabs>
        </div>

        <CartPanel
          cart={cart}
          onUpdateQuantity={updateCartItemQuantity}
          onRemove={removeFromCart}
          onSubmit={handleSubmitOrder}
          loading={loading}
        />
      </div>

      <ModifierDialog
        open={showModifierDialog}
        onClose={() => setShowModifierDialog(false)}
        product={selectedProduct}
        modifiers={modifiers}
        selectedModifiers={tempModifiers}
        onModifierToggle={handleModifierToggle}
        notes={tempNotes}
        onNotesChange={setTempNotes}
        onAdd={handleAddWithModifiers}
      />
    </div>
  );
};

export default OrderPage;
