import React, { useEffect, useRef, useState } from 'react';
import { Plus, Edit2, Trash2, Save, X, Upload, CheckCircle, Loader2, Image as ImageIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabaseClient';

interface BlogPost {
  id: string;
  judul: string;
  slug: string;
  konten: string;
  excerpt: string;
  thumbnail: string;
  kategori: string;
  tags: string;
  status: 'draft' | 'published';
  penulis: string;
  tanggalPublish: string;
  createdAt?: string;
}

export default function AdminBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Omit<BlogPost, 'id' | 'createdAt'>>({
    judul: '',
    slug: '',
    konten: '',
    excerpt: '',
    thumbnail: '',
    kategori: 'Berita',
    tags: '',
    status: 'draft',
    penulis: '',
    tanggalPublish: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchPosts();
  }, []);

  // ─── Supabase Image Upload ────────────────────────────────────────────────
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type & size (max 5 MB)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Format file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file terlalu besar. Maksimal 5 MB.');
      return;
    }

    const ext = file.name.split('.').pop();
    const uniqueName = `blog-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    setIsUploading(true);
    try {
      const { error: uploadError } = await supabase.storage
        .from('blog-images')
        .upload(uniqueName, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('blog-images')
        .getPublicUrl(uniqueName);

      setFormData((prev) => ({ ...prev, thumbnail: data.publicUrl }));
      toast.success('Gambar berhasil diupload!');
    } catch (err: unknown) {
      console.error('Upload error:', err);
      toast.error('Gagal mengupload gambar.');
    } finally {
      setIsUploading(false);
      // Reset input so same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };
  // ─────────────────────────────────────────────────────────────────────────

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/blog');
      const data = await res.json();
      setPosts(data || []);
    } catch (err) {
      console.error('Error fetching posts:', err);
      toast.error('Gagal mengambil data blog');
    } finally {
      setLoading(false);
    }
  };

  const cleanContent = (text: string) => {
    // Remove Markdown bold markers (**) and other common AI markers
    return text.replace(/\*\*/g, '').replace(/### /g, '');
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const dataToSave = {
      ...formData,
      judul: cleanContent(formData.judul),
      konten: cleanContent(formData.konten),
      excerpt: cleanContent(formData.excerpt),
      slug: (formData.slug || generateSlug(formData.judul)).toLowerCase(),
      tanggalPublish: new Date(formData.tanggalPublish).toISOString(),
    };

    try {
      const url = editingId ? `/api/blog/${editingId}` : '/api/blog';
      const method = editingId ? 'PATCH' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(dataToSave),
      });

      if (!res.ok) throw new Error('Failed to save post');
      
      toast.success(editingId ? 'Post berhasil diperbarui' : 'Post berhasil ditambahkan');
      resetForm();
      fetchPosts();
    } catch (err) {
      console.error('Error saving post:', err);
      toast.error('Gagal menyimpan post');
    }
  };

  const handleEdit = (post: BlogPost) => {
    setEditingId(post.id);
    setFormData({
      judul: post.judul,
      slug: post.slug,
      konten: post.konten,
      excerpt: post.excerpt || '',
      thumbnail: post.thumbnail || '',
      kategori: post.kategori,
      tags: post.tags || '',
      status: post.status as 'draft' | 'published',
      penulis: post.penulis || '',
      tanggalPublish: post.tanggalPublish ? new Date(post.tanggalPublish).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus post ini?')) return;

    try {
      const res = await fetch(`/api/blog/${id}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
      });

      if (!res.ok) throw new Error('Failed to delete post');
      
      toast.success('Post berhasil dihapus');
      fetchPosts();
    } catch (err) {
      console.error('Error deleting post:', err);
      toast.error('Gagal menghapus post');
    }
  };

  const resetForm = () => {
    setFormData({
      judul: '',
      slug: '',
      konten: '',
      excerpt: '',
      thumbnail: '',
      kategori: 'Berita',
      tags: '',
      status: 'draft',
      penulis: '',
      tanggalPublish: new Date().toISOString().split('T')[0],
    });
    setEditingId(null);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-text-dark">Kelola Blog</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          <span>Tulis Artikel Baru</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Artikel</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Kategori</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Penulis</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Tanggal</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-6 py-8 h-16 bg-slate-50/50"></td>
                  </tr>
                ))
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    Belum ada artikel. Mulai tulis artikel pertama Anda!
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        {post.thumbnail && (
                          <img
                            src={post.thumbnail}
                            alt={post.judul}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                        )}
                        <div>
                          <p className="font-bold text-text-dark line-clamp-1">{post.judul}</p>
                          <p className="text-xs text-text-muted line-clamp-1">{post.excerpt}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-xs font-bold">
                        {post.kategori}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-dark">{post.penulis}</td>
                    <td className="px-6 py-4 text-sm text-text-muted">
                      {new Date(post.tanggalPublish || post.createdAt || Date.now()).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold",
                        post.status === 'published'
                          ? 'bg-green-50 text-green-600'
                          : 'bg-amber-50 text-amber-600'
                      )}>
                        {post.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(post)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-text-dark">
                {editingId ? 'Edit Artikel' : 'Tulis Artikel Baru'}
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
                <label className="block text-sm font-semibold text-slate-700 mb-2">Judul Artikel</label>
                <input
                  type="text"
                  required
                  value={formData.judul}
                  onChange={(e) => setFormData({
                    ...formData,
                    judul: e.target.value,
                    slug: generateSlug(e.target.value)
                  })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="Masukkan judul artikel..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Slug URL (SEO)</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-slate-50"
                  placeholder="auto-generate-dari-judul"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Ringkasan (Excerpt)</label>
                <textarea
                  required
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
                  placeholder="Tulis ringkasan singkat artikel..."
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-semibold text-slate-700">Konten Artikel</label>
                  <span className="text-xs text-text-muted">Gunakan paragraf untuk memisahkan teks</span>
                </div>
                <textarea
                  required
                  value={formData.konten}
                  onChange={(e) => setFormData({ ...formData, konten: e.target.value })}
                  rows={12}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none font-sans text-sm"
                  placeholder="Tulis konten artikel lengkap secara natural..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Kategori</label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  >
                    <option value="Berita">Berita</option>
                    <option value="Tips & Trik">Tips & Trik</option>
                    <option value="Pengalaman">Pengalaman</option>
                    <option value="Budaya Jepang">Budaya Jepang</option>
                    <option value="Info Program">Info Program</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Penulis</label>
                  <input
                    type="text"
                    required
                    value={formData.penulis}
                    onChange={(e) => setFormData({ ...formData, penulis: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="Nama penulis"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* ── Thumbnail Upload ── */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Thumbnail</label>

                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleImageUpload}
                  />

                  {/* Upload button area */}
                  <div
                    onClick={() => !isUploading && fileInputRef.current?.click()}
                    className={cn(
                      'relative flex flex-col items-center justify-center gap-2 w-full h-[108px] rounded-xl border-2 border-dashed transition-all cursor-pointer overflow-hidden',
                      isUploading
                        ? 'border-blue-300 bg-blue-50 cursor-not-allowed'
                        : formData.thumbnail
                        ? 'border-green-300 bg-green-50 hover:border-green-400'
                        : 'border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50'
                    )}
                  >
                    {/* Preview overlay when thumbnail exists */}
                    {formData.thumbnail && !isUploading && (
                      <img
                        src={formData.thumbnail}
                        alt="preview"
                        className="absolute inset-0 w-full h-full object-cover opacity-30"
                      />
                    )}

                    <div className="relative z-10 flex flex-col items-center gap-1 text-center px-2">
                      {isUploading ? (
                        <>
                          <Loader2 size={22} className="animate-spin text-blue-500" />
                          <span className="text-xs font-medium text-blue-500">Mengupload...</span>
                        </>
                      ) : formData.thumbnail ? (
                        <>
                          <CheckCircle size={22} className="text-green-500" />
                          <span className="text-xs font-medium text-green-600">Upload selesai</span>
                          <span className="text-[10px] text-slate-400">Klik untuk ganti</span>
                        </>
                      ) : (
                        <>
                          <Upload size={22} className="text-slate-400" />
                          <span className="text-xs font-medium text-slate-500">Klik untuk upload gambar</span>
                          <span className="text-[10px] text-slate-400">JPG, PNG, WebP · Maks 5 MB</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* URL fallback — still editable */}
                  <input
                    type="url"
                    value={formData.thumbnail}
                    onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                    className="mt-2 w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="Atau paste URL langsung..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Tags (Pisahkan koma)</label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="jepang, karir, lpk"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Tanggal Publish</label>
                  <input
                    type="date"
                    required
                    value={formData.tanggalPublish}
                    onChange={(e) => setFormData({ ...formData, tanggalPublish: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'published' })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                >
                  <Save size={20} />
                  <span>{editingId ? 'Perbarui Artikel' : 'Publish Artikel'}</span>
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