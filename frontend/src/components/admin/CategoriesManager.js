import React, { useState, useEffect } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../lib/api';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner';
import { Plus, Edit, Trash2 } from 'lucide-react';

const CategoriesManager = () => {
  const [categories, setCategories] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name_el: '',
    icon: 'Coffee',
    department: 'kitchen',
    order: 0
  });

  const iconOptions = ['Coffee', 'Wine', 'UtensilsCrossed', 'Cake', 'Pizza', 'Salad', 'Beer', 'IceCream'];

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const handleSubmit = async () => {
    try {
      const data = {
        ...formData,
        order: parseInt(formData.order)
      };

      if (editingCategory) {
        await updateCategory(editingCategory.id, data);
        toast.success('Η κατηγορία ενημερώθηκε');
      } else {
        await createCategory(data);
        toast.success('Η κατηγορία δημιουργήθηκε');
      }
      setShowDialog(false);
      resetForm();
      loadCategories();
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Είστε σίγουροι;')) return;
    try {
      await deleteCategory(id);
      toast.success('Διαγράφηκε');
      loadCategories();
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const openDialog = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData(category);
    } else {
      resetForm();
    }
    setShowDialog(true);
  };

  const resetForm = () => {
    setEditingCategory(null);
    setFormData({
      name_el: '',
      icon: 'Coffee',
      department: 'kitchen',
      order: 0
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Διαχείριση Κατηγοριών</h2>
          <p className="text-muted-foreground">Οργάνωση κατηγοριών προϊόντων</p>
        </div>
        <Button onClick={() => openDialog()} data-testid="add-category-btn">
          <Plus className="h-4 w-4 mr-2" />
          Προσθήκη Κατηγορίας
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(category => (
          <div key={category.id} className="bg-muted rounded-xl border border-border p-4" data-testid={`category-card-${category.name_el}`}>
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-xl font-semibold text-foreground">{category.name_el}</h3>
                <p className="text-sm text-muted-foreground">
                  {category.department === 'kitchen' ? 'Κουζίνα' : 'Μπαρ'} • Σειρά: {category.order}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => openDialog(category)}
                data-testid={`edit-category-${category.name_el}`}
              >
                <Edit className="h-4 w-4 mr-1" />
                Επεξεργασία
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDelete(category.id)}
                data-testid={`delete-category-${category.name_el}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-muted border-border">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {editingCategory ? 'Επεξεργασία Κατηγορίας' : 'Προσθήκη Κατηγορίας'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Όνομα</Label>
              <Input
                value={formData.name_el}
                onChange={(e) => setFormData({ ...formData, name_el: e.target.value })}
                placeholder="π.x. Καφέδες"
                data-testid="category-name-input"
              />
            </div>
            <div>
              <Label>Τμήμα</Label>
              <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })}>
                <SelectTrigger data-testid="category-department-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kitchen">Κουζίνα</SelectItem>
                  <SelectItem value="bar">Μπαρ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Εικονίδιο</Label>
              <Select value={formData.icon} onValueChange={(value) => setFormData({ ...formData, icon: value })}>
                <SelectTrigger data-testid="category-icon-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {iconOptions.map(icon => (
                    <SelectItem key={icon} value={icon}>{icon}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Σειρά</Label>
              <Input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                data-testid="category-order-input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Άκυρο
            </Button>
            <Button onClick={handleSubmit} data-testid="save-category-btn">
              Αποθήκευση
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CategoriesManager;