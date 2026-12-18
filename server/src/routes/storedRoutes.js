import { Router } from 'express';
import { listStored, retrieveItems } from '../controllers/storedController.js';

const router = Router();

router.get('/', listStored); // what the server holds now: [{ id, name, quantity }]
router.post('/retrieve', retrieveItems); // body: { items: [{ id, quantity }] }

export default router;
