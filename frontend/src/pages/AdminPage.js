import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { ScrollArea } from '../components/ui/scroll-area';
import { ArrowLeft, Package, Tag, Users, Settings as SettingsIcon, Sliders } from 'lucide-react';
import ProductsManager from '../components/admin/ProductsManager';
import CategoriesManager from '../components/admin/CategoriesManager';
import ModifiersManager from '../components/admin/ModifiersManager';
import WaitersManager from '../components/admin/WaitersManager';
import SettingsManager from '../components/admin/SettingsManager';

const AdminPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('products');

  const menuItems = [
    { id: 'products', label: 'Προϊόντα', icon: Package },
    { id: 'categories', label: 'Κατηγορίες', icon: Tag },
    { id: 'modifiers', label: 'Υποκατηγορίες', icon: Sliders },
    { id: 'waiters', label: 'Σερβιτόροι', icon: Users },
    { id: 'settings', label: 'Ρυθμίσεις', icon: SettingsIcon },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'products':
        return <ProductsManager />;
      case 'categories':
        return <CategoriesManager />;
      case 'modifiers':
        return <ModifiersManager />;
      case 'waiters':
        return <WaitersManager />;
      case 'settings':
        return <SettingsManager />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-muted flex flex-col">
        <div className="p-4 border-b border-border">
          <Button
            variant="ghost"
            className="w-full justify-start mb-2"
            onClick={() => navigate('/tables')}
            data-testid="back-to-tables"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Επιστροφή
          </Button>
          <h1 className="text-2xl font-bold text-foreground">Petrino Order</h1>
          <p className="text-sm text-muted-foreground">Διαχείριση</p>
        </div>
        
        <ScrollArea className="flex-1">
          <nav className="p-2 space-y-1">
            {menuItems.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-accent text-foreground'
                  }`}
                  data-testid={`admin-tab-${item.id}`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </ScrollArea>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;