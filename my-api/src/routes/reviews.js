import express from 'express';
import { reviewController } from '../controllers/reviewController.js';

const router = express.Router();

router.get('/product/:product_id', reviewController.getProductReviews);
router.get('/product/:product_id/rating', reviewController.getProductRating);
router.post('/', reviewController.createReview);
router.put('/:review_id', reviewController.updateReview);
router.delete('/:review_id', reviewController.deleteReview);

export default router;