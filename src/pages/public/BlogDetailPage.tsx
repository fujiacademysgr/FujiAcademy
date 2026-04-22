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
        
        if (found) {
          document.title = `${found.judul} | LPK Fuji Academy Bali`;
          
          // SEO Meta Description
          let metaDesc = document.querySelector('meta[name="description"]');
          if (!metaDesc) {
            metaDesc = document.createElement('meta');
            metaDesc.setAttribute('name', 'description');
            document.head.appendChild(metaDesc);
          }
          metaDesc.setAttribute('content', found.excerpt || found.konten.substring(0, 160));
        }
      });

    return () => {
      document.title = 'LPK Fuji Academy Bali';
    };
  }, [slug]);

  if (!article) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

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
              <span className="text-primary font-bold uppercase tracking-widest text-sm mb-4 block px-4 py-1.5 bg-blue-50 w-fit mx-auto rounded-full">
                {article.kategori}
              </span>
              <h1 className="text-4xl md:text-5xl font-bold text-text-dark leading-tight mb-8 mt-6">{article.judul}</h1>
              <div className="flex items-center justify-center text-text-muted text-sm font-medium">
                <span className="flex items-center">
                  <Calendar size={16} className="mr-2" />
                  {new Date(article.tanggalPublish || article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
                <span className="mx-4 text-slate-200">|</span>
                <span>Oleh {article.penulis || 'Admin Fuji Academy'}</span>
              </div>
            </div>

            <div className="aspect-[21/9] rounded-[40px] overflow-hidden mb-16 shadow-2xl border border-slate-100">
              <img 
                src={article.thumbnail || `https://picsum.photos/seed/${article.slug}/1200/600`} 
                alt={article.judul}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="max-w-3xl mx-auto">
              <div className="prose prose-lg prose-slate max-w-none text-text-dark/80 leading-relaxed text-lg">
                {article.konten.split('\n\n').map((p, i) => (
                  <p key={i} className="mb-8 last:mb-0">
                    {p.split('\n').map((line, j) => (
                      <React.Fragment key={j}>
                        {line}
                        {j < p.split('\n').length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </p>
                ))}
              </div>
              
              {article.tags && (
                <div className="mt-16 pt-8 border-t border-slate-100">
                  <div className="flex flex-wrap gap-2">
                    {article.tags.split(',').map((tag, i) => (
                      <span key={i} className="px-4 py-1.5 bg-slate-50 text-slate-500 rounded-full text-sm font-medium hover:bg-slate-100 transition-colors cursor-default">
                        #{tag.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </article>

      <Footer />
    </div>
  );
}

import React from 'react';
import { Calendar } from 'lucide-react';
