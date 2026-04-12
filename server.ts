import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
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
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  // Pendaftar
  app.get('/api/pendaftar', authenticate, async (req, res) => {
    const pendaftar = await prisma.pendaftar.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' }
    });
    res.json(pendaftar);
  });

  app.post('/api/pendaftar', async (req, res) => {
    try {
      const data = req.body;
      const newPendaftar = await prisma.pendaftar.create({
        data: {
          ...data,
          tanggalLahir: new Date(data.tanggalLahir)
        }
      });
      res.json(newPendaftar);
    } catch (err) {
      res.status(400).json({ error: 'Failed to create registration' });
    }
  });

  app.patch('/api/pendaftar/:id/status', authenticate, async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const updated = await prisma.pendaftar.update({
      where: { id },
      data: { status }
    });
    res.json(updated);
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

  // Galeri
  app.get('/api/galeri', async (req, res) => {
    const items = await prisma.galeri.findMany({ orderBy: { urutan: 'asc' } });
    res.json(items);
  });

  // Stats for Dashboard
  app.get('/api/admin/stats', authenticate, async (req, res) => {
    const total = await prisma.pendaftar.count({ where: { deletedAt: null } });
    const pending = await prisma.pendaftar.count({ where: { status: 'pending', deletedAt: null } });
    const accepted = await prisma.pendaftar.count({ where: { status: 'accepted', deletedAt: null } });
    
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
