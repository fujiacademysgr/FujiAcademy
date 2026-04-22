import { Request, Response } from 'express';
import { prisma } from '../../../lib/db';

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const updated = await prisma.pendaftar.update({
      where: { id },
      data: { status },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error in PUT /api/pendaftar/[id]:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
}
