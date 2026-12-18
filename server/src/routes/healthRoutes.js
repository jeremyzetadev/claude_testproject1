import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';

const router = Router();

router.get('/', getHealth); // server status: uptime, versions and list sizes

export default router;
