import { request } from './api';
export const productService = {
  listar: () => request('/products'),
  criar: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
  atualizar: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  excluir: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};