import React, { useEffect, useState } from 'react';
import { Mail, MessageSquare, Trash2, Clock, User, CheckCircle, ExternalLink, Inbox } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

interface Message {
  id: string;
  nama: string;
  kontak: string;
  pesan: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminPesan() {
  const { token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/pesan', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setMessages(data);
    } catch (err) {
      toast.error('Gagal mengambil data pesan');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/pesan/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed');
      setMessages(messages.map(m => m.id === id ? { ...m, isRead: true } : m));
    } catch (err) {
      toast.error('Gagal memperbarui status');
    }
  };

  const deleteMessage = async (id: string) => {
    if (!confirm('Yakin ingin menghapus pesan ini?')) return;
    try {
      const response = await fetch(`/api/pesan/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed');
      setMessages(messages.filter(m => m.id !== id));
      toast.success('Pesan dihapus');
    } catch (err) {
      toast.error('Gagal menghapus pesan');
    }
  };

  const filteredMessages = messages.filter(m => {
    if (filter === 'unread') return !m.isRead;
    if (filter === 'read') return m.isRead;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-dark">Pesan Masuk</h2>
          <p className="text-sm text-text-muted mt-1">{messages.filter(m => !m.isRead).length} pesan belum dibaca</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border border-slate-200">
          <button 
            onClick={() => setFilter('all')}
            className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-all", filter === 'all' ? "bg-primary text-white" : "text-slate-500 hover:text-slate-700")}
          >
            Semua
          </button>
          <button 
            onClick={() => setFilter('unread')}
            className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-all", filter === 'unread' ? "bg-primary text-white" : "text-slate-500 hover:text-slate-700")}
          >
            Belum Dibaca
          </button>
          <button 
            onClick={() => setFilter('read')}
            className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-all", filter === 'read' ? "bg-primary text-white" : "text-slate-500 hover:text-slate-700")}
          >
            Sudah Dibaca
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          [1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-2xl animate-pulse" />)
        ) : filteredMessages.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center">
            <Inbox size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-text-muted">Tidak ada pesan masuk</p>
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <div 
              key={msg.id} 
              className={cn(
                "bg-white rounded-2xl border transition-all duration-300 p-6 flex flex-col md:flex-row md:items-start justify-between gap-6",
                msg.isRead ? "border-slate-100 opacity-75" : "border-blue-100 shadow-lg shadow-blue-50"
              )}
            >
              <div className="flex-1 space-y-4">
                <div className="flex items-center space-x-4">
                  <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", msg.isRead ? "bg-slate-50 text-slate-400" : "bg-blue-50 text-blue-600")}>
                    <User size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-text-dark text-lg">{msg.nama}</h4>
                    <div className="flex items-center text-sm text-text-muted space-x-3 mt-0.5">
                      <span className="flex items-center"><Mail size={14} className="mr-1" /> {msg.kontak}</span>
                      <span className="flex items-center"><Clock size={14} className="mr-1" /> {new Date(msg.createdAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl text-text-dark leading-relaxed whitespace-pre-wrap">
                  {msg.pesan}
                </div>
              </div>

              <div className="flex md:flex-col items-center gap-2">
                {!msg.isRead && (
                  <button 
                    onClick={() => markAsRead(msg.id)}
                    className="p-2.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors"
                    title="Tandai sudah dibaca"
                  >
                    <CheckCircle size={20} />
                  </button>
                )}
                <a 
                  href={msg.kontak.match(/^[0-9+]+$/) ? `https://wa.me/${msg.kontak.replace(/^0/, '62')}` : `mailto:${msg.kontak}`}
                  target="_blank"
                  className="p-2.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-xl transition-colors"
                  title="Balas Pesan"
                >
                  <ExternalLink size={20} />
                </a>
                <button 
                  onClick={() => deleteMessage(msg.id)}
                  className="p-2.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl transition-colors"
                  title="Hapus"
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
