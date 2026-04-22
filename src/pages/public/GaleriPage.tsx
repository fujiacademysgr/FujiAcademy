import { useEffect, useState, useCallback } from 'react';
import { Navbar, Footer } from '../../components/public/Layout';
import { supabase } from '../../lib/supabaseClient';
import { X, ZoomIn, ImageOff, Loader2 } from 'lucide-react';

interface GalleryItem {
  id: string;
  image_url: string;
  caption: string | null;
  category: string;
  created_at: string;
}

const CATEGORIES = ['Kegiatan', 'Fasilitas', 'Kelulusan', 'Pelatihan', 'Acara', 'Sosialisasi', 'Lainnya'];

const CATEGORY_BADGES: Record<string, string> = {
  Kegiatan: 'bg-blue-100 text-blue-700',
  Fasilitas: 'bg-emerald-100 text-emerald-700',
  Kelulusan: 'bg-amber-100 text-amber-700',
  Pelatihan: 'bg-violet-100 text-violet-700',
  Acara: 'bg-pink-100 text-pink-700',
  Sosialisasi: 'bg-sky-100 text-sky-700',
  Lainnya: 'bg-slate-100 text-slate-600',
};

export default function GaleriPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchGallery();
  }, []);

  // Close lightbox on Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error('Error fetching gallery:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = activeCategory === 'Semua'
    ? items
    : items.filter(item => item.category === activeCategory);

  const handleLightboxOpen = useCallback((item: GalleryItem) => {
    setLightbox(item);
    document.body.style.overflow = 'hidden';
  }, []);

  const handleLightboxClose = useCallback(() => {
    setLightbox(null);
    document.body.style.overflow = '';
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-20 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-black mb-5 leading-tight">
            Galeri Fuji Academy
          </h1>
          <p className="text-text-muted text-lg max-w-2xl mx-auto leading-relaxed">
            Abadikan momen-momen berharga kegiatan belajar, pelatihan, dan kelulusan peserta LPK Fuji Academy Bali Singaraja.
          </p>
        </div>
      </section>

      {/* Filter + Gallery Section */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {['Semua', ...CATEGORIES].map((cat) => {
              const count = cat === 'Semua'
                ? items.length
                : items.filter(i => i.category === cat).length;

              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={[
                    'px-5 py-2 rounded-full font-semibold text-sm transition-all duration-200',
                    activeCategory === cat
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 scale-105'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  ].join(' ')}
                >
                  {cat}
                  {!loading && (
                    <span className={[
                      'ml-2 text-xs font-bold px-1.5 py-0.5 rounded-full',
                      activeCategory === cat ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-500'
                    ].join(' ')}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Loading Skeleton */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="rounded-2xl overflow-hidden border border-slate-100 animate-pulse">
                  <div className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-slate-100 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Loading indicator */}
          {loading && (
            <div className="flex items-center justify-center mt-8 space-x-2 text-slate-400">
              <Loader2 size={18} className="animate-spin" />
              <span className="text-sm">Memuat foto...</span>
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredItems.length === 0 && (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <ImageOff size={36} className="text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-700 mb-2">
                {activeCategory === 'Semua' ? 'Belum ada foto' : `Belum ada foto kategori "${activeCategory}"`}
              </h3>
              <p className="text-text-muted text-sm max-w-sm mx-auto">
                Foto-foto akan segera ditambahkan. Pantau terus halaman ini ya!
              </p>
            </div>
          )}

          {/* Photo Grid */}
          {!loading && filteredItems.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredItems.map((item, index) => (
                <div
                  key={item.id}
                  className="group relative rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl cursor-pointer transition-all duration-300 hover:-translate-y-0.5 bg-white"
                  onClick={() => handleLightboxOpen(item)}
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  {/* Image */}
                  <div className="aspect-square overflow-hidden bg-slate-100">
                    <img
                      src={item.image_url}
                      alt={item.caption || `Foto ${item.category}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                    <div className="p-4 w-full">
                      {item.caption && (
                        <p className="text-white text-sm font-medium line-clamp-2 mb-2">
                          {item.caption}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${CATEGORY_BADGES[item.category] || CATEGORY_BADGES['Lainnya']}`}>
                          {item.category}
                        </span>
                        <div className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center backdrop-blur-sm">
                          <ZoomIn size={16} className="text-white" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={handleLightboxClose}
        >
          {/* Close Button */}
          <button
            onClick={handleLightboxClose}
            className="absolute top-5 right-5 w-11 h-11 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center text-white transition-colors z-10"
          >
            <X size={22} />
          </button>

          {/* Image Container */}
          <div
            className="max-w-5xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightbox.image_url}
              alt={lightbox.caption || `Foto ${lightbox.category}`}
              className="w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl"
            />
            {/* Caption & Category */}
            {(lightbox.caption || lightbox.category) && (
              <div className="mt-4 text-center space-y-2">
                {lightbox.caption && (
                  <p className="text-white/90 text-base font-medium">{lightbox.caption}</p>
                )}
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${CATEGORY_BADGES[lightbox.category] || CATEGORY_BADGES['Lainnya']}`}>
                  {lightbox.category}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
