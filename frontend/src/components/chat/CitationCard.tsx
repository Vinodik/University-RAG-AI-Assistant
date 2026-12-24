import React from 'react';
import { Source } from '../../types';
import { FileText, ExternalLink } from 'lucide-react';

interface CitationCardProps {
  source: Source;
  index: number;
  onClick: (source: Source) => void;
}

export const CitationCard: React.FC<CitationCardProps> = ({ source, index, onClick }) => {
  return (
    <button
      onClick={() => onClick(source)}
      className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 transition-colors cursor-pointer my-1 mr-1.5"
    >
      <FileText className="w-3 h-3 text-indigo-500" />
      <span>Source {index + 1}: {source.document_title || 'Document'}</span>
      {source.page_number && <span className="opacity-75">(Pg {source.page_number})</span>}
      <ExternalLink className="w-2.5 h-2.5 ml-0.5 opacity-60" />
    </button>
  );
};
