import React, { useState } from 'react';
import { Message, Source } from '../../types';
import { GraduationCap, User as UserIcon, Copy, Check, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CitationCard } from './CitationCard';

interface ChatMessageProps {
  message: Message;
  onSelectSource?: (source: Source) => void;
  onRetryMessage?: (messageId: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onSelectSource,
  onRetryMessage,
}) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const copyContent = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`py-6 px-4 md:px-8 flex justify-center transition-all animate-slide-up ${
        isUser
          ? 'bg-transparent'
          : 'bg-gradient-to-r from-slate-100/80 via-slate-50/50 to-slate-100/80 dark:from-slate-900/80 dark:via-slate-950/50 dark:to-slate-900/80 border-y border-slate-200/60 dark:border-slate-800/60'
      }`}
    >
      <div className="max-w-3xl w-full flex space-x-3 md:space-x-4">
        {/* Avatar */}
        <div className="shrink-0 mt-0.5">
          {isUser ? (
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center border border-slate-300 dark:border-slate-700 shadow-sm">
              <UserIcon className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-2 ring-indigo-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {isUser ? 'You' : 'University RAG AI Engine'}
              </span>
              {!isUser && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300/50 shadow-sm">
                  <ShieldCheck className="w-3 h-3 mr-1 text-emerald-500" /> Grounded Context
                </span>
              )}
            </div>

            {/* Action controls */}
            <div className="flex items-center space-x-1 opacity-80 hover:opacity-100">
              <button
                onClick={copyContent}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                title="Copy response"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              {isUser && onRetryMessage && (
                <button
                  onClick={() => onRetryMessage(message.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                  title="Retry question"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Markdown Content */}
          <div className="prose dark:prose-invert max-w-none text-xs md:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
          </div>

          {/* Citations Footer */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
              <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-2 flex items-center space-x-1">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                <span>Verified Source Document Citations:</span>
              </p>
              <div className="flex flex-wrap items-center">
                {message.sources.map((src, idx) => (
                  <CitationCard
                    key={src.id || idx}
                    source={src}
                    index={idx}
                    onClick={(s) => onSelectSource && onSelectSource(s)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
