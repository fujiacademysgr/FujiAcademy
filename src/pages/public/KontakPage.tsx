import { Navbar, Footer } from '../../components/public/Layout';
import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

export default function KontakPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <section className="bg-secondary-bg py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-text-dark mb-6">Hubungi Kami</h1>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            Punya pertanyaan? Tim kami siap membantu Anda memberikan informasi lengkap mengenai program dan pendaftaran.
          </p>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div className="space-y-12">
              <div>
                <h2 className="text-3xl font-bold text-text-dark mb-8">Informasi Kontak</h2>
                <div className="space-y-8">
                  <div className="flex items-start space-x-6">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-text-dark mb-1">Alamat Kantor</h4>
                      <p className="text-text-muted leading-relaxed">Jl. Udayana No.02, Banjar Jawa, Kec. Buleleng, Kab. Buleleng, Bali 81113</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-6">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                      <Phone size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-text-dark mb-1">Telepon / WhatsApp</h4>
                      <p className="text-text-muted leading-relaxed">0811-3811-3443</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-6">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                      <Clock size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-text-dark mb-1">Jam Operasional</h4>
                      <p className="text-text-muted leading-relaxed">Senin - Sabtu: 08:00 - 17:00 WITA</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl overflow-hidden shadow-xl h-80 border border-gray-100">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3949.957591648058!2d115.0847423!3d-8.1113115!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd1909890f59099%3A0x6090909090909090!2sLPK%20Fuji%20Academy%20Bali!5e0!3m2!1sid!2sid!4v1712345678901!5m2!1sid!2sid" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-2xl shadow-gray-200/50 p-8 md:p-12 border border-gray-100">
              <h3 className="text-2xl font-bold text-text-dark mb-8">Kirim Pesan</h3>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function ContactForm() {
  const [formData, setFormData] = useState({ nama: '', kontak: '', pesan: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama || !formData.kontak || !formData.pesan) {
      toast.error('Mohon lengkapi semua field');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/pesan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Gagal mengirim pesan');

      setIsSuccess(true);
      toast.success('Pesan Anda berhasil dikirim!');
      setFormData({ nama: '', kontak: '', pesan: '' });
    } catch (err) {
      toast.error('Gagal mengirim pesan. Silakan coba lagi nanti.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-12"
      >
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} />
        </div>
        <h4 className="text-xl font-bold text-text-dark mb-2">Terima Kasih!</h4>
        <p className="text-text-muted mb-8">Pesan Anda telah kami terima. Tim kami akan segera menghubungi Anda.</p>
        <button 
          onClick={() => setIsSuccess(false)}
          className="text-primary font-bold hover:underline"
        >
          Kirim pesan lagi
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-semibold text-text-dark mb-2">Nama Lengkap</label>
        <input 
          value={formData.nama}
          onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary transition-all" 
          placeholder="Nama Anda" 
          required
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-text-dark mb-2">Email / WhatsApp</label>
        <input 
          value={formData.kontak}
          onChange={(e) => setFormData({ ...formData, kontak: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary transition-all" 
          placeholder="contoh@email.com atau 0812..." 
          required
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-text-dark mb-2">Pesan</label>
        <textarea 
          value={formData.pesan}
          onChange={(e) => setFormData({ ...formData, pesan: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary h-40 transition-all" 
          placeholder="Tuliskan pertanyaan Anda..."
          required
        ></textarea>
      </div>
      <button 
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center space-x-2 disabled:opacity-70"
      >
        {isSubmitting ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <>
            <Send size={18} />
            <span>Kirim Pesan Sekarang</span>
          </>
        )}
      </button>
    </form>
  );
}
