import { request } from './api';
export const companyService = {
  listar: () => request('/companies'),
  criar: (data) => request('/companies', { method: 'POST', body: JSON.stringify(data) }),
};