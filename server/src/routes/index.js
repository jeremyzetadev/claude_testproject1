import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import groceryRoutes from './groceryRoutes.js';
import sentRoutes from './sentRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/groceries', groceryRoutes);
router.use('/sent', sentRoutes);

export default router;
