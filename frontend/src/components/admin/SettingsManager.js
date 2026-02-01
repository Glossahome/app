import React, { useState, useEffect } from 'react';
import { getSettings, updateSettings } from '../../lib/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { toast } from 'sonner';
import { Save } from 'lucide-react';

const SettingsManager = () => {
  const [formData, setFormData] = useState({
    restaurant_name: 'Petrino Order',
    printer_ip: '',
    printer_port: 9100,
    auto_print: true
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await getSettings();
      setFormData(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await updateSettings(formData);
      toast.success('Οι ρυθμίσεις αποθηκεύτηκαν');
    } catch (error) {
      toast.error('Σφάλμα');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-3xl font-bold text-foreground">Ρυθμίσεις Συστήματος</h2>
        <p className="text-muted-foreground">Διαμόρφωση γενικών ρυθμίσεων</p>
      </div>

      <div className="bg-muted rounded-xl border border-border p-6 space-y-6">
        <div className="space-y-2">
          <Label>Όνομα Εστιατορίου</Label>
          <Input
            value={formData.restaurant_name}
            onChange={(e) => setFormData({ ...formData, restaurant_name: e.target.value })}
            data-testid="restaurant-name-input"
          />
        </div>

        <div className="pt-4 border-t border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Ρυθμίσεις Εκτυπωτή</h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>IP Εκτυπωτή</Label>
              <Input
                value={formData.printer_ip}
                onChange={(e) => setFormData({ ...formData, printer_ip: e.target.value })}
                placeholder="192.168.1.100"
                data-testid="printer-ip-input"
              />
              <p className="text-xs text-muted-foreground">
                Η IP διεύθυνση του ESC/POS εκτυπωτή στο τοπικό δίκτυο
              </p>
            </div>

            <div className="space-y-2">
              <Label>Θύρα Εκτυπωτή</Label>
              <Input
                type="number"
                value={formData.printer_port}
                onChange={(e) => setFormData({ ...formData, printer_port: parseInt(e.target.value) })}
                data-testid="printer-port-input"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Αυτόματη Εκτύπωση</Label>
                <p className="text-xs text-muted-foreground">
                  Αυτόματη εκτύπωση παραγγελιών στην κουζίνα/μπαρ
                </p>
              </div>
              <Switch
                checked={formData.auto_print}
                onCheckedChange={(checked) => setFormData({ ...formData, auto_print: checked })}
                data-testid="auto-print-switch"
              />
            </div>
          </div>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full"
          data-testid="save-settings-btn"
        >
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Αποθήκευση...' : 'Αποθήκευση Ρυθμίσεων'}
        </Button>
      </div>

      <div className="bg-accent/50 rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-2">Οδηγίες Εγκατάστασης</h3>
        <div className="text-sm text-muted-foreground space-y-2">
          <p><strong>1. Εγκατάσταση σε Windows:</strong></p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li>Αποθηκεύστε τον φάκελο της εφαρμογής σε τοπικό δίσκο</li>
            <li>Εγκαταστήστε Python 3.11+ και Node.js 18+</li>
            <li>Εκτελέστε pip install -r requirements.txt</li>
            <li>Εκτελέστε yarn install στον φάκελο frontend</li>
          </ul>
          <p className="pt-2"><strong>2. Ρύθμιση Εκτυπωτή:</strong></p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li>Συνδέστε τον ESC/POS εκτυπωτή στο τοπικό δίκτυο</li>
            <li>Εισάγετε την IP διεύθυνση του εκτυπωτή παραπάνω</li>
            <li>Δοκιμάστε την εκτύπωση με μία δοκιμαστική παραγγελία</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SettingsManager;