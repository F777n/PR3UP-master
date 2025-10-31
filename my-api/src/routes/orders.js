import express from 'express';
import { orderController } from '../controllers/orderController.js';

const router = express.Router();

router.post('/', orderController.createOrder);
router.get('/user/:user_id', orderController.getUserOrders);
router.get('/all', orderController.getAllOrders);
router.put('/:order_id/status', orderController.updateOrderStatus);

export default router;