import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getCategories, getProducts, getModifiers, createOrder } from '../lib/api';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { ScrollArea } from '../components/ui/scroll-area';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, ShoppingCart, Plus, Minus, Trash2, Send } from 'lucide-react';
import * as Icons from 'lucide-react';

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

  const calculateTotal = () => {
    return cart.reduce((sum, item) => {
      let itemTotal = item.price * item.quantity;
      item.modifiers.forEach(mod => {
        itemTotal += mod.price * item.quantity;
      });
      return sum + itemTotal;
    }, 0);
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
      {/* Header */}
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
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-base">
            <ShoppingCart className="h-4 w-4 mr-1" />
            {cart.length}
          </Badge>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Menu */}
        <div className="flex-1 flex flex-col">
          {/* Categories */}
          <Tabs value={selectedCategory?.id} className="flex flex-col h-full">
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

            {/* Products Grid */}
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

        {/* Right: Cart */}
        <div className="w-96 border-l border-border flex flex-col bg-muted/30">
          <div className="p-4 border-b border-border">
            <h2 className="text-xl font-bold text-foreground">Παραγγελία</h2>
          </div>
          
          <ScrollArea className="flex-1 p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mb-2" />
                <p>Το καλάθι είναι άδειο</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="bg-background rounded-lg border border-border p-3 space-y-2" data-testid={`cart-item-${item.product_name}`}>
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-foreground flex-1">{item.product_name}</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => removeFromCart(item.id)}
                      data-testid={`remove-item-${item.product_name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {item.modifiers.length > 0 && (
                    <div className="text-xs text-muted-foreground space-y-1">
                      {item.modifiers.map((mod, idx) => (
                        <div key={idx}>+ {mod.selected_option} {mod.price > 0 && `(+${mod.price.toFixed(2)}€)`}</div>
                      ))}
                    </div>
                  )}
                  
                  {item.notes && (
                    <p className="text-xs text-muted-foreground italic">Σημ.: {item.notes}</p>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateCartItemQuantity(item.id, -1)}
                        data-testid={`decrease-qty-${item.product_name}`}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="font-semibold text-foreground w-8 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateCartItemQuantity(item.id, 1)}
                        data-testid={`increase-qty-${item.product_name}`}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <span className="font-bold text-primary">
                      {((item.price + item.modifiers.reduce((sum, m) => sum + m.price, 0)) * item.quantity).toFixed(2)}€
                    </span>
                  </div>
                </div>
              ))
            )}
          </ScrollArea>

          <div className="p-4 border-t border-border space-y-3 bg-muted/50">
            <div className="flex justify-between items-center text-xl font-bold">
              <span className="text-foreground">Σύνολο:</span>
              <span className="text-primary" data-testid="total-amount">{calculateTotal().toFixed(2)}€</span>
            </div>
            <Button
              className="w-full h-14 text-lg font-semibold bg-primary hover:bg-primary/90"
              onClick={handleSubmitOrder}
              disabled={loading || cart.length === 0}
              data-testid="submit-order-btn"
            >
              <Send className="h-5 w-5 mr-2" />
              {loading ? 'Αποστολή...' : 'Αποστολή Παραγγελίας'}
            </Button>
          </div>
        </div>
      </div>

      {/* Modifier Dialog */}
      <Dialog open={showModifierDialog} onOpenChange={setShowModifierDialog}>
        <DialogContent className="bg-muted border-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">{selectedProduct?.name_el}</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="max-h-96 space-y-4">
            {selectedProduct?.modifier_ids?.map(modId => {
              const modifier = modifiers.find(m => m.id === modId);
              if (!modifier) return null;
              
              return (
                <div key={modifier.id} className="space-y-2">
                  <h4 className="font-semibold text-foreground">{modifier.name_el}</h4>
                  <div className="space-y-2">
                    {modifier.options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          const existing = tempModifiers.find(m => m.modifier_id === modifier.id);
                          if (existing) {
                            setTempModifiers(tempModifiers.map(m => 
                              m.modifier_id === modifier.id
                                ? { modifier_id: modifier.id, modifier_name: modifier.name_el, selected_option: option.name_el, price: option.price }
                                : m
                            ));
                          } else {
                            setTempModifiers([...tempModifiers, {
                              modifier_id: modifier.id,
                              modifier_name: modifier.name_el,
                              selected_option: option.name_el,
                              price: option.price
                            }]);
                          }
                        }}
                        className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                          tempModifiers.find(m => m.modifier_id === modifier.id && m.selected_option === option.name_el)
                            ? 'border-primary bg-primary/20'
                            : 'border-border bg-background hover:bg-accent'
                        }`}
                        data-testid={`modifier-option-${option.name_el}`}
                      >
                        <div className="flex justify-between">
                          <span className="font-medium text-foreground">{option.name_el}</span>
                          {option.price > 0 && <span className="text-primary">+{option.price.toFixed(2)}€</span>}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="space-y-2 pt-4">
              <label className="font-semibold text-foreground">Σημειώσεις</label>
              <textarea
                value={tempNotes}
                onChange={(e) => setTempNotes(e.target.value)}
                className="w-full p-3 rounded-lg bg-background border border-border text-foreground"
                rows={3}
                placeholder="Προσθέστε σημειώσεις..."
                data-testid="order-notes-input"
              />
            </div>
          </ScrollArea>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowModifierDialog(false)}
            >
              Άκυρο
            </Button>
            <Button
              className="flex-1 bg-primary hover:bg-primary/90"
              onClick={handleAddWithModifiers}
              data-testid="add-with-modifiers-btn"
            >
              <Plus className="h-4 w-4 mr-2" />
              Προσθήκη
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrderPage;