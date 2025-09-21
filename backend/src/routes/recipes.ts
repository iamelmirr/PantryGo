import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

router.get('/', async (req: any, res: any) => {
  try {
    res.json({ recipes: [], message: 'Recipe system coming soon!' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch recipes' });
  }
});

router.post('/generate', async (req: any, res: any) => {
  try {
    res.json({ message: 'Recipe generation not yet implemented', recipe: null });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to generate recipe' });
  }
});

export default router;