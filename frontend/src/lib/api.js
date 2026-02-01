import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth
export const login = (pinCode) => api.post('/auth/login', { pin_code: pinCode });

// Tables
export const getTables = () => api.get('/tables');
export const updateTable = (tableId, data) => api.put(`/tables/${tableId}`, data);

// Categories
export const getCategories = () => api.get('/categories');
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

// Modifiers
export const getModifiers = () => api.get('/modifiers');
export const createModifier = (data) => api.post('/modifiers', data);
export const updateModifier = (id, data) => api.put(`/modifiers/${id}`, data);
export const deleteModifier = (id) => api.delete(`/modifiers/${id}`);

// Products
export const getProducts = (categoryId) => api.get('/products', { params: { category_id: categoryId } });
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

// Orders
export const getOrders = (params) => api.get('/orders', { params });
export const createOrder = (data) => api.post('/orders', data);
export const updateOrderStatus = (id, status) => api.patch(`/orders/${id}`, { status });

// Waiters
export const getWaiters = () => api.get('/waiters');
export const createWaiter = (data) => api.post('/waiters', data);
export const deleteWaiter = (id) => api.delete(`/waiters/${id}`);

// Settings
export const getSettings = () => api.get('/settings');
export const updateSettings = (data) => api.put('/settings', data);

// Init
export const initializeData = () => api.post('/init');

// Print
export const printOrder = (orderId) => api.post('/print', { order_id: orderId });