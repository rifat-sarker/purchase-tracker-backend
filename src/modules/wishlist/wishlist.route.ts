import { Router } from 'express';
import requireAuth from '../../middlewares/requireAuth';
import { productImageUpload } from '../../middlewares/upload';
import validateRequest from '../../middlewares/validateRequest';
import wishlistController from './wishlist.controller';
import wishlistValidation from './wishlist.validation';

const router = Router();

// All wishlist routes are owner-only
router.use(requireAuth);

router.get(
  '/',
  validateRequest(wishlistValidation.getWishlistQuerySchema),
  wishlistController.getWishlist,
);

router.get('/:id', wishlistController.getWishlistItemById);

router.post(
  '/',
  productImageUpload,
  validateRequest(wishlistValidation.createWishlistSchema),
  wishlistController.createWishlistItem,
);

router.patch(
  '/:id',
  productImageUpload,
  validateRequest(wishlistValidation.updateWishlistSchema),
  wishlistController.updateWishlistItem,
);

router.delete('/:id', wishlistController.deleteWishlistItem);

// Special: convert a wishlist item → product (atomic)
router.post('/:id/purchase', wishlistController.convertToPurchase);

export default router;
