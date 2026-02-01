import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Plus } from 'lucide-react';

const ModifierDialog = ({ 
  open, 
  onClose, 
  product, 
  modifiers, 
  selectedModifiers, 
  onModifierToggle,
  notes,
  onNotesChange,
  onAdd 
}) => {
  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-muted border-border max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{product.name_el}</DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-96 space-y-4">
          {product.modifier_ids?.map(modId => {
            const modifier = modifiers.find(m => m.id === modId);
            if (!modifier) return null;
            
            return (
              <div key={modifier.id} className="space-y-2">
                <h4 className="font-semibold text-foreground">{modifier.name_el}</h4>
                <div className="space-y-2">
                  {modifier.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => onModifierToggle(modifier.id, modifier.name_el, option.name_el, option.price)}
                      className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                        selectedModifiers.find(m => m.modifier_id === modifier.id && m.selected_option === option.name_el)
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
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              className="w-full p-3 rounded-lg bg-background border border-border text-foreground"
              rows={3}
              placeholder="Προσθέστε σημειώσεις..."
              data-testid="order-notes-input"
            />
          </div>
        </ScrollArea>

        <DialogFooter className="flex gap-2 pt-4">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
          >
            Άκυρο
          </Button>
          <Button
            className="flex-1 bg-primary hover:bg-primary/90"
            onClick={onAdd}
            data-testid="add-with-modifiers-btn"
          >
            <Plus className="h-4 w-4 mr-2" />
            Προσθήκη
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ModifierDialog;