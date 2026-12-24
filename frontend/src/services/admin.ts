import { api } from './api';
import { AdminStats } from '../types';

export const adminService = {
  async getStats(): Promise<AdminStats> {
    const res = await api.get('/admin/stats');
    return res.data;
  },
};
