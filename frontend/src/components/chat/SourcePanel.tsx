import React from 'react';
import { Source } from '../../types';
import { X, FileText, BookOpen, Eye } from 'lucide-react';

interface SourcePanelProps {
  sources: Source[];
  activeSource: Source | null;
  onClose: () => void;
  onPreviewDocument?: (documentId: string) => void;
}

export const SourcePanel: React.FC<SourcePanelProps> = ({
  sources,
  activeSource,
  onClose,
  onPreviewDocument,
}) => {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="w-80 md:w-96 h-[calc(100vh-4rem)] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-xl z-20 transition-all">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
            Retrieved Source Citations ({sources.length})
          </h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Sources List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {sources.map((src, idx) => {
          const isSelected = activeSource?.id === src.id || (!activeSource && idx === 0);
          return (
            <div
              key={src.id || idx}
              className={`p-3.5 rounded-xl border text-xs transition-all ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 ring-1 ring-indigo-500/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-md bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                    {src.document_title || 'University Document'}
                  </p>
                </div>
              </div>

              <div className="mt-2 flex items-center space-x-3 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                {src.page_number && <span>Page: {src.page_number}</span>}
                {src.section_title && <span className="truncate max-w-[150px]">{src.section_title}</span>}
              </div>

              {/* Excerpt Box */}
              <div className="mt-2.5 p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-mono text-[11px] leading-relaxed border border-slate-200/60 dark:border-slate-700/60">
                "{src.excerpt}"
              </div>

              {src.document_id && onPreviewDocument && (
                <button
                  onClick={() => onPreviewDocument(src.document_id!)}
                  className="mt-3 flex items-center space-x-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview Full Document</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
