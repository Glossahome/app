import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WebSocketProvider } from './contexts/WebSocketContext';
import { Toaster } from './components/ui/sonner';
import { initializeData } from './lib/api';

import Login from './pages/Login';
import Tables from './pages/Tables';
import OrderPage from './pages/OrderPage';
import KitchenDisplay from './pages/KitchenDisplay';
import BarDisplay from './pages/BarDisplay';
import AdminPage from './pages/AdminPage';

const ProtectedRoute = ({ children }) => {
  const { waiter, loading } = useAuth();
  
  if (loading) {
    return <div className="flex items-center justify-center h-screen bg-background">
      <div className="text-foreground">Φόρτωση...</div>
    </div>;
  }
  
  if (!waiter) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

const AppRoutes = () => {
  useEffect(() => {
    // Initialize database on first load
    const init = async () => {
      try {
        await initializeData();
      } catch (error) {
        console.error('Init error:', error);
      }
    };
    init();
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/tables"
        element={
          <ProtectedRoute>
            <Tables />
          </ProtectedRoute>
        }
      />
      <Route
        path="/order/:tableId"
        element={
          <ProtectedRoute>
            <OrderPage />
          </ProtectedRoute>
        }
      />
      <Route path="/kds" element={<KitchenDisplay />} />
      <Route path="/bar" element={<BarDisplay />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminPage />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WebSocketProvider>
          <div className="App">
            <AppRoutes />
            <Toaster position="top-center" richColors />
          </div>
        </WebSocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
