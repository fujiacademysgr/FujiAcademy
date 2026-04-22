import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Save, X, CheckCircle, Calendar, Users, DollarSign } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { supabase } from '../../lib/supabaseClient';
import { cn } from '../../lib/utils';

interface Program {
  id: string;
  nama: string;
  deskripsi: string;
  durasi: string;
  biaya: number;
  kuota: number;
  kategori: string;
  status: 'aktif' | 'nonaktif';
  mulai: string;
  selesai: string;
  createdAt?: string;
}

export default function AdminProgram() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<Program, 'id' | 'createdAt'>>({
    nama: '',
    deskripsi: '',
    durasi: '',
    biaya: 0,
    kuota: 0,
    kategori: 'Bahasa Jepang',
    status: 'aktif',
    mulai: '',
    selesai: '',
  });

  useEffect(() => {
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('programs')
        .select('*')
        .order('createdAt', { ascending: false });

      if (error) throw error;
      setPrograms(data || []);
    } catch (err) {
      console.error('Error fetching programs:', err);
      toast.error('Gagal mengambil data program');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        const { error } = await supabase
          .from('programs')
          .update(formData)
          .eq('id', editingId);

        if (error) throw error;
        toast.success('Program berhasil diperbarui');
      } else {
        const { error } = await supabase
          .from('programs')
          .insert([formData]);

        if (error) throw error;
        toast.success('Program berhasil ditambahkan');
      }

      resetForm();
      fetchPrograms();
    } catch (err) {
      console.error('Error saving program:', err);
      toast.error('Gagal menyimpan program');
    }
  };

  const handleEdit = (program: Program) => {
    setEditingId(program.id);
    setFormData({
      nama: program.nama,
      deskripsi: program.deskripsi,
      durasi: program.durasi,
      biaya: program.biaya,
      kuota: program.kuota,
      kategori: program.kategori,
      status: program.status,
      mulai: program.mulai,
      selesai: program.selesai,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus program ini?')) return;

    try {
      const { error } = await supabase
        .from('programs')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Program berhasil dihapus');
      fetchPrograms();
    } catch (err) {
      console.error('Error deleting program:', err);
      toast.error('Gagal menghapus program');
    }
  };

  const resetForm = () => {
    setFormData({
      nama: '',
      deskripsi: '',
      durasi: '',
      biaya: 0,
      kuota: 0,
      kategori: 'Bahasa Jepang',
      status: 'aktif',
      mulai: '',
      selesai: '',
    });
    setEditingId(null);
    setIsModalOpen(false);
  };

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-text-dark">Kelola Program</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          <span>Tambah Program</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="h-72 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
          ))
        ) : programs.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-slate-100 p-12 text-center">
            <p className="text-text-muted">Belum ada program. Tambahkan program pertama Anda!</p>
          </div>
        ) : (
          programs.map((program) => (
            <div key={program.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-lg transition-all">
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-text-dark mb-1">{program.nama}</h3>
                    <span className={cn(
                      "inline-block px-3 py-1 rounded-full text-xs font-bold",
                      program.status === 'aktif'
                        ? 'bg-green-50 text-green-600'
                        : 'bg-slate-100 text-slate-600'
                    )}>
                      {program.status}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-text-muted line-clamp-2">{program.deskripsi}</p>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center text-sm text-text-muted">
                    <Calendar size={16} className="mr-2 text-blue-600" />
                    <span>{program.durasi}</span>
                  </div>
                  <div className="flex items-center text-sm text-text-muted">
                    <Users size={16} className="mr-2 text-purple-600" />
                    <span>Kuota: {program.kuota} orang</span>
                  </div>
                  <div className="flex items-center text-sm font-bold text-text-dark">
                    <DollarSign size={16} className="mr-2 text-green-600" />
                    <span>{formatRupiah(program.biaya)}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => handleEdit(program)}
                    className="flex-1 flex items-center justify-center space-x-2 bg-blue-50 text-blue-600 py-2 rounded-lg font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <Edit2 size={16} />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(program.id)}
                    className="flex-1 flex items-center justify-center space-x-2 bg-red-50 text-red-600 py-2 rounded-lg font-semibold hover:bg-red-100 transition-colors"
                  >
                    <Trash2 size={16} />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-text-dark">
                {editingId ? 'Edit Program' : 'Tambah Program Baru'}
              </h3>
              <button
                onClick={resetForm}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Program</label>
                <input
                  type="text"
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="Contoh: Pelatihan Bahasa Jepang N5"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Kategori</label>
                <select
                  value={formData.kategori}
                  onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                >
                  <option value="Bahasa Jepang">Bahasa Jepang</option>
                  <option value="Kerja">Kerja</option>
                  <option value="Visa">Visa</option>
                  <option value="Budaya">Budaya</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Deskripsi</label>
                <textarea
                  required
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
                  placeholder="Jelaskan detail program..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Durasi</label>
                  <input
                    type="text"
                    required
                    value={formData.durasi}
                    onChange={(e) => setFormData({ ...formData, durasi: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="Contoh: 3 Bulan"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Kuota</label>
                  <input
                    type="number"
                    required
                    value={formData.kuota}
                    onChange={(e) => setFormData({ ...formData, kuota: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="Contoh: 20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Biaya (Rp)</label>
                <input
                  type="number"
                  required
                  value={formData.biaya}
                  onChange={(e) => setFormData({ ...formData, biaya: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="Contoh: 5000000"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Tanggal Mulai</label>
                  <input
                    type="date"
                    required
                    value={formData.mulai}
                    onChange={(e) => setFormData({ ...formData, mulai: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Tanggal Selesai</label>
                  <input
                    type="date"
                    required
                    value={formData.selesai}
                    onChange={(e) => setFormData({ ...formData, selesai: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      value="aktif"
                      checked={formData.status === 'aktif'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'aktif' | 'nonaktif' })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm font-medium">Aktif</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      value="nonaktif"
                      checked={formData.status === 'nonaktif'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'aktif' | 'nonaktif' })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm font-medium">Non-aktif</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                >
                  <Save size={20} />
                  <span>{editingId ? 'Perbarui Program' : 'Simpan Program'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3 border border-slate-200 rounded-xl font-semibold hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}