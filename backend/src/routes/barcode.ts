import { Router } from 'express';

const router = Router();

router.get('/:code', async (req: any, res: any) => {
  try {
    const { code } = req.params;
    res.json({ 
      message: 'Barcode lookup not yet implemented', 
      barcode: code,
      product: null 
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Barcode lookup failed' });
  }
});

export default router;