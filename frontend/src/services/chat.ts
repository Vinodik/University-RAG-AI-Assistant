import { api } from './api';
import { Conversation, ConversationDetail, ChatResponse } from '../types';

export const chatService = {
  async listConversations(): Promise<Conversation[]> {
    const res = await api.get('/conversations');
    return res.data;
  },

  async createConversation(title?: string): Promise<Conversation> {
    const res = await api.post('/conversations', { title: title || 'New Conversation' });
    return res.data;
  },

  async getConversationDetail(id: string): Promise<ConversationDetail> {
    const res = await api.get(`/conversations/${id}`);
    return res.data;
  },

  async updateConversationTitle(id: string, title: string): Promise<Conversation> {
    const res = await api.patch(`/conversations/${id}`, { title });
    return res.data;
  },

  async deleteConversation(id: string): Promise<void> {
    await api.delete(`/conversations/${id}`);
  },

  async sendMessage(data: { message: string; conversation_id?: string; document_ids?: string[] }): Promise<ChatResponse> {
    const res = await api.post('/chat', data);
    return res.data;
  },

  async retryMessage(messageId: string): Promise<ChatResponse> {
    const res = await api.post(`/chat/${messageId}/retry`);
    return res.data;
  },
};
