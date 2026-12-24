import { api } from './api';
import { DocumentItem } from '../types';

export const documentService = {
  async listDocuments(): Promise<DocumentItem[]> {
    const res = await api.get('/documents');
    return res.data;
  },

  async uploadDocument(file: File, isShared: boolean = false): Promise<DocumentItem> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('is_shared', String(isShared));

    const res = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  async getDocumentDetail(id: string): Promise<DocumentItem> {
    const res = await api.get(`/documents/${id}`);
    return res.data;
  },

  async deleteDocument(id: string): Promise<void> {
    await api.delete(`/documents/${id}`);
  },

  async reindexDocument(id: string): Promise<DocumentItem> {
    const res = await api.post(`/documents/${id}/reindex`);
    return res.data;
  },

  getPreviewUrl(id: string): string {
    const token = localStorage.getItem('rag_token');
    return `/api/v1/documents/${id}/preview?token=${token}`;
  },
};
