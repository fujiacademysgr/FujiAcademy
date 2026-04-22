import { Request, Response } from 'express';
import { prisma } from '../../../lib/db';

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { status } = req.query;

    const where: any = {
      deletedAt: null,
    };

    if (status && status !== 'all') {
      where.status = {
        equals: status as string,
        mode: 'insensitive' // Optional: handle case sensitivity if needed
      };
    }

    const pendaftar = await prisma.pendaftar.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(pendaftar);
  } catch (error) {
    console.error('Error in GET /api/pendaftar:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
