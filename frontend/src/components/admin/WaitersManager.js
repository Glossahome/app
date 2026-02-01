import React, { useState, useEffect } from 'react';
import { getWaiters, createWaiter, deleteWaiter } from '../../lib/api';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { toast } from 'sonner';
import { Plus, Trash2, User } from 'lucide-react';

const WaitersManager = () => {
  const [waiters, setWaiters] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    pin_code: ''
  });

  useEffect(() => {
    loadWaiters();
  }, []);

  const loadWaiters = async () => {
    try {
      const response = await getWaiters();
      setWaiters(response.data);
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const handleSubmit = async () => {
    try {
      await createWaiter(formData);
      toast.success('Ο σερβιτόρος δημιουργήθηκε');
      setShowDialog(false);
      resetForm();
      loadWaiters();
    } catch (error) {
      toast.error('Σφάλμα - Ο κωδικός υπάρχει ήδη');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Είστε σίγουροι;')) return;
    try {
      await deleteWaiter(id);
      toast.success('Διαγράφηκε');
      loadWaiters();
    } catch (error) {
      toast.error('Σφάλμα');
    }
  };

  const openDialog = () => {
    resetForm();
    setShowDialog(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      pin_code: ''
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Διαχείριση Σερβιτόρων</h2>
          <p className="text-muted-foreground">Προσθήκη και διαχείριση χρηστών</p>
        </div>
        <Button onClick={openDialog} data-testid="add-waiter-btn">
          <Plus className="h-4 w-4 mr-2" />
          Προσθήκη Σερβιτόρου
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {waiters.map(waiter => (
          <div key={waiter.id} className="bg-muted rounded-xl border border-border p-4" data-testid={`waiter-card-${waiter.name}`}>
            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground">{waiter.name}</h3>
                <p className="text-sm text-muted-foreground">PIN: {waiter.pin_code}</p>
              </div>
            </div>
            <Button
              variant="destructive"
              size="sm"
              className="w-full"
              onClick={() => handleDelete(waiter.id)}
              data-testid={`delete-waiter-${waiter.name}`}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Διαγραφή
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-muted border-border">
          <DialogHeader>
            <DialogTitle className="text-2xl">Προσθήκη Σερβιτόρου</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Όνομα</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="π.x. Γιώργος"
                data-testid="waiter-name-input"
              />
            </div>
            <div>
              <Label>Κωδικός PIN (4-6 ψηφία)</Label>
              <Input
                value={formData.pin_code}
                onChange={(e) => setFormData({ ...formData, pin_code: e.target.value })}
                placeholder="1234"
                maxLength={6}
                data-testid="waiter-pin-input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Άκυρο
            </Button>
            <Button onClick={handleSubmit} data-testid="save-waiter-btn">
              Αποθήκευση
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WaitersManager;