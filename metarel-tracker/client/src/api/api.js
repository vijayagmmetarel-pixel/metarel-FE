import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Leads API
export const leadsAPI = {
  getAll: (filters) => api.get('/leads', { params: filters }),
  getById: (id) => api.get(`/leads/${id}`),
  create: (data) => api.post('/leads', data),
  update: (id, data) => api.put(`/leads/${id}`, data),
  delete: (id) => api.delete(`/leads/${id}`),
  match: (id) => api.post(`/leads/${id}/match`),
}

// Owners API
export const ownersAPI = {
  getAll: (filters) => api.get('/owners', { params: filters }),
  getById: (id) => api.get(`/owners/${id}`),
  create: (data) => api.post('/owners', data),
  update: (id, data) => api.put(`/owners/${id}`, data),
  delete: (id) => api.delete(`/owners/${id}`),
  match: (id) => api.post(`/owners/${id}/match`),
}

// Matches API
export const matchesAPI = {
  getAll: () => api.get('/matches'),
  getByLead: (leadId) => api.get(`/matches/lead/${leadId}`),
  getByOwner: (ownerId) => api.get(`/matches/owner/${ownerId}`),
}

// Follow-ups API
export const followUpsAPI = {
  getAll: (filters) => api.get('/followups', { params: filters }),
  getUpcoming: () => api.get('/followups/upcoming'),
  create: (data) => api.post('/followups', data),
  update: (id, data) => api.put(`/followups/${id}`, data),
  delete: (id) => api.delete(`/followups/${id}`),
}

export default api

