import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import groceryRoutes from './groceryRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/groceries', groceryRoutes);

export default router;
