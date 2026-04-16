import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── Matérias-Primas ─────────────────────────────────────────────
export const getMateriasPrimas = (search = '') =>
  api.get('/materias-primas', { params: { search } }).then((r) => r.data);

export const getMateriaPrima = (id) =>
  api.get(`/materias-primas/${id}`).then((r) => r.data);

export const createMateriaPrima = (data) =>
  api.post('/materias-primas', data).then((r) => r.data);

export const updateMateriaPrima = (id, data) =>
  api.put(`/materias-primas/${id}`, data).then((r) => r.data);

export const deleteMateriaPrima = (id) =>
  api.delete(`/materias-primas/${id}`).then((r) => r.data);

export const getQRCode = (id) =>
  api.get(`/materias-primas/${id}/qrcode`).then((r) => r.data);

// ── Stocks / Movimentações ───────────────────────────────────────
export const getStocks = (params = {}) =>
  api.get('/stocks', { params }).then((r) => r.data);

export const createStock = (data) =>
  api.post('/stocks', data).then((r) => r.data);

export const getDashboard = () =>
  api.get('/stocks/dashboard').then((r) => r.data);

export default api;
