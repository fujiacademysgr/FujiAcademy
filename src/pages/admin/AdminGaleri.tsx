import React, { useEffect, useState, useRef } from 'react';
import { Upload, X, Trash2, Eye, Image as ImageIcon, Grid, List, CloudUpload, CheckCircle, Pencil } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { supabase } from '../../lib/supabaseClient';
import { cn } from '../../lib/utils';

interface GalleryItem {
  id: string;
  image_url: string;
  caption: string | null;
  category: string;
  created_at: string;
}

const CATEGORIES = ['Kegiatan', 'Fasilitas', 'Kelulusan', 'Pelatihan', 'Acara', 'Sosialisasi', 'Lainnya'];

const CATEGORY_COLORS: Record<string, string> = {
  Kegiatan: 'bg-blue-50 text-blue-600',
  Fasilitas: 'bg-green-50 text-green-600',
  Kelulusan: 'bg-yellow-50 text-yellow-700',
  Pelatihan: 'bg-purple-50 text-purple-600',
  Acara: 'bg-pink-50 text-pink-600',
  Sosialisasi: 'bg-sky-50 text-sky-600',
  Lainnya: 'bg-slate-50 text-slate-600',
};

export default function AdminGaleri() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewImage, setPreviewImage] = useState<{ url: string; caption: string | null } | null>(null);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);

  // Upload form state
  const [uploading, setUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [formCaption, setFormCaption] = useState('');
  const [formCategory, setFormCategory] = useState('Kegiatan');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchItems();
  }, []);

  // ✅ Fix: gunakan created_at (snake_case) sesuai Postgres/Supabase
  const fetchItems = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (err: any) {
      console.error('Error fetching gallery:', err);
      toast.error('Gagal mengambil data galeri');
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG, PNG, WEBP, dll)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB');
      return;
    }
    setUploadFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setUploadPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  // ✅ Upload foto ke Supabase Storage → dapatkan public URL → simpan/update ke tabel gallery
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile && !editingItem) {
      toast.error('Pilih foto terlebih dahulu');
      return;
    }

    setUploading(true);
    const toastId = toast.loading(editingItem ? 'Memperbarui data...' : 'Mengupload foto...');

    try {
      let publicUrl = editingItem?.image_url || '';

      // 1. Jika ada file baru, upload ke Storage
      if (uploadFile) {
        const fileExt = uploadFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `photos/${fileName}`;

        const { error: storageError } = await supabase.storage
          .from('gallery')
          .upload(filePath, uploadFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (storageError) throw storageError;

        const { data: urlData } = supabase.storage
          .from('gallery')
          .getPublicUrl(filePath);
        
        publicUrl = urlData.publicUrl;

        // Jika sedang edit dan ada file baru, hapus file lama dari storage (opsional/best practice)
        if (editingItem) {
          try {
            const oldUrl = new URL(editingItem.image_url);
            const oldPathParts = oldUrl.pathname.split('/gallery/');
            const oldFilePath = oldPathParts.length > 1 ? oldPathParts[1] : null;
            if (oldFilePath) {
              await supabase.storage.from('gallery').remove([oldFilePath]);
            }
          } catch (e) {
            console.warn('Gagal menghapus file lama:', e);
          }
        }
      }

      // 2. Simpan atau Update ke database
      if (editingItem) {
        const { error: dbError } = await supabase
          .from('gallery')
          .update({
            image_url: publicUrl,
            caption: formCaption.trim() || null,
            category: formCategory,
          })
          .eq('id', editingItem.id);

        if (dbError) throw dbError;
        toast.success('Foto berhasil diperbarui!', { id: toastId });
      } else {
        const { error: dbError } = await supabase
          .from('gallery')
          .insert([{
            image_url: publicUrl,
            caption: formCaption.trim() || null,
            category: formCategory,
          }]);

        if (dbError) throw dbError;
        toast.success('Foto berhasil diupload!', { id: toastId });
      }

      resetForm();
      fetchItems();
    } catch (err: any) {
      console.error('Error submitting:', err);
      toast.error(err.message || 'Gagal menyimpan data', { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (item: GalleryItem) => {
    setEditingItem(item);
    setFormCaption(item.caption || '');
    setFormCategory(item.category);
    setUploadPreview(item.image_url);
    setIsModalOpen(true);
  };

  // ✅ Hapus dari tabel + hapus file dari Storage
  const handleDelete = async (item: GalleryItem) => {
    if (!confirm(`Yakin ingin menghapus foto ini?\n"${item.caption || 'Foto tanpa keterangan'}"`)) return;

    const toastId = toast.loading('Menghapus foto...');
    try {
      // Ekstrak path file dari URL
      const url = new URL(item.image_url);
      const pathParts = url.pathname.split('/gallery/');
      const filePath = pathParts.length > 1 ? pathParts[1] : null;

      // Hapus dari database
      const { error: dbError } = await supabase
        .from('gallery')
        .delete()
        .eq('id', item.id);

      if (dbError) throw dbError;

      // Hapus file dari Storage (opsional, tidak fatal jika gagal)
      if (filePath) {
        await supabase.storage.from('gallery').remove([filePath]);
      }

      toast.success('Foto berhasil dihapus', { id: toastId });
      fetchItems();
    } catch (err: any) {
      console.error('Error deleting:', err);
      toast.error('Gagal menghapus foto', { id: toastId });
    }
  };

  const resetForm = () => {
    setUploadFile(null);
    setUploadPreview(null);
    setFormCaption('');
    setFormCategory('Kegiatan');
    setEditingItem(null);
    setIsModalOpen(false);
    setIsDragging(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filteredItems = selectedCategory === 'all'
    ? items
    : items.filter(item => item.category === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-dark">Kelola Galeri</h2>
          <p className="text-sm text-text-muted mt-1">{items.length} foto tersimpan</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                "p-2 rounded-lg transition-colors",
                viewMode === 'grid' ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:text-slate-600'
              )}
              title="Grid View"
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                "p-2 rounded-lg transition-colors",
                viewMode === 'list' ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:text-slate-600'
              )}
              title="List View"
            >
              <List size={18} />
            </button>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            <Upload size={20} />
            <span>Upload Foto</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-hide">
        <button
          onClick={() => setSelectedCategory('all')}
          className={cn(
            "px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition-all text-sm",
            selectedCategory === 'all'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          )}
        >
          Semua ({items.length})
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition-all text-sm",
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            )}
          >
            {cat} ({items.filter(item => item.category === cat).length})
          </button>
        ))}
      </div>

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
                <div className="aspect-square bg-slate-100" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-slate-100 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
            ))
          ) : filteredItems.length === 0 ? (
            <div className="col-span-full bg-white rounded-2xl border border-slate-100 p-16 text-center">
              <ImageIcon size={52} className="mx-auto text-slate-200 mb-4" />
              <p className="text-text-muted font-medium">
                {selectedCategory === 'all'
                  ? 'Belum ada foto. Klik "Upload Foto" untuk memulai!'
                  : `Tidak ada foto dalam kategori "${selectedCategory}"`}
              </p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div key={item.id} className="group bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300">
                <div className="relative aspect-square overflow-hidden bg-slate-100">
                  <img
                    src={item.image_url}
                    alt={item.caption || 'Foto galeri'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => setPreviewImage({ url: item.image_url, caption: item.caption })}
                          className="flex items-center space-x-1 px-2.5 py-1.5 bg-white/95 hover:bg-white rounded-lg transition-colors text-blue-600 font-semibold text-xs shadow"
                          title="Lihat"
                        >
                          <Eye size={14} />
                          <span>Lihat</span>
                        </button>
                        <button
                          onClick={() => handleEdit(item)}
                          className="flex items-center space-x-1 px-2.5 py-1.5 bg-white/95 hover:bg-white rounded-lg transition-colors text-amber-600 font-semibold text-xs shadow"
                          title="Edit"
                        >
                          <Pencil size={14} />
                          <span>Edit</span>
                        </button>
                      </div>
                      <button
                        onClick={() => handleDelete(item)}
                        className="p-1.5 bg-white/95 hover:bg-red-50 rounded-lg transition-colors"
                        title="Hapus"
                      >
                        <Trash2 size={16} className="text-red-600" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm text-text-dark font-medium line-clamp-2 mb-2 min-h-[2.5rem]">
                    {item.caption || <span className="text-slate-300 italic">Tanpa keterangan</span>}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={cn("inline-block px-2.5 py-0.5 rounded-full text-xs font-bold", CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Lainnya'])}>
                      {item.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Foto</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Keterangan</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Kategori</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Tanggal</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-6 py-6">
                      <div className="h-10 bg-slate-100 rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-text-muted">
                    {selectedCategory === 'all'
                      ? 'Belum ada foto di galeri'
                      : `Tidak ada foto dalam kategori "${selectedCategory}"`}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4">
                      <img
                        src={item.image_url}
                        alt={item.caption || 'Foto galeri'}
                        className="w-16 h-16 rounded-xl object-cover cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setPreviewImage({ url: item.image_url, caption: item.caption })}
                      />
                    </td>
                    <td className="px-6 py-4 max-w-[200px]">
                      <p className="text-sm text-text-dark line-clamp-2">
                        {item.caption || <span className="text-slate-400 italic text-xs">Tanpa keterangan</span>}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn("px-3 py-1 rounded-full text-xs font-bold", CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Lainnya'])}>
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-muted whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => setPreviewImage({ url: item.image_url, caption: item.caption })}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Preview"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="border-b border-slate-100 px-6 py-5 flex items-center justify-between sticky top-0 bg-white rounded-t-2xl z-10">
              <div className="flex items-center space-x-3">
                <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", editingItem ? 'bg-amber-50' : 'bg-blue-50')}>
                  {editingItem ? <Pencil size={20} className="text-amber-600" /> : <CloudUpload size={20} className="text-blue-600" />}
                </div>
                <h3 className="text-lg font-bold text-text-dark">{editingItem ? 'Edit Data Foto' : 'Upload Foto Baru'}</h3>
              </div>
              <button
                onClick={resetForm}
                disabled={uploading}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Drag & Drop Zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => !uploading && fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200",
                  isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50/50',
                  uploading && 'pointer-events-none opacity-60'
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
                {uploadPreview ? (
                  <div className="relative">
                    <img
                      src={uploadPreview}
                      alt="Preview"
                      className="max-h-52 mx-auto rounded-xl object-contain shadow-md"
                    />
                    {!uploading && (
                      <div className="mt-3 flex items-center justify-center space-x-2 text-sm text-slate-500">
                        <CheckCircle size={16} className="text-green-500" />
                        <span className="font-medium text-green-600">{uploadFile?.name}</span>
                        <span className="text-slate-400">— klik untuk ganti</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-4">
                    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <CloudUpload size={32} className="text-blue-400" />
                    </div>
                    <p className="font-semibold text-slate-700">Klik atau seret foto ke sini</p>
                    <p className="text-sm text-slate-400 mt-1">JPG, PNG, WEBP • Maks. 5MB</p>
                  </div>
                )}
              </div>

              {/* Caption */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Keterangan Foto <span className="text-slate-400 font-normal">(opsional)</span>
                </label>
                <input
                  type="text"
                  value={formCaption}
                  onChange={(e) => setFormCaption(e.target.value)}
                  disabled={uploading}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm disabled:opacity-60"
                  placeholder="Contoh: Kegiatan pelatihan bahasa Jepang batch 12"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Kategori</label>
                <div className="grid grid-cols-3 gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      disabled={uploading}
                      onClick={() => setFormCategory(cat)}
                      className={cn(
                        "py-2 px-3 rounded-xl text-sm font-semibold transition-all border",
                        formCategory === cat
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:bg-blue-50/50'
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-3 pt-2">
                <button
                  type="submit"
                  disabled={uploading || (!uploadFile && !editingItem)}
                  className={cn(
                    "flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl font-bold transition-all",
                    uploading || (!uploadFile && !editingItem)
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : editingItem 
                        ? 'bg-amber-600 text-white hover:bg-amber-700 shadow-lg shadow-amber-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200'
                  )}
                >
                  {uploading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                      <span>{editingItem ? 'Menyimpan...' : 'Mengupload...'}</span>
                    </>
                  ) : (
                    <>
                      {editingItem ? <CheckCircle size={20} /> : <Upload size={20} />}
                      <span>{editingItem ? 'Simpan Perubahan' : 'Upload Foto'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={uploading}
                  className="px-6 py-3 border border-slate-200 rounded-xl font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox / Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setPreviewImage(null)}
        >
          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setPreviewImage(null)}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <img
              src={previewImage.url}
              alt={previewImage.caption || 'Preview foto'}
              className="w-full h-auto max-h-[75vh] object-contain rounded-2xl shadow-2xl"
            />
            {previewImage.caption && (
              <p className="text-center text-white/80 mt-4 text-sm">{previewImage.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}