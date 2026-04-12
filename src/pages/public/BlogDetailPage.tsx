import { Navbar, Footer } from '../../components/public/Layout';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);

  useEffect(() => {
    fetch('/api/blog')
      .then(res => res.json())
      .then(data => {
        const found = data.find(a => a.slug === slug);
        setArticle(found);
      });
  }, [slug]);

  if (!article) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <article className="py-24">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-center mb-12">
              <span className="text-primary font-bold uppercase tracking-widest text-sm mb-4 block">{article.kategori}</span>
              <h1 className="text-4xl md:text-5xl font-bold text-text-dark leading-tight mb-6">{article.judul}</h1>
              <div className="flex items-center justify-center text-text-muted text-sm">
                <span>{new Date(article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <span className="mx-3">•</span>
                <span>Oleh Admin Fuji Academy</span>
              </div>
            </div>

            <div className="aspect-[21/9] rounded-3xl overflow-hidden mb-16 shadow-2xl">
              <img 
                src={article.thumbnail || `https://picsum.photos/seed/${article.slug}/1200/600`} 
                alt={article.judul}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="prose prose-lg max-w-none text-text-muted leading-relaxed space-y-6">
              {article.konten.split('\n').map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </motion.div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
