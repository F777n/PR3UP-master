import express from 'express';
import { cartController } from '../controllers/cartController.js';

const router = express.Router();

router.get('/:user_id', cartController.getCart);
router.post('/:user_id/add', cartController.addToCart);
router.put('/:user_id/item/:product_id', cartController.updateCartItem);
router.delete('/:user_id/item/:product_id', cartController.removeFromCart);
router.delete('/:user_id/clear', cartController.clearCart);

export default router;