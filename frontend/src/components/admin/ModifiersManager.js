import React, { useState, useEffect } from 'react';
import { getModifiers, createModifier, updateModifier, deleteModifier } from '../../lib/api';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, X } from 'lucide-react';

const ModifiersManager = () => {
  const [modifiers, setModifiers] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingModifier, setEditingModifier] = useState(null);
  const [formData, setFormData] = useState({
    name_el: '',
    type: 'radio',
    options: [{ name_el: '', price: 0 }]
  });

  useEffect(() => {
    loadModifiers();
  }, []);

  const loadModifiers = async () => {
    try {
      const response = await getModifiers();
      setModifiers(response.data);
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const handleSubmit = async () => {
    try {
      const data = {
        ...formData,
        options: formData.options.map(opt => ({
          ...opt,
          price: parseFloat(opt.price)
        }))
      };

      if (editingModifier) {
        await updateModifier(editingModifier.id, data);
        toast.success('Η υποκατηγορία ενημερώθηκε');
      } else {
        await createModifier(data);
        toast.success('Η υποκατηγορία δημιουργήθηκε');
      }
      setShowDialog(false);
      resetForm();
      loadModifiers();
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Είστε σίγουροι;')) return;
    try {
      await deleteModifier(id);
      toast.success('Διαγράφηκε');
      loadModifiers();
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const openDialog = (modifier = null) => {
    if (modifier) {
      setEditingModifier(modifier);
      setFormData(modifier);
    } else {
      resetForm();
    }
    setShowDialog(true);
  };

  const resetForm = () => {
    setEditingModifier(null);
    setFormData({
      name_el: '',
      type: 'radio',
      options: [{ name_el: '', price: 0 }]
    });
  };

  const addOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, { name_el: '', price: 0 }]
    });
  };

  const removeOption = (index) => {
    setFormData({
      ...formData,
      options: formData.options.filter((_, i) => i !== index)
    });
  };

  const updateOption = (index, field, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Διαχείριση Υποκατηγοριών</h2>
          <p className="text-muted-foreground">Προσθήκη επιλογών στα προϊόντα</p>
        </div>
        <Button onClick={() => openDialog()} data-testid="add-modifier-btn">
          <Plus className="h-4 w-4 mr-2" />
          Προσθήκη Υποκατηγορίας
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modifiers.map(modifier => (
          <div key={modifier.id} className="bg-muted rounded-xl border border-border p-4" data-testid={`modifier-card-${modifier.name_el}`}>
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-xl font-semibold text-foreground">{modifier.name_el}</h3>
                <p className="text-sm text-muted-foreground">
                  {modifier.type === 'radio' ? 'Μονή επιλογή' : 'Πολλαπλή επιλογή'}
                </p>
              </div>
            </div>
            <div className="space-y-1 mb-3">
              {modifier.options.map((opt, idx) => (
                <div key={idx} className="text-sm text-muted-foreground flex justify-between">
                  <span>{opt.name_el}</span>
                  {opt.price > 0 && <span className="text-primary">+{opt.price.toFixed(2)}€</span>}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => openDialog(modifier)}
                data-testid={`edit-modifier-${modifier.name_el}`}
              >
                <Edit className="h-4 w-4 mr-1" />
                Επεξεργασία
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDelete(modifier.id)}
                data-testid={`delete-modifier-${modifier.name_el}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-muted border-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {editingModifier ? 'Επεξεργασία Υποκατηγορίας' : 'Προσθήκη Υποκατηγορίας'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Όνομα</Label>
              <Input
                value={formData.name_el}
                onChange={(e) => setFormData({ ...formData, name_el: e.target.value })}
                placeholder="π.x. Ζάχαρη"
                data-testid="modifier-name-input"
              />
            </div>
            <div>
              <Label>Τύπος</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger data-testid="modifier-type-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="radio">Μονή Επιλογή</SelectItem>
                  <SelectItem value="checkbox">Πολλαπλή Επιλογή</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label>Επιλογές</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addOption}
                  data-testid="add-option-btn"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Προσθήκη
                </Button>
              </div>
              <div className="space-y-2">
                {formData.options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={option.name_el}
                      onChange={(e) => updateOption(index, 'name_el', e.target.value)}
                      placeholder="Όνομα επιλογής"
                      className="flex-1"
                      data-testid={`option-name-${index}`}
                    />
                    <Input
                      type="number"
                      step="0.01"
                      value={option.price}
                      onChange={(e) => updateOption(index, 'price', e.target.value)}
                      placeholder="Τιμή"
                      className="w-24"
                      data-testid={`option-price-${index}`}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(index)}
                      disabled={formData.options.length === 1}
                      data-testid={`remove-option-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Άκυρο
            </Button>
            <Button onClick={handleSubmit} data-testid="save-modifier-btn">
              Αποθήκευση
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ModifiersManager;