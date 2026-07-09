const API_URL = 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('token');

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
};

// Auth API
export const authAPI = {
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  registerStudent: (data) =>
    request('/auth/register/student', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  registerHeadAccountant: (data) =>
    request('/auth/register/head-accountant', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  registerBankStaff: (data) =>
    request('/auth/register/bank', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  registerAccountant: (data) =>
    request('/auth/register/accountant', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getSchoolAccountants: () =>
    request('/auth/school/accountants'),

  changePassword: (currentPassword, newPassword) =>
    request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  getMe: () => request('/auth/me'),
};

// Payment API
export const paymentAPI = {
  create: (data) =>
    request('/payments/create', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMyTransactions: () => request('/payments/my-transactions'),

  getStudentPayments: (matricule) => request(`/payments/student/${matricule}`),

  getAllPayments: (params = '') => request(`/payments${params}`),

  verifyPayment: (id) =>
    request(`/payments/verify/${id}`, {
      method: 'PUT',
    }),

  getReceiptUrl: (id) => `${API_URL}/payments/receipt/${id}`,
};

// Admin API
export const adminAPI = {
  getDashboard: () => request('/admin/dashboard'),

  getAllStudents: (params = '') => request(`/admin/students${params}`),

  getStudentById: (id) => request(`/admin/students/${id}`),

  updateStudent: (id, data) =>
    request(`/admin/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deactivateStudent: (id) =>
    request(`/admin/students/${id}`, { method: 'DELETE' }),

  getBankStaff: () => request('/admin/bank-staff'),

  deactivateBankStaff: (id) =>
    request(`/admin/bank-staff/${id}/deactivate`, { method: 'PUT' }),

  seedAdmin: () =>
    request('/admin/seed', { method: 'POST' }),
};

export default request;
