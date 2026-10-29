import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('paint_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors gracefully
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if expired/invalid
      localStorage.removeItem('paint_auth_token');
      localStorage.removeItem('paint_auth_user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/setup-admin') {
        window.location.href = '/login';
      }
    }
    const message = error.response?.data?.message || (error.response?.status === 500 ? 'Server was momentarily restarting. Please click Sign In again.' : error.message) || 'An error occurred';
    const errors = error.response?.data?.errors || null;
    return Promise.reject({ message, errors, status: error.response?.status });
  }
);

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  setupAdmin: (data) => api.post('/auth/setup-admin', data),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.post('/auth/change-password', data),
  listUsers: () => api.get('/auth/users'),
  createUser: (data) => api.post('/auth/users', data),
  updateUser: (id, data) => api.patch(`/auth/users/${id}`, data),
  deleteUser: (id) => api.delete(`/auth/users/${id}`),
};

export const dashboardApi = {
  getOverview: () => api.get('/dashboard/overview'),
};

export const customersApi = {
  list: (params) => api.get('/customers', { params }),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.patch(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

export const leadsApi = {
  list: (params) => api.get('/leads', { params }),
  getById: (id) => api.get(`/leads/${id}`),
  create: (data) => api.post('/leads', data),
  update: (id, data) => api.patch(`/leads/${id}`, data),
  delete: (id) => api.delete(`/leads/${id}`),
  addActivity: (id, data) => api.post(`/leads/${id}/activities`, data),
  convert: (id, data) => api.post(`/leads/${id}/convert`, data),
};

export const quotationsApi = {
  list: (params) => api.get('/quotations', { params }),
  getById: (id) => api.get(`/quotations/${id}`),
  create: (data) => api.post('/quotations', data),
  update: (id, data) => api.patch(`/quotations/${id}`, data),
  delete: (id) => api.delete(`/quotations/${id}`),
  convertToProject: (id, data) => api.post(`/quotations/${id}/convert-to-project`, data),
};

export const projectsApi = {
  list: (params) => api.get('/projects', { params }),
  getById: (id) => api.get(`/projects/${id}`),
  getByPortalToken: (token) => api.get(`/projects/portal/${token}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.patch(`/projects/${id}`, data),
  updateShades: (id, data) => api.post(`/projects/${id}/shades`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  addMaterial: (id, data) => api.post(`/projects/${id}/materials`, data),
  deleteMaterial: (id, movementId) => api.delete(`/projects/${id}/materials/${movementId}`),
  logWorkerAttendance: (id, data) => api.post(`/projects/${id}/workers/attendance`, data),
  deleteWorkerAttendance: (id, attendanceId) => api.delete(`/projects/${id}/workers/attendance/${attendanceId}`),
  recordCustomerPayment: (id, data) => api.post(`/projects/${id}/payments`, data),
  deleteCustomerPayment: (id, paymentId) => api.delete(`/projects/${id}/payments/${paymentId}`),
};

export const dailyReportsApi = {
  list: (params) => api.get('/daily-work-reports', { params }),
  getById: (id) => api.get(`/daily-work-reports/${id}`),
  create: (data) => api.post('/daily-work-reports', data),
  update: (id, data) => api.patch(`/daily-work-reports/${id}`, data),
  delete: (id) => api.delete(`/daily-work-reports/${id}`),
  review: (id, data) => api.patch(`/daily-work-reports/${id}/review`, data),
};

export const workersApi = {
  list: (params) => api.get('/workers', { params }),
  getById: (id) => api.get(`/workers/${id}`),
  create: (data) => api.post('/workers', data),
  update: (id, data) => api.patch(`/workers/${id}`, data),
  delete: (id) => api.delete(`/workers/${id}`),
};

export const attendanceApi = {
  list: (params) => api.get('/attendance', { params }),
  record: (data) => api.post('/attendance', data),
  bulkRecord: (data) => api.post('/attendance/bulk', data),
  update: (id, data) => api.patch(`/attendance/${id}`, data),
  delete: (id) => api.delete(`/attendance/${id}`),
  getMonthlySummary: (params) => api.get('/attendance/monthly-summary', { params }),
  getWeeklyPayroll: (params) => api.get('/attendance/weekly-payroll', { params }),
  disburseWeeklyPayroll: (data) => api.post('/attendance/weekly-payroll/disburse', data),
};

export const inventoryApi = {
  listMaterials: (params) => api.get('/inventory', { params }),
  getMaterialById: (id) => api.get(`/inventory/${id}`),
  createMaterial: (data) => api.post('/inventory', data),
  updateMaterial: (id, data) => api.patch(`/inventory/${id}`, data),
  deleteMaterial: (id) => api.delete(`/inventory/${id}`),
  recordMovement: (data) => api.post('/inventory/movements', data),
  listSuppliers: () => api.get('/inventory/suppliers'),
  createSupplier: (data) => api.post('/inventory/suppliers', data),
  updateSupplier: (id, data) => api.patch(`/inventory/suppliers/${id}`, data),
  deleteSupplier: (id) => api.delete(`/inventory/suppliers/${id}`),
  listPurchaseOrders: (params) => api.get('/inventory/purchase-orders', { params }),
  getPurchaseOrderById: (id) => api.get(`/inventory/purchase-orders/${id}`),
  createPurchaseOrder: (data) => api.post('/inventory/purchase-orders', data),
  receivePurchaseOrder: (id, data) => api.post(`/inventory/purchase-orders/${id}/receive`, data),
  autoGeneratePurchaseOrder: () => api.get('/inventory/purchase-orders/auto-generate'),
  getDealerKhataSummary: () => api.get('/inventory/dealer-khata'),
  getSupplierKhataLedger: (supplierId) => api.get(`/inventory/dealer-khata/${supplierId}`),
  recordDealerTransaction: (data) => api.post('/inventory/dealer-khata/transaction', data),
};

export const expensesApi = {
  list: (params) => api.get('/expenses', { params }),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.patch(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

export const invoicesApi = {
  list: (params) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  update: (id, data) => api.patch(`/invoices/${id}`, data),
  delete: (id) => api.delete(`/invoices/${id}`),
};

export const paymentsApi = {
  list: (params) => api.get('/payments', { params }),
  record: (data) => api.post('/payments', data),
  update: (id, data) => api.patch(`/payments/${id}`, data),
  updateStatus: (id, data) => api.patch(`/payments/${id}/status`, data),
  delete: (id) => api.delete(`/payments/${id}`),
};

export const reportsApi = {
  getProfitability: (params) => api.get('/reports/profitability', { params }),
  getMaterialConsumption: () => api.get('/reports/material-consumption'),
  getLeadConversion: () => api.get('/reports/lead-conversion'),
};

export const notificationsApi = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/mark-all-read'),
};

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (data) => api.patch('/settings', data),
  getAuditLogs: (params) => api.get('/settings/audit-logs', { params }),
};

export const loyaltyTokensApi = {
  list: (params) => api.get('/loyalty-tokens', { params }),
  log: (data) => api.post('/loyalty-tokens', data),
  updateStatus: (id, data) => api.patch(`/loyalty-tokens/${id}`, data),
  delete: (id) => api.delete(`/loyalty-tokens/${id}`),
};

export default api;
