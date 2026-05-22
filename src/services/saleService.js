import { request } from './api';
export const saleService = {
  listar: () => request('/sales'),
  criar: (data) => request('/sales', { method: 'POST', body: JSON.stringify(data) }),
};