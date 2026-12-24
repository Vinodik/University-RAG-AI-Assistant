import React, { useState, useEffect, useRef } from 'react';
import { Conversation, Message, Source } from '../types';
import { chatService } from '../services/chat';
import { Sidebar } from '../components/layout/Sidebar';
import { Header } from '../components/common/Header';
import { WelcomeScreen } from '../components/chat/WelcomeScreen';
import { ChatMessage } from '../components/chat/ChatMessage';
import { ChatComposer } from '../components/chat/ChatComposer';
import { SourcePanel } from '../components/chat/SourcePanel';
import { DocumentViewerModal } from '../components/documents/DocumentViewerModal';
import { Loader2 } from 'lucide-react';

export const ChatPage: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Source Panel state
  const [activeSources, setActiveSources] = useState<Source[]>([]);
  const [selectedSource, setSelectedSource] = useState<Source | null>(null);
  const [showSourcePanel, setShowSourcePanel] = useState(false);

  // Document Viewer Modal
  const [viewerDocId, setViewerDocId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchConversations = async () => {
    try {
      const list = await chatService.listConversations();
      setConversations(list);
    } catch (err) {
      console.error('Failed to list conversations:', err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Fetch messages when active conversation changes
  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      setActiveSources([]);
      setShowSourcePanel(false);
      return;
    }

    const loadMessages = async () => {
      setLoadingMessages(true);
      try {
        const detail = await chatService.getConversationDetail(activeConvId);
        setMessages(detail.messages);

        // Extract latest assistant sources
        const assistantMsgs = detail.messages.filter((m) => m.role === 'assistant' && m.sources && m.sources.length > 0);
        if (assistantMsgs.length > 0) {
          const lastMsg = assistantMsgs[assistantMsgs.length - 1];
          setActiveSources(lastMsg.sources || []);
        }
      } catch (err) {
        console.error('Failed to load conversation messages:', err);
      } finally {
        setLoadingMessages(false);
      }
    };

    loadMessages();
  }, [activeConvId]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleNewChat = () => {
    setActiveConvId(undefined);
    setMessages([]);
    setActiveSources([]);
    setShowSourcePanel(false);
  };

  const handleSendMessage = async (text: string, attachedDocIds?: string[]) => {
    setSending(true);

    // Optimistically insert user message
    const tempUserMsg: Message = {
      id: 'temp-' + Date.now(),
      conversation_id: activeConvId || '',
      role: 'user',
      content: text,
      status: 'completed',
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const response = await chatService.sendMessage({
        message: text,
        conversation_id: activeConvId,
        document_ids: attachedDocIds,
      });

      // Update active conversation ID if created new
      if (!activeConvId) {
        setActiveConvId(response.conversation_id);
      }

      // Refetch full messages & conversation list to sync
      await fetchConversations();
      const updatedDetail = await chatService.getConversationDetail(response.conversation_id);
      setMessages(updatedDetail.messages);

      if (response.sources && response.sources.length > 0) {
        setActiveSources(response.sources);
        setShowSourcePanel(true);
      }
    } catch (err: any) {
      alert('Failed to process message: ' + (err.response?.data?.detail || err.message));
    } finally {
      setSending(false);
    }
  };

  const handleRetry = async (messageId: string) => {
    setSending(true);
    try {
      const res = await chatService.retryMessage(messageId);
      if (activeConvId) {
        const updatedDetail = await chatService.getConversationDetail(activeConvId);
        setMessages(updatedDetail.messages);
        if (res.sources && res.sources.length > 0) {
          setActiveSources(res.sources);
          setShowSourcePanel(true);
        }
      }
    } catch (err: any) {
      alert('Retry failed: ' + (err.response?.data?.detail || err.message));
    } finally {
      setSending(false);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await chatService.deleteConversation(id);
      if (activeConvId === id) {
        handleNewChat();
      }
      await fetchConversations();
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  };

  const handleRenameConversation = async (id: string, newTitle: string) => {
    try {
      await chatService.updateConversationTitle(id, newTitle);
      await fetchConversations();
    } catch (err) {
      console.error('Failed to rename conversation:', err);
    }
  };

  const handleSelectSource = (src: Source) => {
    setSelectedSource(src);
    setShowSourcePanel(true);
  };

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-white transition-colors overflow-hidden ambient-bg">
      <Header onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          conversations={conversations}
          activeConversationId={activeConvId}
          onSelectConversation={(id) => setActiveConvId(id)}
          onNewChat={handleNewChat}
          onDeleteConversation={handleDeleteConversation}
          onRenameConversation={handleRenameConversation}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Main Conversation Canvas */}
        <main className="flex-1 flex flex-col min-w-0 bg-slate-950/90 backdrop-blur-md transition-colors relative">
          <div className="flex-1 overflow-y-auto">
            {loadingMessages ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
              </div>
            ) : messages.length === 0 ? (
              <WelcomeScreen onSelectPrompt={(prompt) => handleSendMessage(prompt)} />
            ) : (
              <div className="divide-y divide-slate-900/60 pb-10">
                {messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    onSelectSource={handleSelectSource}
                    onRetryMessage={handleRetry}
                  />
                ))}

                {/* Sending / Processing indicator */}
                {sending && (
                  <div className="py-6 px-6 bg-slate-900/80 flex items-center space-x-3 text-xs font-semibold text-slate-300 animate-pulse">
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                    <span>Searching 19 University Knowledge Base Vaults & Generating Grounded Answer...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Chat Input Composer */}
          <ChatComposer onSendMessage={handleSendMessage} loading={sending} />
        </main>

        {/* Right Source Panel */}
        {showSourcePanel && (
          <SourcePanel
            sources={activeSources}
            activeSource={selectedSource}
            onClose={() => setShowSourcePanel(false)}
            onPreviewDocument={(docId) => setViewerDocId(docId)}
          />
        )}
      </div>

      {/* Interactive Document Viewer Modal */}
      {viewerDocId && (
        <DocumentViewerModal
          documentId={viewerDocId}
          onClose={() => setViewerDocId(null)}
        />
      )}
    </div>
  );
};
