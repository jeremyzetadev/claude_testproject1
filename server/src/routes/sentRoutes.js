import { Router } from 'express';
import { listSent } from '../controllers/sentController.js';

const router = Router();

router.get('/', listSent); // every batch sent with "Send to server", newest first

export default router;
