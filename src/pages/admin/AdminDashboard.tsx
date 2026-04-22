import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { 
  Users, MessageSquare, FileText, Image as ImageIcon, 
  Clock, CheckCircle, Plus, Eye, Download, LayoutDashboard, XCircle, TrendingUp
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend
} from 'recharts';
import { cn } from '../../lib/utils';
import { toast } from 'react-hot-toast';

interface DashboardStats {
  totalPendaftar: number;
  pendaftarBulanIni: number;
  totalPesan: number;
  totalBlog: number;
  totalGaleri: number;
  statusData: { name: string; value: number }[];
}

interface RecentPendaftar {
  id: string;
  namaLengkap: string;
  program: string;
  status: string;
  createdAt: string;
}

interface RecentPesan {
  id: string;
  nama: string;
  kontak: string;
  pesan: string;
  createdAt: string;
}

interface ActivityItem {
  id: string;
  type: 'pendaftar' | 'pesan' | 'blog' | 'galeri';
  title: string;
  subtitle: string;
  date: Date;
}

const COLORS = ['#F59E0B', '#10B981', '#EF4444']; // Menunggu, Diterima, Ditolak

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentPendaftar, setRecentPendaftar] = useState<RecentPendaftar[]>([]);
  const [recentPesan, setRecentPesan] = useState<RecentPesan[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Parallel fetching for performance
      const [
        statsRes,
        pendaftarRes,
        pesanRes,
        blogRes,
        { count: galeriCount, error: galeriError, data: galeriData }
      ] = await Promise.all([
        fetch('/api/admin/stats', { headers }).then(res => res.json()),
        fetch('/api/pendaftar', { headers }).then(res => res.json()),
        fetch('/api/pesan', { headers }).then(res => res.json()),
        fetch('/api/blog', { headers }).then(res => res.json()),
        supabase.from('gallery').select('*', { count: 'exact' })
      ]);

      if (galeriError) console.error('Error fetching gallery stats:', galeriError);

      // Process Stats
      const rejectedCount = pendaftarRes.filter((p: any) => p.status?.toLowerCase() === 'ditolak').length;
      
      const currentMonthTotal = (statsRes.monthlyData && statsRes.monthlyData.length > 0)
        ? statsRes.monthlyData[statsRes.monthlyData.length - 1].total 
        : 0;

      setStats({
        totalPendaftar: statsRes.total || 0,
        pendaftarBulanIni: currentMonthTotal,
        totalPesan: pesanRes.length || 0,
        totalBlog: blogRes.length || 0,
        totalGaleri: galeriCount || 0,
        statusData: [
          { name: 'Menunggu', value: statsRes.pending || 0 },
          { name: 'Diterima', value: statsRes.accepted || 0 },
          { name: 'Ditolak', value: rejectedCount || 0 },
        ]
      });

      // Process Recent Data
      setRecentPendaftar(pendaftarRes.slice(0, 5));
      setRecentPesan(pesanRes.slice(0, 5));

      // Process Activity Feed (combine latest items, sort by date)
      const feed: ActivityItem[] = [];
      pendaftarRes.slice(0, 5).forEach((p: any) => feed.push({
        id: p.id, type: 'pendaftar', title: `Pendaftar Baru: ${p.namaLengkap}`, subtitle: `Program: ${p.program}`, date: new Date(p.createdAt)
      }));
      pesanRes.slice(0, 5).forEach((p: any) => feed.push({
        id: p.id, type: 'pesan', title: `Pesan dari ${p.nama}`, subtitle: p.pesan.substring(0, 40) + '...', date: new Date(p.createdAt)
      }));
      blogRes.slice(0, 3).forEach((b: any) => feed.push({
        id: b.id, type: 'blog', title: `Blog: ${b.judul}`, subtitle: `Kategori: ${b.kategori}`, date: new Date(b.createdAt)
      }));
      if (galeriData) {
        galeriData.slice(0, 3).forEach((g: any) => feed.push({
          id: g.id, type: 'galeri', title: `Foto Baru`, subtitle: g.caption || 'Kategori: ' + g.category, date: new Date(g.created_at)
        }));
      }

      feed.sort((a, b) => b.date.getTime() - a.date.getTime());
      setActivities(feed.slice(0, 6));

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'menunggu') return 'bg-yellow-50 text-yellow-700';
    if (s === 'diterima') return 'bg-green-50 text-green-700';
    if (s === 'ditolak') return 'bg-red-50 text-red-700';
    if (s === 'ditinjau') return 'bg-blue-50 text-blue-700';
    return 'bg-slate-50 text-slate-700';
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-28 bg-white rounded-2xl border border-slate-100 shadow-sm"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-80 bg-white rounded-2xl border border-slate-100 shadow-sm"></div>
          <div className="lg:col-span-2 h-80 bg-white rounded-2xl border border-slate-100 shadow-sm"></div>
        </div>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Pendaftar', value: stats?.totalPendaftar || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Pendaftar Bulan Ini', value: stats?.pendaftarBulanIni || 0, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
    { title: 'Pesan Masuk', value: stats?.totalPesan || 0, icon: MessageSquare, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'Total Blog', value: stats?.totalBlog || 0, icon: FileText, color: 'text-amber-600', bg: 'bg-amber-50' },
    { title: 'Galeri Foto', value: stats?.totalGaleri || 0, icon: ImageIcon, color: 'text-pink-600', bg: 'bg-pink-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-dark">Dashboard Overview</h2>
          <p className="text-sm text-text-muted mt-1">Ringkasan data live LPK Fuji Academy Bali</p>
        </div>
        
        {/* Quick Actions */}
        <div className="flex items-center space-x-2">
          <Link to="/admin/blog" className="flex items-center space-x-1.5 bg-white border border-slate-200 px-3 py-2 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm">
            <Plus size={16} /> <span>Tambah Blog</span>
          </Link>
          <Link to="/admin/pendaftar" className="flex items-center space-x-1.5 bg-white border border-slate-200 px-3 py-2 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm">
            <Users size={16} /> <span>Semua Pendaftar</span>
          </Link>
          <Link to="/admin/galeri" className="flex items-center space-x-1.5 bg-blue-600 text-white px-3 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-md shadow-blue-200">
            <ImageIcon size={16} /> <span>Kelola Galeri</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", card.bg, card.color)}>
                <card.icon size={20} />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-text-dark">{card.value}</p>
              <p className="text-xs text-text-muted font-medium mt-1 uppercase tracking-wide">{card.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Section */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-text-dark mb-4 flex items-center">
            <PieChart className="w-5 h-5 mr-2 text-slate-400" />
            Status Pendaftar
          </h3>
          <div className="flex-1 flex flex-col items-center justify-center min-h-[280px]">
            {stats?.statusData.every(d => d.value === 0) ? (
              <p className="text-text-muted text-sm italic">Belum ada data pendaftar</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.statusData}
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {stats?.statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Recent Pendaftar Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-lg font-bold text-text-dark">Pendaftar Terbaru</h3>
            <Link to="/admin/pendaftar" className="text-sm font-semibold text-blue-600 hover:text-blue-700">Lihat Semua &rarr;</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-y border-slate-100">
                <tr>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Nama</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Program</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Tanggal</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentPendaftar.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-sm text-text-muted">Tidak ada data</td></tr>
                ) : (
                  recentPendaftar.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 font-semibold text-text-dark text-sm">{p.namaLengkap}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{p.program}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(p.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn("px-2.5 py-1 rounded-full text-xs font-bold capitalize inline-block border border-transparent", getStatusStyle(p.status))}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Messages */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-lg font-bold text-text-dark">Pesan Masuk Terbaru</h3>
            <Link to="/admin/pesan" className="text-sm font-semibold text-blue-600 hover:text-blue-700">Inbox &rarr;</Link>
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {recentPesan.length === 0 ? (
              <div className="p-8 text-center text-sm text-text-muted">Tidak ada pesan</div>
            ) : (
              recentPesan.map((m) => (
                <Link to="/admin/pesan" key={m.id} className="block p-5 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-text-dark text-sm">{m.nama}</p>
                    <span className="text-xs font-medium text-slate-400">
                      {new Date(m.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-2">{m.kontak}</p>
                  <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{m.pesan}</p>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-lg font-bold text-text-dark">Aktivitas Terakhir</h3>
          </div>
          <div className="p-6">
            {activities.length === 0 ? (
              <p className="text-center text-sm text-text-muted">Belum ada aktivitas</p>
            ) : (
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[13px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                {activities.map((item, i) => {
                  let Icon = Clock;
                  let colorClass = "bg-slate-100 text-slate-500 border-slate-200";
                  
                  if (item.type === 'pendaftar') { Icon = Users; colorClass = "bg-blue-100 text-blue-600 border-blue-200"; }
                  if (item.type === 'pesan') { Icon = MessageSquare; colorClass = "bg-emerald-100 text-emerald-600 border-emerald-200"; }
                  if (item.type === 'blog') { Icon = FileText; colorClass = "bg-amber-100 text-amber-600 border-amber-200"; }
                  if (item.type === 'galeri') { Icon = ImageIcon; colorClass = "bg-pink-100 text-pink-600 border-pink-200"; }

                  return (
                    <div key={item.id + i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className={cn("flex items-center justify-center w-7 h-7 rounded-full border shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2", colorClass)}>
                        <Icon size={14} />
                      </div>
                      <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-2rem)] bg-white border border-slate-100 p-4 rounded-2xl shadow-sm group-hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold text-text-dark text-sm">{item.title}</h4>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {item.date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1">{item.subtitle}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
