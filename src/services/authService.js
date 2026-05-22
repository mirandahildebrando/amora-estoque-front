import { request } from './api';

export const authService = {

  async login(data) {

    const companyId = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    localStorage.setItem('companyId', companyId);

    return companyId;
  },

  logout() {

    localStorage.removeItem('companyId');
  },
};