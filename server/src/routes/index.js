import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import groceryRoutes from './groceryRoutes.js';
import sentRoutes from './sentRoutes.js';
import storedRoutes from './storedRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/groceries', groceryRoutes);
router.use('/sent', sentRoutes);
router.use('/stored', storedRoutes);

export default router;
