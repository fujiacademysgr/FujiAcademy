import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Filter, Download, MessageCircle, Eye, Trash2, X, Calendar, MapPin, User as UserIcon, BookOpen, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../../lib/supabaseClient';
import { cn } from '../../lib/utils';

interface Pendaftar {
  id: string;
  namaLengkap: string;
  email: string;
  noHp: string;
  program: string;
  createdAt: string;
  status: 'Menunggu' | 'Ditinjau' | 'Diterima' | 'Ditolak' | 'menunggu' | 'ditinjau' | 'diterima' | 'ditolak';
  // Additional fields for detail view
  tempatLahir?: string;
  tanggalLahir?: string;
  jenisKelamin?: string;
  alamat?: string;
  pilihanJob1?: string;
  pilihanJob2?: string;
  motivasi?: string;
}


export default function AdminPendaftar() {
  const { token } = useAuth();
  const [selectedPendaftar, setSelectedPendaftar] = useState<any>(null);
  const [data, setData] = useState<Pendaftar[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [programFilter, setProgramFilter] = useState('all');
  const [jobFilter, setJobFilter] = useState('all');
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    fetchData();
  }, [filter]);


  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/pendaftar?status=${filter}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch data');
      
      const pendaftar = await response.json();
      setData(pendaftar || []);
    } catch (err: any) {
      console.error('Error fetching pendaftar:', err);
      showToast(`Gagal mengambil data: ${err.message || 'Terjadi kesalahan'}`, 'error');
    } finally {
      setLoading(false);
    }
  };


  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingStatus(id);
    try {
      const response = await fetch(`/api/pendaftar/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error('Failed to update status');
      
      showToast('Status berhasil diupdate!', 'success');
      fetchData();
    } catch (err: any) {
      console.error('Error updating status:', err);
      showToast(`Gagal memperbarui status: ${err.message || 'Terjadi kesalahan'}`, 'error');
      fetchData(); // Refresh to revert UI
    } finally {
      setUpdatingStatus(null);
    }
  };


  const filteredData = data.filter(item => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = (item.namaLengkap || '').toLowerCase().includes(term) || 
                         (item.email || '').toLowerCase().includes(term);
    
    const matchesProgram = programFilter === 'all' || item.program === programFilter;
    
    const matchesJob = jobFilter === 'all' || 
                      item.pilihanJob1 === jobFilter || 
                      item.pilihanJob2 === jobFilter;
    
    return matchesSearch && matchesProgram && matchesJob;
  });

  const uniquePrograms = Array.from(new Set(data.map(item => item.program))).filter(Boolean);
  const uniqueJobs = Array.from(new Set([
    ...data.map(item => item.pilihanJob1),
    ...data.map(item => item.pilihanJob2)
  ])).filter(Boolean);


  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'menunggu') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (s === 'ditinjau') return 'bg-blue-100 text-blue-800 border-blue-200';
    if (s === 'diterima') return 'bg-green-100 text-green-800 border-green-200';
    if (s === 'ditolak') return 'bg-red-100 text-red-800 border-red-200';
    return 'bg-slate-100 text-slate-800 border-slate-200';
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-text-dark">Kelola Pendaftar</h2>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
            <Download size={18} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Cari nama atau email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none text-sm transition-all focus:border-primary/50"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center space-x-2">
              <Filter size={18} className="text-slate-400" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-primary transition-all"
              >
                <option value="all">Semua Status</option>
                <option value="menunggu">Menunggu</option>
                <option value="ditinjau">Ditinjau</option>
                <option value="diterima">Diterima</option>
                <option value="ditolak">Ditolak</option>
              </select>
            </div>

            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-primary transition-all"
            >
              <option value="all">Semua Program</option>
              {uniquePrograms.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-primary transition-all"
            >
              <option value="all">Semua Job</option>
              {uniqueJobs.map(j => (
                <option key={j} value={j}>{j}</option>
              ))}
            </select>
          </div>
        </div>


        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Lengkap</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Program</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tanggal Daftar</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-6 py-8 h-16 bg-slate-50/50"></td>
                  </tr>
                ))
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-text-muted">Tidak ada data pendaftar</td>
                </tr>
              ) : (
                filteredData.map((item, index) => (
                  <tr key={item.id} className={cn(
                    "hover:bg-primary/5 transition-colors",
                    index % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                  )}>
                    <td className="px-6 py-4">
                      <p className="font-bold text-text-dark">{item.namaLengkap}</p>
                      <p className="text-xs text-text-muted">{item.email}</p>
                    </td>

                    <td className="px-6 py-4 text-sm text-text-dark">{item.program}</td>
                    <td className="px-6 py-4 text-sm text-text-muted">
                      {item.createdAt 
                        ? new Date(item.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                        : '-'
                      }
                    </td>
                    <td className="px-6 py-4">
                      <div className="relative inline-block">
                        <select 
                          onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          value={item.status.toLowerCase()}
                          disabled={updatingStatus === item.id}
                          className={cn(
                            "text-xs font-bold border rounded-full py-1 px-3 outline-none appearance-none cursor-pointer transition-all",
                            getStatusStyle(item.status),
                            updatingStatus === item.id && "opacity-50 cursor-not-allowed"
                          )}
                        >
                          <option value="menunggu">Menunggu</option>
                          <option value="ditinjau">Ditinjau</option>
                          <option value="diterima">Diterima</option>
                          <option value="ditolak">Ditolak</option>
                        </select>
                        {updatingStatus === item.id && (
                          <div className="absolute -right-6 top-1/2 -translate-y-1/2">
                            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => setSelectedPendaftar(item)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                          title="Detail"
                        >
                          <Eye size={18} />
                        </button>
                        <a 
                          href={`https://wa.me/${(item.noHp || '').replace(/^0/, '62')}?text=${encodeURIComponent(`Halo kak ${item.namaLengkap}, kami lihat kakak sudah isi formulir pendaftaran yaa, apakah kakak berminat bergabung di batch saat ini?`)}`} 
                          target="_blank" 
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="WhatsApp"
                        >
                          <MessageCircle size={18} />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedPendaftar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPendaftar(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <h3 className="text-xl font-bold text-text-dark">Detail Pendaftaran</h3>
                <button 
                  onClick={() => setSelectedPendaftar(null)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Content */}
              <div className="p-8 overflow-y-auto space-y-8">
                {/* Section: Personal Info */}
                <section className="space-y-4">
                  <h4 className="flex items-center text-sm font-bold text-primary uppercase tracking-wider">
                    <UserIcon size={16} className="mr-2" /> Informasi Pribadi
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs text-slate-400 font-medium mb-1">Nama Lengkap</p>
                      <p className="text-slate-700 font-semibold">{selectedPendaftar?.namaLengkap}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400 font-medium mb-1">Email</p>
                      <p className="text-slate-700 font-semibold">{selectedPendaftar?.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium mb-1">Nomor WhatsApp</p>
                      <p className="text-slate-700 font-semibold">{selectedPendaftar?.noHp}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400 font-medium mb-1">Jenis Kelamin</p>
                      <p className="text-slate-700 font-semibold">{selectedPendaftar?.jenisKelamin}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-xs text-slate-400 font-medium mb-1">Tempat & Tanggal Lahir</p>
                      <p className="text-slate-700 font-semibold">
                        {selectedPendaftar?.tempatLahir}, {selectedPendaftar?.tanggalLahir ? new Date(selectedPendaftar.tanggalLahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                      </p>

                    </div>
                  </div>
                </section>

                <hr className="border-slate-100" />

                {/* Section: Address */}
                <section className="space-y-4">
                  <h4 className="flex items-center text-sm font-bold text-primary uppercase tracking-wider">
                    <MapPin size={16} className="mr-2" /> Alamat Lengkap
                  </h4>
                  <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100 italic">
                    {selectedPendaftar?.alamat}
                  </p>
                </section>

                <hr className="border-slate-100" />

                {/* Section: Program & Motivation */}
                <section className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="flex items-center text-sm font-bold text-primary uppercase tracking-wider mb-3">
                        <BookOpen size={16} className="mr-2" /> Program Pilihan
                      </h4>
                      <span className="bg-blue-50 text-blue-700 font-bold px-4 py-2 rounded-xl border border-blue-100 text-sm">
                        {selectedPendaftar?.program}
                      </span>
                    </div>
                    <div>
                      <h4 className="flex items-center text-sm font-bold text-primary uppercase tracking-wider mb-3">
                        <Clock size={16} className="mr-2" /> Status
                      </h4>
                      <span className={cn(
                        "px-4 py-2 rounded-xl text-sm font-bold border capitalize inline-block",
                        getStatusStyle(selectedPendaftar?.status || 'pending')
                      )}>
                        {selectedPendaftar?.status}
                      </span>
                    </div>

                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="flex items-center text-sm font-bold text-primary uppercase tracking-wider mb-3">
                        <Calendar size={16} className="mr-2" /> Pilihan Job 1
                      </h4>
                      <p className="text-slate-700 font-semibold bg-slate-50 p-3 rounded-xl border border-slate-100">
                        {selectedPendaftar?.pilihanJob1 || '-'}
                      </p>
                    </div>
                    <div>
                      <h4 className="flex items-center text-sm font-bold text-primary uppercase tracking-wider mb-3">
                        <Calendar size={16} className="mr-2" /> Pilihan Job 2
                      </h4>
                      <p className="text-slate-700 font-semibold bg-slate-50 p-3 rounded-xl border border-slate-100">
                        {selectedPendaftar?.pilihanJob2 || '-'}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="flex items-center text-sm font-bold text-primary uppercase tracking-wider mb-3">
                      <Clock size={16} className="mr-2" /> Motivasi
                    </h4>
                    <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-slate-600 leading-relaxed italic">
                      "{selectedPendaftar?.motivasi}"
                    </div>
                  </div>
                </section>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button 
                  onClick={() => setSelectedPendaftar(null)}
                  className="px-6 py-2.5 bg-white border border-slate-200 text-text-dark rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors shadow-sm"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className={cn(
              "fixed bottom-8 left-1/2 z-[100] px-6 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 border",
              toastMessage.type === 'success' 
                ? "bg-white text-green-800 border-green-100" 
                : "bg-white text-red-800 border-red-100"
            )}
          >
            <div className={cn(
              "w-2 h-2 rounded-full",
              toastMessage.type === 'success' ? "bg-green-500" : "bg-red-500"
            )} />
            <span className="text-sm font-bold">{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

