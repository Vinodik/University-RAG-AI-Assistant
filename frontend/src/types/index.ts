export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Source {
  id: string;
  document_id?: string;
  chunk_id?: string;
  document_title?: string;
  page_number?: number;
  section_title?: string;
  excerpt: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  sources?: Source[];
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count?: number;
}

export interface ConversationDetail extends Conversation {
  messages: Message[];
}

export interface DocumentItem {
  id: string;
  owner_id?: string;
  title: string;
  original_filename: string;
  file_type: 'pdf' | 'docx' | 'txt';
  file_size: number;
  page_count: number;
  processing_status: 'pending' | 'processing' | 'indexed' | 'failed';
  processing_error?: string;
  uploaded_at: string;
  indexed_at?: string;
  chunk_count?: number;
}

export interface ChatResponse {
  conversation_id: string;
  message_id: string;
  content: string;
  sources: Source[];
}

export interface AdminStats {
  total_users: number;
  total_documents: number;
  total_vector_chunks: number;
  system_status: string;
}
