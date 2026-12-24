import React, { useState, useEffect, useRef } from 'react';
import { adminService } from '../services/admin';
import { documentService } from '../services/documents';
import { AdminStats, User } from '../types';
import { api } from '../services/api';
import { Shield, Users, FileText, Database, UploadCloud, CheckCircle2, Loader2, Cpu, UserCheck, Calendar } from 'lucide-react';
import { Header } from '../components/common/Header';

export const AdminPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminService.getStats(),
        api.get('/admin/users'),
      ]);
      setStats(statsRes);
      setUsersList(usersRes.data);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleInstitutionalUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        await documentService.uploadDocument(files[i], true); // isShared = true
      }
      alert('Institutional document uploaded and indexed for all university students!');
      await fetchAdminData();
    } catch (err: any) {
      alert('Upload failed: ' + (err.response?.data?.detail || err.message));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-amber-900/90 to-amber-950 text-white p-6 rounded-2xl shadow-lg border border-amber-800/60 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <Shield className="w-6 h-6 text-amber-400" />
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">University Knowledge Base Administration</h1>
            </div>
            <p className="mt-1 text-xs md:text-sm text-amber-200/80">
              Manage shared institutional documents, vector indexes, and system registered users.
            </p>
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Total Registered Users</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {loading ? '...' : stats?.total_users || 0}
              </p>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Total Documents</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {loading ? '...' : stats?.total_documents || 0}
              </p>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
            <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Indexed Vector Chunks</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {loading ? '...' : stats?.total_vector_chunks || 0}
              </p>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">RAG Engine Health</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center space-x-1">
                <CheckCircle2 className="w-4 h-4 inline" />
                <span>{loading ? '...' : stats?.system_status || 'Healthy'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Institutional Upload Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <UploadCloud className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Upload Official Institutional Document
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Documents uploaded here are marked as shared institutional documents and will be searchable by all university students.
          </p>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleInstitutionalUpload}
            accept=".pdf,.docx,.doc,.txt"
            multiple
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-md shadow-amber-600/20 transition-all flex items-center space-x-2"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
            <span>Upload Shared University Document</span>
          </button>
        </div>

        {/* Registered Users Table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
              <Users className="w-4 h-4 text-indigo-500" />
              <span>Registered Platform Accounts ({usersList.length})</span>
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">User Name</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {usersList.map((usr) => (
                  <tr key={usr.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200 flex items-center space-x-2">
                      <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[10px] flex items-center justify-center">
                        {usr.name.charAt(0).toUpperCase()}
                      </div>
                      <span>{usr.name}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-mono">{usr.email}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          usr.role === 'admin'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300'
                            : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-300'
                        }`}
                      >
                        {usr.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Active
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                      {new Date(usr.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
