import React, { useState } from 'react';
import { Conversation } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  Plus,
  MessageSquare,
  Search,
  Trash2,
  Edit2,
  Check,
  X,
  FileText,
  Shield,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  UserCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId?: string;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  collapsed,
  onToggleCollapse,
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const isAdmin = user?.role === 'admin';

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const startRename = (c: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(c.id);
    setEditingTitle(c.title);
  };

  const saveRename = (id: string, e: React.MouseEvent | React.FormEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (editingTitle.trim()) {
      onRenameConversation(id, editingTitle.trim());
    }
    setEditingId(null);
  };

  const cancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const confirmDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      onDeleteConversation(id);
    }
  };

  return (
    <aside
      className={`h-[calc(100vh-4rem)] bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 transition-all duration-300 z-20 ${
        collapsed ? 'w-16' : 'w-72'
      }`}
    >
      {/* Top Controls & Role Badge */}
      <div className="p-3 border-b border-slate-800 space-y-2">
        {!collapsed && (
          <div className="flex items-center justify-between px-1">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                isAdmin ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
              }`}
            >
              {isAdmin ? 'Admin Control Center' : 'Student Academic Hub'}
            </span>
            <button
              onClick={onToggleCollapse}
              className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors hidden lg:block"
              title="Collapse Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}

        {!collapsed ? (
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Academic Query</span>
          </button>
        ) : (
          <button
            onClick={onNewChat}
            className="w-10 h-10 mx-auto rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition-colors"
            title="New Chat"
          >
            <Plus className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Search Input */}
      {!collapsed && (
        <div className="px-3 py-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search past conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-800/80 border border-slate-700/60 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>
      )}

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {!collapsed && (
          <p className="px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Conversations History
          </p>
        )}

        {filteredConversations.length === 0 ? (
          !collapsed && (
            <p className="text-xs text-slate-500 text-center py-6 px-4 leading-relaxed">
              {searchTerm ? 'No matching queries.' : 'No active chats. Start a query above!'}
            </p>
          )
        ) : (
          filteredConversations.map((c) => {
            const isActive = c.id === activeConversationId;
            return (
              <div
                key={c.id}
                onClick={() => onSelectConversation(c.id)}
                className={`group relative flex items-center space-x-2 px-3 py-2.5 rounded-xl cursor-pointer text-xs transition-colors ${
                  isActive
                    ? 'bg-slate-800 text-white font-semibold border border-slate-700/80 shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
              >
                <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />

                {!collapsed && (
                  <div className="flex-1 min-w-0 pr-12">
                    {editingId === c.id ? (
                      <form onSubmit={(e) => saveRename(c.id, e)} className="flex items-center space-x-1">
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          className="w-full bg-slate-900 border border-indigo-500 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none"
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                        />
                        <button type="submit" onClick={(e) => saveRename(c.id, e)} className="text-emerald-400 p-0.5">
                          <Check className="w-3 h-3" />
                        </button>
                        <button type="button" onClick={cancelRename} className="text-slate-400 p-0.5">
                          <X className="w-3 h-3" />
                        </button>
                      </form>
                    ) : (
                      <p className="truncate">{c.title}</p>
                    )}
                  </div>
                )}

                {!collapsed && editingId !== c.id && (
                  <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center space-x-1 transition-opacity">
                    <button
                      onClick={(e) => startRename(c, e)}
                      className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-700"
                      title="Rename"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => confirmDelete(c.id, e)}
                      className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-700"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Navigation Shortcuts - STRICT ROLE SEPARATION */}
      <div className="p-2 border-t border-slate-800 space-y-1">
        <button
          onClick={() => navigate('/documents')}
          className={`w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
          title="Document Library"
        >
          <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
          {!collapsed && <span>University Knowledge Base</span>}
        </button>

        {/* ONLY SHOW ADMIN WORKSPACE IF ROLE IS ADMIN */}
        {isAdmin && (
          <button
            onClick={() => navigate('/admin')}
            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold text-amber-300 bg-amber-950/40 border border-amber-800/60 hover:bg-amber-900/60 transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
            title="Admin Workspace"
          >
            <Shield className="w-4 h-4 text-amber-400 shrink-0" />
            {!collapsed && <span>Admin Workspace</span>}
          </button>
        )}
      </div>
    </aside>
  );
};
