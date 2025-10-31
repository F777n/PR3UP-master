import express from 'express';
import { userController } from '../controllers/userController.js';

const router = express.Router();

router.get('/profile/:user_id', userController.getProfile);
router.put('/profile/:user_id', userController.updateProfile);
router.post('/:user_id/change-password', userController.changePassword);
router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.put('/:id/role', userController.updateUserRole);

export default router;