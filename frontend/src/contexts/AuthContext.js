import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [waiter, setWaiter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if waiter is stored in localStorage
    const storedWaiter = localStorage.getItem('waiter');
    if (storedWaiter) {
      setWaiter(JSON.parse(storedWaiter));
    }
    setLoading(false);
  }, []);

  const login = (waiterData) => {
    setWaiter(waiterData);
    localStorage.setItem('waiter', JSON.stringify(waiterData));
  };

  const logout = () => {
    setWaiter(null);
    localStorage.removeItem('waiter');
  };

  return (
    <AuthContext.Provider value={{ waiter, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};