import axios from 'axios';

// Configuração base da API
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para adicionar token em todas as requisições
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros de resposta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido ou expirado
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ========== AUTH ==========

export const authAPI = {
  register: async (data) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  }
};

// ========== EVENTS ==========

export const eventsAPI = {
  list: async (params = {}) => {
    const response = await api.get('/events', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/events/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/events', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/events/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },

  getMyEvents: async () => {
    const response = await api.get('/events/my-events');
    return response.data;
  }
};

// ========== REGISTRATIONS ==========

export const registrationsAPI = {
  register: async (eventId) => {
    const response = await api.post(`/registrations/events/${eventId}`);
    return response.data;
  },

  getMyRegistrations: async () => {
    const response = await api.get('/registrations/my-registrations');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/registrations/${id}`);
    return response.data;
  },

  getEventRegistrations: async (eventId, params = {}) => {
    const response = await api.get(`/registrations/events/${eventId}/list`, { params });
    return response.data;
  },

  approve: async (id) => {
    const response = await api.put(`/registrations/${id}/approve`);
    return response.data;
  },

  reject: async (id) => {
    const response = await api.put(`/registrations/${id}/reject`);
    return response.data;
  },

  checkin: async (registrationId) => {
    const response = await api.post(`/registrations/${registrationId}/checkin`);
    return response.data;
  }
};

export default api;