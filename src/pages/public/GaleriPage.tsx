import { Navbar, Footer } from '../../components/public/Layout';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

export default function GaleriPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch('/api/galeri')
      .then(res => res.json())
      .then(data => setItems(data));
  }, []);

  const categories = ['Semua', 'Kegiatan', 'Pemberangkatan', 'Fasilitas'];
  const [activeTab, setActiveTab] = useState('Semua');

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <section className="bg-secondary-bg py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-text-dark mb-6">Galeri Kegiatan</h1>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            Momen-momen berharga proses belajar, kebersamaan, dan keberangkatan siswa LPK Fuji Academy ke Jepang.
          </p>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-4 mb-16">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={cn(
                  "px-8 py-3 rounded-full font-bold transition-all border-2",
                  activeTab === cat 
                    ? "bg-primary border-primary text-white shadow-lg shadow-blue-100" 
                    : "bg-white border-gray-100 text-text-muted hover:border-primary hover:text-primary"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="relative rounded-3xl overflow-hidden group shadow-xl"
              >
                <img 
                  src={`https://picsum.photos/seed/fuji-${i}/600/${i % 2 === 0 ? '800' : '500'}`} 
                  alt="Gallery item"
                  className="w-full h-auto object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                  <p className="text-white font-bold text-lg">Kegiatan Belajar Mengajar</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

import { cn } from '../../lib/utils';
