import React, { useEffect, useState } from 'react';
import { Mail, Trash2, Clock, User, MessageSquare } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

interface Message {
  id: string;
  nama: string;
  emailWa: string;
  pesan: string;
  createdAt: string;
}

export default function AdminPesan() {
  const { token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/pesan-kontak', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setMessages(data);
    } catch (err) {
      toast.error('Gagal mengambil pesan');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus pesan ini?')) return;
    try {
      const response = await fetch(`/api/admin/pesan-kontak/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error();
      toast.success('Pesan berhasil dihapus');
      fetchMessages();
    } catch (err) {
      toast.error('Gagal menghapus pesan');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-dark">Pesan Masuk</h2>
          <p className="text-sm text-text-muted mt-1">{messages.length} pesan dari pengunjung website</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 animate-pulse space-y-3">
              <div className="h-4 bg-slate-100 rounded w-1/4"></div>
              <div className="h-4 bg-slate-100 rounded w-full"></div>
            </div>
          ))
        ) : messages.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-slate-100 text-center">
            <MessageSquare size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-text-muted font-medium">Belum ada pesan masuk.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2 text-primary font-bold">
                      <User size={16} />
                      <span>{msg.nama}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-text-muted text-sm">
                      <Mail size={16} />
                      <span>{msg.emailWa}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl text-text-dark leading-relaxed">
                    {msg.pesan}
                  </div>
                  <div className="flex items-center text-xs text-slate-400">
                    <Clock size={14} className="mr-1" />
                    {new Date(msg.createdAt).toLocaleString('id-ID', { 
                      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                    })}
                  </div>
                </div>
                <button 
                  onClick={() => handleDelete(msg.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors md:opacity-0 group-hover:opacity-100"
                  title="Hapus Pesan"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
