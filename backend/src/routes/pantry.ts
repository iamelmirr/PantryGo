import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authenticateToken } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

const pantryItemSchema = z.object({
  name: z.string().min(1),
  quantity: z.number().positive().default(1),
  unit: z.string().default('pcs'),
  barcode: z.string().optional(),
  expiryDate: z.string().datetime().optional(),
  category: z.string().optional(),
  location: z.enum(['FRIDGE', 'FREEZER', 'PANTRY']).default('PANTRY'),
  notes: z.string().optional(),
});

router.get('/', async (req: any, res: any) => {
  try {
    const items = await prisma.pantryItem.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ items, count: items.length });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch pantry items' });
  }
});

router.post('/', async (req: any, res: any) => {
  try {
    const data = pantryItemSchema.parse(req.body);
    const item = await prisma.pantryItem.create({
      data: {
        ...data,
        userId: req.userId,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
      },
    });
    res.status(201).json({ item });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to add item' });
  }
});

router.put('/:id', async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const data = pantryItemSchema.partial().parse(req.body);
    
    const existingItem = await prisma.pantryItem.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existingItem) {
      return res.status(404).json({ error: 'Item not found' });
    }

    const updatedItem = await prisma.pantryItem.update({
      where: { id },
      data: {
        ...data,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
      },
    });

    res.json({ item: updatedItem });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to update item' });
  }
});

router.delete('/:id', async (req: any, res: any) => {
  try {
    const { id } = req.params;
    
    const existingItem = await prisma.pantryItem.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existingItem) {
      return res.status(404).json({ error: 'Item not found' });
    }

    await prisma.pantryItem.delete({ where: { id } });
    res.json({ message: 'Item deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

export default router;