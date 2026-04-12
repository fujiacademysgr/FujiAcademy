import { Navbar, Footer } from '../../components/public/Layout';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Users, GraduationCap, PlaneTakeoff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';

const StatItem = ({ value, suffix = '', label }: { value: number, suffix?: string, label: string }) => {
  const [count, setCount] = useState(0);
  const countRef = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          let start = 0;
          const end = value;
          const duration = 2000;
          const increment = end / (duration / 16);
          
          const timer = setInterval(() => {
            start += increment;
            if (start >= end) {
              setCount(end);
              clearInterval(timer);
            } else {
              setCount(Math.floor(start));
            }
          }, 16);
        }
      },
      { threshold: 0.5 }
    );

    if (countRef.current) {
      observer.observe(countRef.current);
    }

    return () => observer.disconnect();
  }, [value, hasAnimated]);

  return (
    <div ref={countRef}>
      <p className="text-4xl font-bold text-primary mb-2">
        {count}{suffix}
      </p>
      <p className="text-sm text-text-muted font-semibold uppercase tracking-wider">{label}</p>
    </div>
  );
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center space-x-2 bg-secondary-bg text-primary px-4 py-2 rounded-full text-sm font-bold mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <span>Pendaftaran Gelombang Baru Dibuka</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-text-dark leading-tight mb-8">
                Wujudkan Karir Impian Anda di <span className="text-primary font-serif italic">Jepang</span>
              </h1>
              <p className="text-xl text-text-muted mb-10 leading-relaxed max-w-xl">
                LPK Fuji Academy Bali Singaraja membantu Anda menguasai bahasa Jepang dan mendapatkan penempatan kerja resmi dengan gaji tinggi.
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Link
                  to="/pendaftaran"
                  className="bg-primary text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 flex items-center justify-center group"
                >
                  Mulai Pendaftaran
                  <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/program"
                  className="bg-white text-text-dark border-2 border-gray-100 px-8 py-4 rounded-full font-bold text-lg hover:border-primary hover:text-primary transition-all flex items-center justify-center"
                >
                  Lihat Program
                </Link>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://picsum.photos/seed/japan-work/800/600"
                  alt="Training at Fuji Academy"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
              </div>
              
              {/* Floating Stats */}
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-gray-50 hidden md:block">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                    <Users size={24} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-text-dark">500+</p>
                    <p className="text-xs text-text-muted font-medium">Alumni Berangkat</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-secondary-bg py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <StatItem value={5} suffix=".0" label="Rating Google" />
            <StatItem value={100} suffix="%" label="Resmi & Legal" />
            <StatItem value={100} suffix="+" label="Mitra Perusahaan di Jepang" />
            <StatItem value={76} label="Review Positif" />
          </div>
        </div>
      </section>

      {/* Program Preview */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-text-dark mb-6">Program Unggulan Kami</h2>
            <p className="text-text-muted text-lg">Pilih jalur karir yang paling sesuai dengan impian dan rencana masa depan Anda di Jepang.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Program 1 */}
            <motion.div whileHover={{ y: -10 }} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col">
              <div className="bg-primary p-6 text-white">
                <div className="flex justify-between items-start mb-4">
                  <span className="bg-white/20 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Program Unggulan</span>
                </div>
                <h3 className="text-xl font-bold leading-tight">Magang Kerja di Jepang (Ginou Jisshuusei)</h3>
              </div>
              <div className="p-8 flex-1">
                <p className="text-text-muted text-sm mb-6">Kontrak kerja 3 tahun dengan proses yang relatif lebih mudah untuk mendapatkan pengalaman kerja internasional.</p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center text-sm text-text-dark font-medium">
                    <CheckCircle2 size={16} className="text-green-500 mr-2" /> Kontrak 3 Tahun
                  </li>
                  <li className="flex items-center text-sm text-text-dark font-medium">
                    <CheckCircle2 size={16} className="text-green-500 mr-2" /> Sertifikat JFT Basic A2
                  </li>
                </ul>
                <Link to="/program" className="text-primary font-bold text-sm flex items-center hover:underline">
                  Selengkapnya <ArrowRight size={16} className="ml-1" />
                </Link>
              </div>
            </motion.div>

            {/* Program 2 */}
            <motion.div whileHover={{ y: -10 }} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col">
              <div className="bg-primary p-6 text-white">
                <div className="flex justify-between items-start mb-4">
                  <span className="bg-white/20 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Kontrak Lebih Lama</span>
                </div>
                <h3 className="text-xl font-bold leading-tight">Specified Skilled Worker / SSW (Tokutei Ginou)</h3>
              </div>
              <div className="p-8 flex-1">
                <p className="text-text-muted text-sm mb-6">Kontrak kerja hingga 5 tahun dengan materi teknis sesuai bidang khusus dan gaji yang lebih kompetitif.</p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center text-sm text-text-dark font-medium">
                    <CheckCircle2 size={16} className="text-green-500 mr-2" /> Kontrak Maks 5 Tahun
                  </li>
                  <li className="flex items-center text-sm text-text-dark font-medium">
                    <CheckCircle2 size={16} className="text-green-500 mr-2" /> Sertifikat Keahlian SSW
                  </li>
                </ul>
                <Link to="/program" className="text-primary font-bold text-sm flex items-center hover:underline">
                  Selengkapnya <ArrowRight size={16} className="ml-1" />
                </Link>
              </div>
            </motion.div>

            {/* CTA Card */}
            <motion.div whileHover={{ y: -10 }} className="bg-secondary-bg rounded-3xl border-2 border-dashed border-primary/30 p-8 flex flex-col justify-center items-center text-center">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                <Users size={32} />
              </div>
              <h3 className="text-xl font-bold text-text-dark mb-4">Bingung memilih program?</h3>
              <p className="text-text-muted text-sm mb-8">Konsultasi gratis dengan tim kami untuk menentukan jalur terbaik sesuai profil Anda.</p>
              <a
                href="https://wa.me/6281138113443"
                className="w-full bg-accent-cta text-white py-3 rounded-xl font-bold hover:scale-105 transition-transform shadow-lg shadow-amber-100"
              >
                Hubungi WhatsApp
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-text-dark mb-6">Mengapa Memilih Fuji Academy?</h2>
            <p className="text-text-muted text-lg">Kami memberikan pendampingan penuh mulai dari nol hingga Anda menapakkan kaki di Jepang.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <GraduationCap size={32} />,
                title: 'Kurikulum Standar Jepang',
                desc: 'Materi pembelajaran yang disesuaikan dengan kebutuhan industri dan ujian JLPT/JFT.'
              },
              {
                icon: <Users size={32} />,
                title: 'Instruktur Berpengalaman',
                desc: 'Diajar oleh sensei yang pernah tinggal di Jepang dan ahli di bidangnya.'
              },
              {
                icon: <PlaneTakeoff size={32} />,
                title: 'Penempatan Kerja Pasti',
                desc: 'Jaringan luas dengan perusahaan di Jepang untuk berbagai sektor pekerjaan.'
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -10 }}
                className="p-8 bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-xl transition-all"
              >
                <div className="w-16 h-16 bg-secondary-bg text-primary rounded-2xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-text-dark mb-4">{feature.title}</h3>
                <p className="text-text-muted leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/2 translate-y-1/2"></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl font-bold text-white mb-8">Siap Memulai Karir Internasional Anda?</h2>
          <p className="text-blue-100 text-xl mb-12">Konsultasi gratis sekarang dan temukan program yang paling sesuai untuk masa depan Anda.</p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link
              to="/pendaftaran"
              className="bg-accent-cta text-white px-10 py-4 rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-lg"
            >
              Daftar Sekarang
            </Link>
            <a
              href="https://wa.me/6281138113443"
              className="bg-white text-primary px-10 py-4 rounded-full font-bold text-lg hover:bg-blue-50 transition-colors"
            >
              Hubungi WhatsApp
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
