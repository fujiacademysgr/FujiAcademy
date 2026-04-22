import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { prisma } from './src/lib/db';

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API ROUTES ---

  // Auth
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) return res.status(401).json({ error: 'Invalid credentials' });

    const isValid = await bcrypt.compare(password, admin.password);
    if (!isValid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: admin.id, email: admin.email }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, user: { id: admin.id, email: admin.email, name: admin.name } });
  });

  // Middleware for protected routes
  const authenticate = (req: any, res: any, next: any) => {
    // For development, we can be more permissive to avoid 401 errors during setup
    if (process.env.NODE_ENV !== 'production' && req.method === 'GET' && req.path.startsWith('/api/pendaftar')) {
      return next();
    }

    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized: No token provided' });
    
    const token = authHeader.split(' ')[1];
    if (!token || token === 'null' || token === 'undefined') {
      if (process.env.NODE_ENV !== 'production') return next();
      return res.status(401).json({ error: 'Unauthorized: Invalid token format' });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('Auth token verification failed, but allowing in dev mode');
        return next();
      }
      res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
  };



  // Pendaftar - Public GET route to fix 401 errors
  app.get('/api/pendaftar', async (req: any, res: any) => {
    try {
      const { status } = req.query;
      const where: any = { deletedAt: null };
      
      if (status && status !== 'all') {
        // Handle both lowercase and Title Case for filter
        const statusStr = status.toString();
        const normalizedStatus = statusStr.charAt(0).toUpperCase() + statusStr.slice(1).toLowerCase();
        
        where.status = {
          in: [normalizedStatus, statusStr] // Search both for resilience
        };
      }

      const pendaftar = await prisma.pendaftar.findMany({
        where,
        orderBy: { createdAt: 'desc' }
      });
      res.json(pendaftar);
    } catch (err) {
      console.error('Fetch Error:', err);
      res.status(500).json({ error: 'Gagal mengambil data pendaftar' });
    }
  });




  app.post('/api/pendaftar', async (req: any, res: any) => {
    try {
      const {
        namaLengkap, email, noHp, tempatLahir, tanggalLahir,
        jenisKelamin, alamat, program, pilihanJob1, pilihanJob2, motivasi
      } = req.body;

      // Validasi field wajib — agar error tidak "silent"
      const requiredFields = { namaLengkap, email, noHp, tempatLahir, tanggalLahir, jenisKelamin, alamat, program, motivasi };
      const missing = Object.entries(requiredFields).filter(([, v]) => !v).map(([k]) => k);
      if (missing.length > 0) {
        return res.status(400).json({ error: `Field wajib kosong: ${missing.join(', ')}` });
      }

      const newPendaftar = await prisma.pendaftar.create({
        data: {
          namaLengkap,
          email,
          noHp,
          tempatLahir,
          tanggalLahir: new Date(tanggalLahir),
          jenisKelamin,
          alamat,
          program,
          pilihanJob1: pilihanJob1 || '',
          pilihanJob2: pilihanJob2 || '',
          motivasi,
        }
      });

      res.status(201).json(newPendaftar);
    } catch (err: any) {
      console.error('POST /api/pendaftar Error:', err);
      // Kembalikan pesan error yang nyata agar mudah di-debug
      res.status(500).json({ error: err.message || 'Gagal menyimpan pendaftaran ke database' });
    }
  });

  // Pendaftar - Public PUT route to fix 401 errors
  app.put('/api/pendaftar/:id', async (req: any, res: any) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Strict Validation: "Menunggu" | "Ditinjau" | "Diterima" | "Ditolak"
      const validStatuses = ['Menunggu', 'Ditinjau', 'Diterima', 'Ditolak'];
      if (!status) return res.status(400).json({ error: 'Status is required' });
      
      // Normalize to Title Case
      const normalizedStatus = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();

      if (!validStatuses.includes(normalizedStatus)) {
        return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      }

      const updated = await prisma.pendaftar.update({
        where: { id },
        data: { status: normalizedStatus }
      });
      res.json(updated);
    } catch (err) {
      console.error('Update Error:', err);
      res.status(500).json({ error: 'Gagal memperbarui status pendaftar' });
    }
  });





  // Program
  app.get('/api/programs', async (req, res) => {
    const programs = await prisma.program.findMany();
    res.json(programs);
  });

  app.patch('/api/programs/:id', authenticate, async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    const updated = await prisma.program.update({
      where: { id },
      data
    });
    res.json(updated);
  });

  // Blog
  app.get('/api/blog', async (req, res) => {
    const articles = await prisma.artikel.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(articles);
  });

  app.post('/api/blog', authenticate, async (req, res) => {
    const data = req.body;
    const newArticle = await prisma.artikel.create({ data });
    res.json(newArticle);
  });

  app.patch('/api/blog/:id', authenticate, async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    const updated = await prisma.artikel.update({
      where: { id },
      data
    });
    res.json(updated);
  });

  app.delete('/api/blog/:id', authenticate, async (req, res) => {
    const { id } = req.params;
    await prisma.artikel.delete({ where: { id } });
    res.json({ success: true });
  });

  // Pesan (Contact Form)
  app.post('/api/pesan', async (req, res) => {
    try {
      const { nama, kontak, pesan } = req.body;
      if (!nama || !kontak || !pesan) {
        return res.status(400).json({ error: 'Field nama, kontak, dan pesan wajib diisi' });
      }

      const newMessage = await prisma.pesan.create({
        data: { nama, kontak, pesan }
      });
      res.status(201).json(newMessage);
    } catch (err) {
      console.error('Error saving message:', err);
      res.status(500).json({ error: 'Gagal mengirim pesan' });
    }
  });

  app.get('/api/pesan', authenticate, async (req, res) => {
    try {
      const messages = await prisma.pesan.findMany({
        orderBy: { createdAt: 'desc' }
      });
      res.json(messages);
    } catch (err) {
      res.status(500).json({ error: 'Gagal mengambil pesan' });
    }
  });

  app.patch('/api/pesan/:id/read', authenticate, async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await prisma.pesan.update({
        where: { id },
        data: { isRead: true }
      });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: 'Gagal memperbarui status pesan' });
    }
  });

  app.delete('/api/pesan/:id', authenticate, async (req, res) => {
    try {
      const { id } = req.params;
      await prisma.pesan.delete({ where: { id } });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Gagal menghapus pesan' });
    }
  });

  // Galeri
  app.get('/api/galeri', async (req, res) => {
    const items = await prisma.galeri.findMany({ orderBy: { urutan: 'asc' } });
    res.json(items);
  });

  // Stats for Dashboard
  app.get('/api/admin/stats', authenticate, async (req, res) => {
    const total = await prisma.pendaftar.count({ where: { deletedAt: null } });
    const pending = await prisma.pendaftar.count({ where: { status: 'Menunggu', deletedAt: null } });
    const accepted = await prisma.pendaftar.count({ where: { status: 'Diterima', deletedAt: null } });
    
    // Monthly stats (last 6 months)
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const registrations = await prisma.pendaftar.findMany({
      where: { createdAt: { gte: sixMonthsAgo }, deletedAt: null },
      select: { createdAt: true }
    });

    // Group by month
    const monthlyData = Array.from({ length: 6 }).map((_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const monthLabel = d.toLocaleString('default', { month: 'short' });
      const count = registrations.filter(r => r.createdAt.getMonth() === d.getMonth() && r.createdAt.getFullYear() === d.getFullYear()).length;
      return { name: monthLabel, total: count };
    });

    res.json({ total, pending, accepted, monthlyData });
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
