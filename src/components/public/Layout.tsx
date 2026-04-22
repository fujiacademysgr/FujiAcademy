import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Phone, MapPin, Instagram, Facebook } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);

  const navLinks = [
    { name: 'Beranda', href: '/' },
    { name: 'Program', href: '/program' },
    { name: 'Pendaftaran', href: '/pendaftaran' },
    { name: 'Galeri', href: '/galeri' },
    { name: 'Blog', href: '/blog' },
    { name: 'Kontak', href: '/kontak' },
  ];

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <img src="/fujilogo.png" alt="Logo LPK Fuji Academy" className="h-10 w-auto object-contain" />
              <div className="flex flex-col">
                <span className="text-text-dark font-bold text-lg leading-tight">LPK FUJI ACADEMY</span>
                <span className="text-blue-600 text-sm">Cabang Singaraja</span>
              </div>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className="text-text-muted hover:text-primary font-medium transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/pendaftaran"
              className="bg-primary text-white px-6 py-2.5 rounded-full font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
            >
              Daftar Sekarang
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-text-dark p-2"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-4 text-base font-medium text-text-dark hover:bg-secondary-bg hover:text-primary rounded-lg"
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-4">
                <Link
                  to="/pendaftaran"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center bg-primary text-white px-6 py-3 rounded-xl font-bold"
                >
                  Daftar Sekarang
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => {
  return (
    <footer className="bg-text-dark text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-2 mb-6">
              <img src="/fujilogo.png" alt="Logo LPK Fuji Academy" className="h-10 w-auto object-contain" />
              <span className="font-bold text-xl">Fuji Academy Singaraja</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Lembaga Pelatihan Kerja spesialis bahasa Jepang dan penempatan kerja resmi ke Jepang. Membantu mewujudkan impian karir Anda di Negeri Sakura.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Navigasi</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li><Link to="/program" className="hover:text-white transition-colors">Program Pelatihan</Link></li>
              <li><Link to="/pendaftaran" className="hover:text-white transition-colors">Alur Pendaftaran</Link></li>
              <li><Link to="/galeri" className="hover:text-white transition-colors">Galeri Kegiatan</Link></li>
              <li><Link to="/blog" className="hover:text-white transition-colors">Berita & Artikel</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Kontak Kami</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li className="flex items-start space-x-3">
                <MapPin size={18} className="text-primary shrink-0" />
                <span>Jl. Udayana No.02, Banjar Jawa, Kec. Buleleng, Kab. Buleleng, Bali 81113</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={18} className="text-primary shrink-0" />
                <span>0811-3811-3443</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Ikuti Kami</h4>
            <div className="flex space-x-4">
              <a href="https://www.instagram.com/lpkfujiacademy/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors">
                <Instagram size={20} />
              </a>
              <a href="https://www.facebook.com/LPKFujiAcademyBali/?locale=id_ID" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors">
                <Facebook size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-gray-500 text-xs">
          <p>© 2024 LPK Fuji Academy Bali — Cabang Singaraja. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/admin/login" className="hover:text-gray-300">Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export { Navbar, Footer };
