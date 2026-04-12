import { Navbar, Footer } from '../../components/public/Layout';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface Article {
  id: string;
  judul: string;
  slug: string;
  kategori: string;
  thumbnail: string;
  createdAt: string;
  konten: string;
}

export default function BlogPage() {
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    fetch('/api/blog')
      .then(res => res.json())
      .then(data => setArticles(data));
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <section className="bg-secondary-bg py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-text-dark mb-6">Berita & Artikel</h1>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            Dapatkan informasi terbaru seputar peluang kerja di Jepang, tips belajar bahasa, dan kegiatan di LPK Fuji Academy.
          </p>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {articles.map((article, i) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group cursor-pointer"
              >
                <Link to={`/blog/${article.slug}`}>
                  <div className="relative aspect-[16/10] rounded-3xl overflow-hidden mb-6 shadow-lg">
                    <img 
                      src={article.thumbnail || `https://picsum.photos/seed/${article.slug}/600/400`} 
                      alt={article.judul}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="bg-white/90 backdrop-blur-sm text-primary px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                        {article.kategori}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-text-dark mb-3 group-hover:text-primary transition-colors leading-tight">
                    {article.judul}
                  </h3>
                  <p className="text-text-muted text-sm mb-4 line-clamp-2 leading-relaxed">
                    {article.konten.substring(0, 120)}...
                  </p>
                  <div className="flex items-center text-xs text-text-muted font-medium">
                    <span>{new Date(article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    <span className="mx-2">•</span>
                    <span>5 min read</span>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
