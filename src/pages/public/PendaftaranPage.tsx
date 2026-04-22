import { Navbar, Footer } from '../../components/public/Layout';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-hot-toast';
import { CheckCircle2, User, BookOpen, Send } from 'lucide-react';
import { cn } from '../../lib/utils';

const schema = z.object({
  namaLengkap: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Email tidak valid'),
  noHp: z.string().min(10, 'Nomor HP minimal 10 digit'),
  tempatLahir: z.string().min(2, 'Tempat lahir wajib diisi'),
  tanggalLahir: z.string().min(1, 'Tanggal lahir wajib diisi'),
  jenisKelamin: z.string().min(1, 'Pilih jenis kelamin'),
  alamat: z.string().min(5, 'Alamat minimal 5 karakter'),
  program: z.string().min(1, 'Pilih program'),
  pilihanJob1: z.string().min(1, 'Pilih job utama'),
  pilihanJob2: z.string().min(1, 'Pilih job alternatif'),
  motivasi: z.string().min(10, 'Motivasi minimal 10 karakter'),
});

type FormData = z.infer<typeof schema>;


export default function PendaftaranPage() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors }, trigger } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const nextStep = async () => {
    let fields: (keyof FormData)[] = [];
    if (step === 1) fields = ['namaLengkap', 'email', 'noHp', 'tempatLahir', 'tanggalLahir', 'jenisKelamin'];
    if (step === 2) fields = ['alamat', 'program', 'pilihanJob1', 'pilihanJob2', 'motivasi'];

    const isValid = await trigger(fields);
    if (isValid) setStep(step + 1);
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      // Kirim ke Express API (Prisma/SQLite) - sumber kebenaran yang sama dengan Admin Dashboard
      const response = await fetch('/api/pendaftar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          namaLengkap: data.namaLengkap,
          email: data.email,
          noHp: data.noHp,
          tempatLahir: data.tempatLahir,
          tanggalLahir: data.tanggalLahir,
          jenisKelamin: data.jenisKelamin,
          alamat: data.alamat,
          program: data.program,
          pilihanJob1: data.pilihanJob1,
          pilihanJob2: data.pilihanJob2,
          motivasi: data.motivasi,
        }),
      });

      // HANYA tampilkan sukses jika server benar-benar confirm berhasil
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server error: ${response.status}`);
      }

      // Database confirmed success — sekarang aman untuk tampilkan UI sukses
      setIsSuccess(true);
      toast.success('Pendaftaran berhasil dikirim!');
    } catch (err: any) {
      console.error('Error submitting application:', err);
      toast.error(`Gagal mendaftar: ${err.message || 'Terjadi kesalahan server. Coba lagi.'}`);
      // isSuccess TIDAK diubah ke true — user tetap di form
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-2xl mx-auto py-32 px-4 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 size={48} />
          </motion.div>
          <h1 className="text-3xl font-bold text-text-dark mb-4">Pendaftaran Berhasil!</h1>
          <p className="text-text-muted text-lg mb-8">Terima kasih telah mendaftar di LPK Fuji Academy Singaraja. Tim kami akan menghubungi Anda melalui WhatsApp dalam waktu 1-2 hari kerja.</p>
          <button onClick={() => window.location.href = '/'} className="bg-primary text-white px-8 py-3 rounded-full font-bold">Kembali ke Beranda</button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto py-16 px-4">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-text-dark mb-4">Formulir Pendaftaran Online</h1>
          <p className="text-text-muted">Lengkapi data diri Anda untuk memulai langkah menuju karir di Jepang.</p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-12 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -translate-y-1/2 z-0"></div>
          {[1, 2, 3].map((s) => (
            <div key={s} className={cn("relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all", step >= s ? "bg-primary text-white" : "bg-white border-2 border-gray-200 text-gray-400")}>
              {s}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8 md:p-12 border border-gray-100">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <h2 className="text-xl font-bold text-text-dark flex items-center"><User className="mr-2 text-primary" /> Data Pribadi</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-text-dark mb-2">Nama Lengkap</label>
                    <input {...register('namaLengkap')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" placeholder="Sesuai KTP" />
                    {errors.namaLengkap && <p className="text-red-500 text-xs mt-1">{errors.namaLengkap.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-dark mb-2">Email</label>
                    <input {...register('email')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" placeholder="contoh@email.com" />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-dark mb-2">Nomor WhatsApp</label>
                    <input {...register('noHp')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" placeholder="08123456789" />
                    {errors.noHp && <p className="text-red-500 text-xs mt-1">{errors.noHp.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-dark mb-2">Tempat Lahir</label>
                    <input {...register('tempatLahir')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" placeholder="Kota" />
                    {errors.tempatLahir && <p className="text-red-500 text-xs mt-1">{errors.tempatLahir.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-dark mb-2">Tanggal Lahir</label>
                    <input type="date" {...register('tanggalLahir')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" />
                    {errors.tanggalLahir && <p className="text-red-500 text-xs mt-1">{errors.tanggalLahir.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-dark mb-2">Jenis Kelamin</label>
                    <select {...register('jenisKelamin')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary">
                      <option value="">Pilih</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                    {errors.jenisKelamin && <p className="text-red-500 text-xs mt-1">{errors.jenisKelamin.message}</p>}
                  </div>
                </div>
                <button type="button" onClick={nextStep} className="w-full bg-primary text-white py-4 rounded-xl font-bold mt-8">Lanjut ke Langkah 2</button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <h2 className="text-xl font-bold text-text-dark flex items-center"><BookOpen className="mr-2 text-primary" /> Detail Program</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-text-dark mb-2">Alamat Lengkap</label>
                    <textarea {...register('alamat')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary h-24" placeholder="Alamat domisili saat ini"></textarea>
                    {errors.alamat && <p className="text-red-500 text-xs mt-1">{errors.alamat.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-dark mb-2">Pilih Program</label>
                    <select {...register('program')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary">
                      <option value="">Pilih Program</option>
                      <option value="Magang Kerja di Jepang (Ginou Jisshuusei)">Magang Kerja di Jepang (Ginou Jisshuusei)</option>
                      <option value="Specified Skilled Worker / SSW (Tokutei Ginou)">Specified Skilled Worker / SSW (Tokutei Ginou)</option>
                    </select>
                    {errors.program && <p className="text-red-500 text-xs mt-1">{errors.program.message}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-text-dark mb-2">Pilihan Job Utama (Prioritas 1)</label>
                      <select {...register('pilihanJob1')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary">
                        <option value="">Pilih Job Utama</option>
                        <option value="Kaigo (Caregiver)">Kaigo (Caregiver)</option>
                        <option value="Konstruksi">Konstruksi</option>
                        <option value="Pengolahan Makanan">Pengolahan Makanan</option>
                        <option value="Building Cleaning">Building Cleaning</option>
                        <option value="Manufaktur">Manufaktur</option>
                        <option value="Pertanian">Pertanian</option>
                        <option value="Peternakan">Peternakan</option>
                        <option value="Perhotelan">Perhotelan</option>
                        <option value="Restoran">Restoran</option>
                      </select>
                      {errors.pilihanJob1 && <p className="text-red-500 text-xs mt-1">{errors.pilihanJob1.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-text-dark mb-2">Pilihan Job Alternatif (Prioritas 2)</label>
                      <select {...register('pilihanJob2')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary">
                        <option value="">Pilih Job Alternatif</option>
                        <option value="Kaigo (Caregiver)">Kaigo (Caregiver)</option>
                        <option value="Konstruksi">Konstruksi</option>
                        <option value="Pengolahan Makanan">Pengolahan Makanan</option>
                        <option value="Building Cleaning">Building Cleaning</option>
                        <option value="Manufaktur">Manufaktur</option>
                        <option value="Pertanian">Pertanian</option>
                        <option value="Peternakan">Peternakan</option>
                        <option value="Perhotelan">Perhotelan</option>
                        <option value="Restoran">Restoran</option>
                      </select>
                      {errors.pilihanJob2 && <p className="text-red-500 text-xs mt-1">{errors.pilihanJob2.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-text-dark mb-2">Motivasi Kerja ke Jepang</label>
                    <textarea {...register('motivasi')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary h-32" placeholder="Ceritakan alasan Anda ingin belajar dan bekerja di Jepang"></textarea>
                    {errors.motivasi && <p className="text-red-500 text-xs mt-1">{errors.motivasi.message}</p>}
                  </div>
                </div>
                <div className="flex space-x-4 mt-8">
                  <button type="button" onClick={() => setStep(1)} className="flex-1 bg-gray-100 text-text-dark py-4 rounded-xl font-bold">Kembali</button>
                  <button type="button" onClick={nextStep} className="flex-1 bg-primary text-white py-4 rounded-xl font-bold">Lanjut ke Langkah 3</button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 text-center">
                <div className="w-20 h-20 bg-blue-50 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <Send size={32} />
                </div>
                <h2 className="text-2xl font-bold text-text-dark">Konfirmasi Pendaftaran</h2>
                <p className="text-text-muted">Pastikan semua data yang Anda masukkan sudah benar. Data yang sudah dikirim tidak dapat diubah secara mandiri.</p>
                <div className="flex space-x-4 mt-8">
                  <button type="button" onClick={() => setStep(2)} className="flex-1 bg-gray-100 text-text-dark py-4 rounded-xl font-bold">Kembali</button>
                  <button type="submit" disabled={isSubmitting} className="flex-1 bg-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-100">
                    {isSubmitting ? 'Mengirim...' : 'Kirim Pendaftaran'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>

      <Footer />
    </div>
  );
}
