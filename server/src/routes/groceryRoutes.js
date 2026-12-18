import { Router } from 'express';
import {
  listGroceries,
  createGrocery,
  updateGrocery,
  updateManyGroceries,
  deleteGrocery,
  clearGroceries,
} from '../controllers/groceryController.js';

const router = Router();

router.get('/', listGroceries);
router.post('/', createGrocery);
router.patch('/', updateManyGroceries); // body: { updates: [{ id, ...changes }] }
router.delete('/', clearGroceries); // ?purchased=true
router.patch('/:id', updateGrocery);
router.delete('/:id', deleteGrocery);

export default router;
