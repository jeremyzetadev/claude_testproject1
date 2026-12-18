import { Router } from 'express';
import { listSent, sendItems } from '../controllers/sentController.js';

const router = Router();

router.get('/', listSent); // every batch sent, newest first
router.post('/', sendItems); // body: { items: [{ id, quantity }] }

export default router;
