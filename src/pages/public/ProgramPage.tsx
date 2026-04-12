import { Navbar, Footer } from '../../components/public/Layout';
import { motion } from 'motion/react';
import { BookOpen, Clock, CreditCard, CheckCircle2, Home, Utensils, Wind, WashingMachine, Users, Star } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { Link } from 'react-router-dom';

const ProgramCard = ({ 
  title, 
  duration, 
  cost, 
  badge, 
  target, 
  kurikulum, 
  badgeColor = "bg-accent-cta" 
}: { 
  title: string, 
  duration: string, 
  cost: number, 
  badge: string, 
  target: string, 
  kurikulum: string[],
  badgeColor?: string
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="bg-primary p-8 text-white relative">
        <div className={`absolute top-6 right-6 ${badgeColor} text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm`}>
          {badge}
        </div>
        <div className="w-14 h-14 bg-white/20 backdrop-blur-md text-white rounded-2xl flex items-center justify-center mb-6">
          <BookOpen size={28} />
        </div>
        <h3 className="text-2xl font-bold leading-tight mb-2">{title}</h3>
        <p className="text-blue-100 text-sm font-medium">Target: {target}</p>
      </div>

      {/* Body */}
      <div className="p-8 flex-1">
        <div className="mb-8">
          <h4 className="font-bold text-text-dark mb-4 flex items-center">
            <Star size={18} className="text-primary mr-2" /> Kurikulum Pelatihan
          </h4>
          <ul className="grid grid-cols-1 gap-3">
            {kurikulum.map((item, idx) => (
              <li key={idx} className="flex items-start text-sm text-text-muted">
                <CheckCircle2 size={16} className="text-green-500 mr-2 mt-0.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-gray-50 pt-8">
          <h4 className="font-bold text-text-dark mb-4">Fasilitas Peserta:</h4>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center bg-gray-50 px-3 py-2 rounded-xl text-xs text-text-muted border border-gray-100">
              <Home size={14} className="mr-2 text-primary" /> Asrama/Mess
            </div>
            <div className="flex items-center bg-gray-50 px-3 py-2 rounded-xl text-xs text-text-muted border border-gray-100">
              <Utensils size={14} className="mr-2 text-primary" /> Makan 3x Sehari
            </div>
            <div className="flex items-center bg-gray-50 px-3 py-2 rounded-xl text-xs text-text-muted border border-gray-100">
              <Wind size={14} className="mr-2 text-primary" /> AC Kamar & Kelas
            </div>
            <div className="flex items-center bg-gray-50 px-3 py-2 rounded-xl text-xs text-text-muted border border-gray-100">
              <WashingMachine size={14} className="mr-2 text-primary" /> Mesin Cuci
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-8 bg-gray-50 border-t border-gray-100">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Total Biaya</p>
            <p className="text-3xl font-black text-primary">{formatCurrency(cost)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Durasi</p>
            <p className="text-lg font-bold text-text-dark">{duration}</p>
          </div>
        </div>
        <Link 
          to="/pendaftaran"
          className="w-full bg-accent-cta text-white py-4 rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-100 flex items-center justify-center"
        >
          Daftar Program Ini
        </Link>
      </div>
    </motion.div>
  );
};

export default function ProgramPage() {
  const magangKurikulum = [
    "Minna no Nihongo 1 & 2",
    "Irodori (bahasa Jepang kontekstual)",
    "Kaiwa (percakapan sehari-hari & kerja)",
    "Kanji N5 & N4",
    "Persiapan & ujian sertifikat JFT Basic A2",
    "Gratis interview sampai mendapatkan job",
    "Jaminan pasti berangkat kerja ke Jepang",
    "Kontrak kerja 3 tahun di Jepang"
  ];

  const sswKurikulum = [
    "Minna no Nihongo 1 & 2",
    "Irodori (bahasa Jepang kontekstual)",
    "Kaiwa (percakapan & komunikasi kerja)",
    "Kanji N5 & N4",
    "Persiapan & ujian sertifikat JFT Basic A2",
    "Materi teknis sesuai bidang kerja khusus",
    "Ujian & sertifikat keahlian SSW",
    "Gratis interview sampai mendapatkan job",
    "Jaminan pasti berangkat kerja ke Jepang",
    "Kontrak kerja maksimal 5 tahun",
    "Bantuan administrasi penuh hingga berangkat"
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <section className="bg-secondary-bg py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-text-dark mb-6">Program Pelatihan Kami</h1>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            Pilih program yang sesuai dengan tujuan karir Anda. Kami menyediakan pelatihan intensif dari dasar hingga siap berangkat.
          </p>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-24">
            <ProgramCard 
              title="Magang Kerja di Jepang (Ginou Jisshuusei)"
              duration="6 Bulan"
              cost={35000000}
              badge="Program Unggulan"
              target="Lulusan SMA/SMK/D3/S1, usia 18–35 tahun"
              kurikulum={magangKurikulum}
            />
            <ProgramCard 
              title="Specified Skilled Worker / SSW (Tokutei Ginou)"
              duration="6 Bulan"
              cost={35000000}
              badge="Kontrak Lebih Lama"
              target="Lulusan SMA/SMK/D3/S1, usia 18–39 tahun"
              kurikulum={sswKurikulum}
              badgeColor="bg-blue-600"
            />
          </div>

          {/* Comparison Table */}
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-text-dark mb-4">Perbandingan Program</h2>
              <p className="text-text-muted">Bandingkan kedua jalur untuk menentukan pilihan terbaik Anda.</p>
            </div>
            <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-primary text-white">
                    <th className="p-6 font-bold uppercase tracking-wider text-sm">Fitur</th>
                    <th className="p-6 font-bold uppercase tracking-wider text-sm">Program Magang</th>
                    <th className="p-6 font-bold uppercase tracking-wider text-sm">Program SSW</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="p-6 font-bold text-text-dark bg-gray-50/50">Durasi Pelatihan</td>
                    <td className="p-6 text-text-muted">6 Bulan</td>
                    <td className="p-6 text-text-muted">6 Bulan</td>
                  </tr>
                  <tr>
                    <td className="p-6 font-bold text-text-dark bg-gray-50/50">Kontrak Kerja</td>
                    <td className="p-6 text-text-muted">3 Tahun</td>
                    <td className="p-6 text-text-muted">Maksimal 5 Tahun</td>
                  </tr>
                  <tr>
                    <td className="p-6 font-bold text-text-dark bg-gray-50/50">Sertifikat Utama</td>
                    <td className="p-6 text-text-muted">JFT Basic A2</td>
                    <td className="p-6 text-text-muted">JFT Basic A2 + Skill SSW</td>
                  </tr>
                  <tr>
                    <td className="p-6 font-bold text-text-dark bg-gray-50/50">Cocok Untuk</td>
                    <td className="p-6 text-text-muted">Pemula, usia 18-35</td>
                    <td className="p-6 text-text-muted">Ingin karir lama, usia 18-39</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
