import React, { useState, useEffect, useRef } from 'react';
import { DocumentItem } from '../types';
import { documentService } from '../services/documents';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Trash2,
  Eye,
  Plus,
  Loader2,
  FileCode,
  ShieldCheck,
  X,
  Search,
  BookOpen,
  Filter
} from 'lucide-react';
import { Header } from '../components/common/Header';
import { DocumentViewerModal } from '../components/documents/DocumentViewerModal';

export const DocumentsPage: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'institutional' | 'my'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async () => {
    try {
      const docs = await documentService.listDocuments();
      setDocuments(docs);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        await documentService.uploadDocument(files[i]);
      }
      await fetchDocuments();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Document upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileUpload(e.dataTransfer.files);
  };

  const handleReindex = async (docId: string) => {
    try {
      await documentService.reindexDocument(docId);
      await fetchDocuments();
    } catch (err: any) {
      alert('Re-indexing failed: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleDelete = async (docId: string) => {
    if (!window.confirm('Are you sure you want to delete this document from the knowledge base? All associated vector embeddings will be permanently removed.')) {
      return;
    }
    try {
      await documentService.deleteDocument(docId);
      await fetchDocuments();
    } catch (err: any) {
      alert('Failed to delete document: ' + (err.response?.data?.detail || err.message));
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Filtering
  const filteredDocs = documents.filter((doc) => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) || doc.original_filename.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    if (activeFilter === 'institutional') return !doc.owner_id;
    if (activeFilter === 'my') return doc.owner_id === user?.id;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col ambient-bg transition-colors">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 space-y-6">
        {/* Title Banner with Campus Backdrop */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 p-6 md:p-8 border border-indigo-500/30 shadow-2xl">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 bg-indigo-950 px-3 py-1 rounded-full border border-indigo-800">
                Official Knowledge Vault
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-2 flex items-center space-x-2">
                <BookOpen className="w-7 h-7 text-indigo-400" />
                <span>University Document Repository</span>
              </h1>
              <p className="mt-1 text-xs md:text-sm text-slate-400 max-w-xl">
                All 18 official regulations, course syllabi, exam ordinances, hostel rules, and financial aid directives are vector-indexed for instant AI retrieval.
              </p>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all shrink-0"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>Upload Document</span>
            </button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => handleFileUpload(e.target.files)}
              accept=".pdf,.docx,.doc,.txt"
              multiple
              className="hidden"
            />
          </div>
        </div>

        {/* Upload Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`p-8 rounded-3xl border-2 border-dashed text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-indigo-500 bg-indigo-950/60'
              : 'border-slate-800 bg-slate-900/60 hover:border-indigo-500/80'
          }`}
        >
          <UploadCloud className="w-10 h-10 mx-auto text-indigo-400 mb-2 animate-bounce-subtle" />
          <p className="text-sm font-bold text-slate-200">
            Drag and drop academic documents here, or <span className="text-indigo-400 underline">browse local files</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Supports PDF, DOCX, and TXT files. Extracted passages are indexed with vector embeddings for instant grounded answers.
          </p>
        </div>

        {/* Documents Table Container */}
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl backdrop-blur-xl">
          {/* Header & Filter Controls */}
          <div className="p-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950/80">
            <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeFilter === 'all'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All Documents ({documents.length})
              </button>

              <button
                onClick={() => setActiveFilter('institutional')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeFilter === 'institutional'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Institutional Vault ({documents.filter((d) => !d.owner_id).length})
              </button>

              <button
                onClick={() => setActiveFilter('my')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeFilter === 'my'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                My Uploads ({documents.filter((d) => d.owner_id === user?.id).length})
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <div className="relative flex-1 md:w-64">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search repository..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                onClick={fetchDocuments}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Refresh list"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin mx-auto text-indigo-500 mb-2" />
              <p className="text-xs">Loading Knowledge Base Vaults...</p>
            </div>
          ) : filteredDocs.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <FileCode className="w-10 h-10 mx-auto opacity-30 text-slate-500" />
              <p className="text-sm font-bold text-slate-300">No matching documents found.</p>
              <p className="text-xs text-slate-500">Upload official PDF/DOCX files above to start asking questions.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/90 border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider">
                    <th className="py-3.5 px-4">Document Title</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Size</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Pages / Vector Chunks</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-200">
                        <div className="flex items-center space-x-2.5">
                          <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span className="truncate max-w-sm">{doc.title}</span>
                          {!doc.owner_id && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                              Institutional
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono uppercase text-[11px] text-slate-400">
                        {doc.file_type}
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 font-mono">
                        {formatBytes(doc.file_size)}
                      </td>

                      <td className="py-3.5 px-4">
                        {doc.processing_status === 'indexed' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>Indexed</span>
                          </span>
                        )}
                        {doc.processing_status === 'processing' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-800">
                            <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />
                            <span>Indexing...</span>
                          </span>
                        )}
                        {doc.processing_status === 'failed' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-950/80 text-rose-300 border border-rose-800" title={doc.processing_error || ''}>
                            <AlertCircle className="w-3 h-3 text-rose-400" />
                            <span>Failed</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 font-mono">
                        {doc.page_count} pg / {doc.chunk_count || 0} chunks
                      </td>

                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedDocId(doc.id)}
                          className="px-2.5 py-1 text-xs font-semibold text-indigo-300 bg-indigo-950/80 border border-indigo-800/80 rounded-xl hover:bg-indigo-900 transition-colors inline-flex items-center space-x-1"
                          title="Read Extracted Text & Vector Chunks"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Content</span>
                        </button>

                        <button
                          onClick={() => handleReindex(doc.id)}
                          className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors"
                          title="Re-index document"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                          title="Delete document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Document Content Modal */}
      {selectedDocId && (
        <DocumentViewerModal
          documentId={selectedDocId}
          onClose={() => setSelectedDocId(null)}
        />
      )}
    </div>
  );
};
