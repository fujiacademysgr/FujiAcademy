import { Navbar, Footer } from '../../components/public/Layout';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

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
                      <p className="text-text-muted leading-relaxed">Jl. Udayana No.168, Banjar Jawa, Kec. Buleleng, Kab. Buleleng, Bali 81113</p>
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
              <form className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-text-dark mb-2">Nama Lengkap</label>
                  <input className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" placeholder="Nama Anda" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text-dark mb-2">Email</label>
                  <input className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" placeholder="email@contoh.com" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text-dark mb-2">Pesan</label>
                  <textarea className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary h-40" placeholder="Tuliskan pertanyaan Anda..."></textarea>
                </div>
                <button className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
                  Kirim Pesan Sekarang
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
