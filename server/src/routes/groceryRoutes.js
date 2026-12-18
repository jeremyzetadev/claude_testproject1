import { Router } from 'express';
import {
  listGroceries,
  createGrocery,
  updateGrocery,
  deleteGrocery,
  clearGroceries,
} from '../controllers/groceryController.js';

const router = Router();

router.get('/', listGroceries);
router.post('/', createGrocery);
router.delete('/', clearGroceries); // ?purchased=true
router.patch('/:id', updateGrocery);
router.delete('/:id', deleteGrocery);

export default router;
