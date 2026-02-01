import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrders, updateOrderStatus } from '../lib/api';
import { useWebSocket } from '../contexts/WebSocketContext';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ScrollArea } from '../components/ui/scroll-area';
import { toast } from 'sonner';
import { ArrowLeft, Clock, ChefHat, Check } from 'lucide-react';

const KitchenDisplay = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all'); // all, new, cooking, ready
  const navigate = useNavigate();
  const { events } = useWebSocket();
  const audioRef = useRef(null);

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    // Listen for new orders
    const lastEvent = events[events.length - 1];
    if (lastEvent?.type === 'new_order') {
      playNotificationSound();
      loadOrders();
    } else if (lastEvent?.type === 'order_updated') {
      loadOrders();
    }
  }, [events]);

  const loadOrders = async () => {
    try {
      const response = await getOrders({ department: 'kitchen' });
      // Filter out completed orders
      const activeOrders = response.data.filter(order => order.status !== 'completed');
      setOrders(activeOrders);
    } catch (error) {
      console.error(error);
    }
  };

  const playNotificationSound = () => {
    // Create a beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
    
    toast.info('Νέα παραγγελία στην κουζίνα!');
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      loadOrders();
    } catch (error) {
      toast.error('Σφάλμα ενημέρωσης');
    }
  };

  const getFilteredOrders = () => {
    if (filter === 'all') return orders;
    return orders.filter(order => order.status === filter);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'new':
        return 'border-blue-500 bg-blue-500/10';
      case 'cooking':
        return 'border-primary bg-primary/10';
      case 'ready':
        return 'border-success bg-success/10';
      default:
        return 'border-border bg-muted';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'new':
        return 'Νέα';
      case 'cooking':
        return 'Σε προετοιμασία';
      case 'ready':
        return 'Έτοιμη';
      default:
        return status;
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' });
  };

  const getElapsedTime = (timestamp) => {
    const now = new Date();
    const orderTime = new Date(timestamp);
    const diffMinutes = Math.floor((now - orderTime) / 60000);
    return `${diffMinutes}′`;
  };

  return (
    <div className="h-screen w-screen bg-black text-white overflow-hidden flex flex-col">
      {/* Header */}
      <div className="h-20 bg-muted border-b-2 border-border flex items-center justify-between px-6 relative z-50">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/tables')}
            className="text-foreground relative z-50"
            data-testid="back-btn"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="flex items-center gap-3">
            <ChefHat className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">ΚΟΥΖΙΝΑ</h1>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
            className="h-12"
            data-testid="filter-all"
          >
            Όλες ({orders.length})
          </Button>
          <Button
            variant={filter === 'new' ? 'default' : 'outline'}
            onClick={() => setFilter('new')}
            className="h-12"
            data-testid="filter-new"
          >
            Νέες ({orders.filter(o => o.status === 'new').length})
          </Button>
          <Button
            variant={filter === 'cooking' ? 'default' : 'outline'}
            onClick={() => setFilter('cooking')}
            className="h-12"
            data-testid="filter-cooking"
          >
            Σε Προετ. ({orders.filter(o => o.status === 'cooking').length})
          </Button>
          <Button
            variant={filter === 'ready' ? 'default' : 'outline'}
            onClick={() => setFilter('ready')}
            className="h-12"
            data-testid="filter-ready"
          >
            Έτοιμες ({orders.filter(o => o.status === 'ready').length})
          </Button>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-bold text-foreground">{new Date().toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' })}</div>
          <div className="text-sm text-muted-foreground">{new Date().toLocaleDateString('el-GR')}</div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto">
        {getFilteredOrders().map(order => (
          <div
            key={order.id}
            className={`flex flex-col bg-muted rounded-xl border-l-4 p-4 space-y-3 ${getStatusColor(order.status)}`}
            data-testid={`order-ticket-${order.id}`}
          >
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <div className="text-3xl font-bold text-foreground">Τραπέζι {order.table_number}</div>
                <div className="text-sm text-muted-foreground">Σερβ.: {order.waiter_name}</div>
              </div>
              <div className="text-right">
                <Badge variant="outline" className="mb-1">{getStatusText(order.status)}</Badge>
                <div className="text-lg font-mono text-foreground">{formatTime(order.timestamp)}</div>
                <div className="text-sm text-warning font-bold">{getElapsedTime(order.timestamp)}</div>
              </div>
            </div>

            {/* Items */}
            <ScrollArea className="flex-1 max-h-64">
              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="bg-background/50 rounded-lg p-3 border border-border">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-lg text-foreground">{item.product_name}</span>
                      <span className="text-xl font-bold text-primary">x{item.quantity}</span>
                    </div>
                    {item.modifiers.length > 0 && (
                      <div className="text-sm text-muted-foreground space-y-0.5 mt-1">
                        {item.modifiers.map((mod, midx) => (
                          <div key={midx}>+ {mod.selected_option}</div>
                        ))}
                      </div>
                    )}
                    {item.notes && (
                      <div className="text-sm text-warning mt-2 font-semibold">Σημ.: {item.notes}</div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Actions */}
            <div className="space-y-2 pt-2">
              {order.status === 'new' && (
                <Button
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-lg font-semibold"
                  onClick={() => handleStatusChange(order.id, 'cooking')}
                  data-testid={`start-cooking-${order.id}`}
                >
                  <ChefHat className="h-5 w-5 mr-2" />
                  Έναρξη Προετοιμασίας
                </Button>
              )}
              {order.status === 'cooking' && (
                <Button
                  className="w-full h-12 bg-success hover:bg-success/90 text-lg font-semibold"
                  onClick={() => handleStatusChange(order.id, 'ready')}
                  data-testid={`mark-ready-${order.id}`}
                >
                  <Check className="h-5 w-5 mr-2" />
                  Έτοιμη
                </Button>
              )}
              {order.status === 'ready' && (
                <Button
                  className="w-full h-12 bg-muted-foreground hover:bg-muted-foreground/90 text-lg font-semibold"
                  onClick={() => handleStatusChange(order.id, 'completed')}
                  data-testid={`complete-order-${order.id}`}
                >
                  Ολοκλήρωση
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {getFilteredOrders().length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <ChefHat className="h-24 w-24 mx-auto mb-4 opacity-20" />
            <p className="text-2xl">Δεν υπάρχουν παραγγελίες</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default KitchenDisplay;