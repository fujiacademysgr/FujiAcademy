import { Request, Response } from 'express';
import { prisma } from '../../../src/lib/db';

export default async function handler(req: Request, res: Response) {
  try {
    const { status } = req.query;
    
    const where: any = { deletedAt: null };
    
    if (status && status !== 'all') {
      where.status = status;
    }

    const pendaftar = await prisma.pendaftar.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    res.json(pendaftar);
  } catch (error) {
    console.error('Error in GET /api/pendaftar:', error);
    res.status(500).json({ error: 'Terjadi kesalahan pada server' });
  }
}
