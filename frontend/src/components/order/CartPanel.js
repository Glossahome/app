import React from 'react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { ShoppingCart, Plus, Minus, Trash2 } from 'lucide-react';

const CartPanel = ({ cart, onUpdateQuantity, onRemove, onSubmit, loading }) => {
  const calculateTotal = () => {
    return cart.reduce((sum, item) => {
      let itemTotal = item.price * item.quantity;
      item.modifiers.forEach(mod => {
        itemTotal += mod.price * item.quantity;
      });
      return sum + itemTotal;
    }, 0);
  };

  return (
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
                  onClick={() => onRemove(item.id)}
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
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    data-testid={`decrease-qty-${item.product_name}`}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="font-semibold text-foreground w-8 text-center">{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onUpdateQuantity(item.id, 1)}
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
          className="w-full h-14 text-lg font-semibold bg-primary hover:bg-primary/90 relative z-50"
          onClick={onSubmit}
          disabled={loading || cart.length === 0}
          data-testid="submit-order-btn"
        >
          {loading ? 'Αποστολή...' : 'Αποστολή Παραγγελίας'}
        </Button>
      </div>
    </div>
  );
};

export default CartPanel;