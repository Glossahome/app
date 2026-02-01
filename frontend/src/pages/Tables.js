import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getTables } from '../lib/api';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { LogOut, Settings, Coffee } from 'lucide-react';

const Tables = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const { waiter, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadTables();
  }, []);

  const loadTables = async () => {
    try {
      const response = await getTables();
      setTables(response.data);
    } catch (error) {
      toast.error('Σφάλμα φόρτωσης τραπεζιών');
    } finally {
      setLoading(false);
    }
  };

  const handleTableClick = (table) => {
    navigate(`/order/${table.id}`, { state: { table } });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Αποσυνδεθήκατε επιτυχώς');
  };

  const getTableColor = (status) => {
    switch (status) {
      case 'free':
        return 'bg-muted hover:bg-accent border-border';
      case 'occupied':
        return 'bg-primary/20 hover:bg-primary/30 border-primary';
      case 'bill_requested':
        return 'bg-warning/20 hover:bg-warning/30 border-warning';
      default:
        return 'bg-muted hover:bg-accent border-border';
    }
  };

  const getTableStatusText = (status) => {
    switch (status) {
      case 'free':
        return 'Ελεύθερο';
      case 'occupied':
        return 'Κατειλημμένο';
      case 'bill_requested':
        return 'Λογαριασμός';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <Coffee className="w-12 h-12 text-primary animate-pulse mx-auto mb-4" />
          <p className="text-muted-foreground">Φόρτωση...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="h-16 border-b border-border flex items-center justify-between px-4 bg-muted/50">
        <div>
          <h1 className="text-xl font-bold text-foreground">Petrino Order</h1>
          <p className="text-sm text-muted-foreground">Σερβιτόρος: {waiter?.name}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/admin')}
            data-testid="admin-btn"
          >
            <Settings className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            data-testid="logout-btn"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Tables Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-semibold mb-6 text-foreground">Επιλέξτε Τραπέζι</h2>
          <div className="grid grid-cols-5 gap-4">
            {tables.map((table) => (
              <button
                key={table.id}
                onClick={() => handleTableClick(table)}
                className={`aspect-square rounded-xl border-2 transition-all active:scale-95 flex flex-col items-center justify-center space-y-2 ${getTableColor(
                  table.status
                )}`}
                data-testid={`table-btn-${table.number}`}
              >
                <div className="text-4xl font-bold text-foreground">{table.number}</div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {getTableStatusText(table.status)}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="h-20 border-t border-border bg-muted/50 flex items-center justify-around px-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/kds')}
          className="flex flex-col h-16 px-6"
          data-testid="kds-btn"
        >
          <Coffee className="h-6 w-6 mb-1" />
          <span className="text-xs">Κουζίνα</span>
        </Button>
        <Button
          variant="ghost"
          onClick={() => navigate('/bar')}
          className="flex flex-col h-16 px-6"
          data-testid="bar-btn"
        >
          <Coffee className="h-6 w-6 mb-1" />
          <span className="text-xs">Μπαρ</span>
        </Button>
      </div>
    </div>
  );
};

export default Tables;