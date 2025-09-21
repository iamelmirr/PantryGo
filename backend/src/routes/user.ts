import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

router.get('/preferences', async (req: any, res: any) => {
  try {
    res.json({ user: { preferences: {} } });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch user preferences' });
  }
});

router.put('/preferences', async (req: any, res: any) => {
  try {
    res.json({ message: 'Preferences updated', preferences: {} });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

export default router;