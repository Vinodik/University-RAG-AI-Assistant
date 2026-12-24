import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { documentService } from '../../services/documents';
import {
  FileText,
  X,
  Search,
  Database,
  CheckCircle2,
  BookOpen,
  Eye,
  Layers,
  Loader2,
  Copy,
  Check,
  Hash
} from 'lucide-react';

interface DocumentViewerModalProps {
  documentId: string;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({ documentId, onClose }) => {
  const [docData, setDocData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'text' | 'chunks' | 'raw'>('text');
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedChunkId, setCopiedChunkId] = useState<string | null>(null);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const res = await api.get(`/documents/${documentId}/content`);
        setDocData(res.data);
      } catch (err) {
        console.error('Failed to load document content:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [documentId]);

  const copyChunk = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedChunkId(id);
    setTimeout(() => setCopiedChunkId(null), 2000);
  };

  const filteredText = docData?.full_text || '';
  const filteredChunks = (docData?.chunks || []).filter(
    (c: any) =>
      c.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.section_title && c.section_title.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 md:p-6 animate-fade-in">
      <div className="bg-slate-900 w-full max-w-5xl h-[88vh] rounded-3xl shadow-2xl border border-indigo-500/30 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 md:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/90">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-base md:text-lg text-white truncate leading-tight">
                {docData?.title || 'Document Viewer'}
              </h2>
              <div className="flex items-center space-x-2 mt-1 text-xs text-slate-400 font-mono">
                <span className="uppercase px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-semibold text-[10px] text-indigo-300">
                  {docData?.file_type || 'TXT'}
                </span>
                <span>•</span>
                <span>{docData?.page_count || 1} Pages</span>
                <span>•</span>
                <span>{docData?.chunks?.length || 0} Indexed Vector Chunks</span>
                <span className="inline-flex items-center text-emerald-400 font-semibold ml-2">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Indexed
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection Bar & Search Input */}
        <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('text')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'text'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Extracted Text</span>
            </button>

            <button
              onClick={() => setActiveTab('chunks')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'chunks'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>RAG Chunks ({docData?.chunks?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('raw')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'raw'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Raw Preview</span>
            </button>
          </div>

          {activeTab !== 'raw' && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search document content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-full md:w-64"
              />
            </div>
          )}
        </div>

        {/* Modal Main Content Canvas */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-950">
          {loading ? (
            <div className="h-full flex items-center justify-center text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
          ) : activeTab === 'text' ? (
            <div className="prose prose-invert max-w-none text-xs md:text-sm text-slate-200 font-sans leading-relaxed whitespace-pre-wrap bg-slate-900/90 p-6 rounded-2xl border border-slate-800/80 shadow-inner">
              {filteredText || 'No text extracted from document.'}
            </div>
          ) : activeTab === 'chunks' ? (
            <div className="space-y-4">
              {filteredChunks.map((chunk: any) => (
                <div
                  key={chunk.id}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-400 font-bold font-mono text-[10px] flex items-center justify-center border border-indigo-500/30">
                        #{chunk.chunk_index + 1}
                      </span>
                      <span className="font-bold text-slate-200">{chunk.section_title || 'General Section'}</span>
                      {chunk.page_number && (
                        <span className="text-[10px] font-mono text-slate-500 bg-slate-800 px-2 py-0.5 rounded">
                          Page {chunk.page_number}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => copyChunk(chunk.content, chunk.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      title="Copy chunk text"
                    >
                      {copiedChunkId === chunk.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <p className="font-mono text-slate-300 text-xs leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800/60">
                    "{chunk.content}"
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <iframe
              src={documentService.getPreviewUrl(documentId)}
              className="w-full h-full rounded-2xl border border-slate-800 bg-white"
              title="Raw Document Preview"
            />
          )}
        </div>
      </div>
    </div>
  );
};
