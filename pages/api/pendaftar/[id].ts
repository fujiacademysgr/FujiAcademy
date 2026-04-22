import { Request, Response } from 'express';
import { prisma } from '../../../src/lib/db';

export default async function handler(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validasi status
    const validStatuses = ['Pending', 'Reviewing', 'Accepted', 'Rejected'];
    const normalizedStatus = status?.charAt(0).toUpperCase() + status?.slice(1).toLowerCase();
    
    // Support both lowercase and title case for flexibility, but validate against requested set
    if (!validStatuses.includes(normalizedStatus)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const updated = await prisma.pendaftar.update({
      where: { id },
      data: { status: normalizedStatus }
    });

    res.json(updated);
  } catch (error) {
    console.error('Error in PUT /api/pendaftar/[id]:', error);
    res.status(500).json({ error: 'Gagal mengupdate status pendaftar' });
  }
}
