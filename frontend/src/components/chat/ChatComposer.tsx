import React, { useState, useRef } from 'react';
import { Send, Paperclip, X, FileText, Loader2, Sparkles, Zap } from 'lucide-react';
import { documentService } from '../../services/documents';

interface ChatComposerProps {
  onSendMessage: (message: string, attachedDocIds?: string[]) => void;
  loading: boolean;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({ onSendMessage, loading }) => {
  const [message, setMessage] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<{ id: string; name: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if ((!message.trim() && attachedFiles.length === 0) || loading || uploading) return;
    const docIds = attachedFiles.map((f) => f.id);
    onSendMessage(message.trim(), docIds.length > 0 ? docIds : undefined);
    setMessage('');
    setAttachedFiles([]);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const doc = await documentService.uploadDocument(files[i]);
        setAttachedFiles((prev) => [...prev, { id: doc.id, name: doc.original_filename }]);
      }
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to upload document attachment.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (id: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="p-3 md:p-5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 sticky bottom-0 z-10 transition-all">
      <div className="max-w-3xl mx-auto space-y-2">
        {/* Attachment preview chips */}
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-1">
            {attachedFiles.map((file) => (
              <div
                key={file.id}
                className="flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300 shadow-sm animate-fade-in"
              >
                <FileText className="w-3.5 h-3.5 text-indigo-500" />
                <span className="truncate max-w-[160px] font-mono">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeAttachment(file.id)}
                  className="p-0.5 hover:text-rose-500 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Textarea Composer Container */}
        <div className="relative flex items-center bg-slate-100/90 dark:bg-slate-800/90 border border-slate-300/80 dark:border-slate-700/80 rounded-2xl shadow-lg focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/30 transition-all">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf,.docx,.doc,.txt"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || loading}
            className="p-3 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors disabled:opacity-50"
            title="Attach Document (PDF, DOCX, TXT)"
          >
            {uploading ? <Loader2 className="w-5 h-5 animate-spin text-indigo-500" /> : <Paperclip className="w-5 h-5" />}
          </button>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about regulations, attendance, exam rules, or syllabi..."
            rows={1}
            disabled={loading}
            className="w-full py-3 px-2 bg-transparent text-xs md:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none resize-none max-h-32 min-h-[44px]"
          />

          <button
            type="button"
            onClick={handleSubmit}
            disabled={(!message.trim() && attachedFiles.length === 0) || loading || uploading}
            className="m-1.5 p-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white disabled:opacity-40 transition-all shadow-md shadow-indigo-600/20 shrink-0"
            title="Send Question"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1 font-mono">
          <span className="flex items-center space-x-1">
            <Zap className="w-3 h-3 text-indigo-500" />
            <span>Shift+Enter for newline • AI responses grounded in official university documents</span>
          </span>
        </div>
      </div>
    </div>
  );
};
