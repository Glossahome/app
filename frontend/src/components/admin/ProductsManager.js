import React, { useState, useEffect } from 'react';
import { getProducts, getCategories, getModifiers, createProduct, updateProduct, deleteProduct } from '../../lib/api';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Image as ImageIcon } from 'lucide-react';

const ProductsManager = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modifiers, setModifiers] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name_el: '',
    description_el: '',
    price: '',
    category_id: '',
    image_url: '',
    department: 'kitchen',
    modifier_ids: []
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [prodsRes, catsRes, modsRes] = await Promise.all([
        getProducts(),
        getCategories(),
        getModifiers()
      ]);
      setProducts(prodsRes.data);
      setCategories(catsRes.data);
      setModifiers(modsRes.data);
    } catch (error) {
      toast.error('Σφάλμα φόρτωσης');
    }
  };

  const handleSubmit = async () => {
    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price)
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
        toast.success('Το προϊόν ενημερώθηκε');
      } else {
        await createProduct(data);
        toast.success('Το προϊόν δημιουργήθηκε');
      }
      setShowDialog(false);
      resetForm();
      loadData();
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Είστε σίγουροι;')) return;
    try {
      await deleteProduct(id);
      toast.success('Διαγράφηκε');
      loadData();
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const openDialog = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name_el: product.name_el,
        description_el: product.description_el,
        price: product.price.toString(),
        category_id: product.category_id,
        image_url: product.image_url,
        department: product.department,
        modifier_ids: product.modifier_ids
      });
    } else {
      resetForm();
    }
    setShowDialog(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({
      name_el: '',
      description_el: '',
      price: '',
      category_id: '',
      image_url: '',
      department: 'kitchen',
      modifier_ids: []
    });
  };

  const toggleModifier = (modId) => {
    setFormData(prev => ({
      ...prev,
      modifier_ids: prev.modifier_ids.includes(modId)
        ? prev.modifier_ids.filter(id => id !== modId)
        : [...prev.modifier_ids, modId]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Διαχείριση Προϊόντων</h2>
          <p className="text-muted-foreground">Προσθήκη και επεξεργασία προϊόντων</p>
        </div>
        <Button onClick={() => openDialog()} data-testid="add-product-btn">
          <Plus className="h-4 w-4 mr-2" />
          Προσθήκη Προϊόντος
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map(product => (
          <div key={product.id} className="bg-muted rounded-xl border border-border overflow-hidden" data-testid={`product-card-${product.name_el}`}>
            {product.image_url ? (
              <img src={product.image_url} alt={product.name_el} className="w-full h-40 object-cover" />
            ) : (
              <div className="w-full h-40 bg-accent flex items-center justify-center">
                <ImageIcon className="h-12 w-12 text-muted-foreground" />
              </div>
            )}
            <div className="p-4 space-y-2">
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-lg text-foreground">{product.name_el}</h3>
                <Badge variant={product.department === 'kitchen' ? 'default' : 'outline'}>
                  {product.department === 'kitchen' ? 'Κουζίνα' : 'Μπαρ'}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{product.description_el}</p>
              <p className="text-xl font-bold text-primary">{product.price.toFixed(2)}€</p>
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openDialog(product)}
                  data-testid={`edit-product-${product.name_el}`}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Επεξεργασία
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(product.id)}
                  data-testid={`delete-product-${product.name_el}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-muted border-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {editingProduct ? 'Επεξεργασία Προϊόντος' : 'Προσθήκη Προϊόντος'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Όνομα</Label>
              <Input
                value={formData.name_el}
                onChange={(e) => setFormData({ ...formData, name_el: e.target.value })}
                placeholder="π.x. Καφές εσπρέσο"
                data-testid="product-name-input"
              />
            </div>
            <div>
              <Label>Περιγραφή</Label>
              <Input
                value={formData.description_el}
                onChange={(e) => setFormData({ ...formData, description_el: e.target.value })}
                placeholder="Περιγραφή προϊόντος"
                data-testid="product-description-input"
              />
            </div>
            <div>
              <Label>Τιμή (€)</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="0.00"
                data-testid="product-price-input"
              />
            </div>
            <div>
              <Label>Κατηγορία</Label>
              <Select value={formData.category_id} onValueChange={(value) => setFormData({ ...formData, category_id: value })}>
                <SelectTrigger data-testid="product-category-select">
                  <SelectValue placeholder="Επιλέξτε κατηγορία" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name_el}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Τμήμα</Label>
              <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })}>
                <SelectTrigger data-testid="product-department-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kitchen">Κουζίνα</SelectItem>
                  <SelectItem value="bar">Μπαρ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>URL Εικόνας</Label>
              <Input
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                placeholder="https://example.com/image.jpg"
                data-testid="product-image-input"
              />
            </div>
            <div>
              <Label>Υποκατηγορίες/Modifiers</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {modifiers.map(mod => (
                  <button
                    key={mod.id}
                    onClick={() => toggleModifier(mod.id)}
                    className={`px-3 py-1.5 rounded-lg border-2 transition-all ${
                      formData.modifier_ids.includes(mod.id)
                        ? 'border-primary bg-primary/20 text-primary'
                        : 'border-border bg-background text-foreground hover:bg-accent'
                    }`}
                    data-testid={`modifier-toggle-${mod.name_el}`}
                  >
                    {mod.name_el}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Άκυρο
            </Button>
            <Button onClick={handleSubmit} data-testid="save-product-btn">
              Αποθήκευση
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductsManager;