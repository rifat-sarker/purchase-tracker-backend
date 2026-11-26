import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import storageAdapter from '../../storage';
import wishlistService, { CreateWishlistInput, GetWishlistQuery, UpdateWishlistInput } from './wishlist.service';

const getWishlist = catchAsync(async (req, res) => {
  const items = await wishlistService.getWishlist(req.query as unknown as GetWishlistQuery);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Wishlist retrieved successfully',
    data: items,
  });
});

const getWishlistItemById = catchAsync(async (req, res) => {
  const item = await wishlistService.getWishlistItemById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Wishlist item retrieved successfully',
    data: item,
  });
});

const createWishlistItem = catchAsync(async (req, res) => {
  const files = req.files as { referenceImage?: Express.Multer.File[] } | undefined;

  let referenceImageUrl: string | null | undefined = req.body.referenceImage ?? null;
  if (files?.referenceImage?.[0]) {
    const uploaded = await storageAdapter.upload(files.referenceImage[0], 'wishlist');
    referenceImageUrl = uploaded.url;
  }

  const payload: CreateWishlistInput = {
    ...req.body,
    referenceImage: referenceImageUrl,
  };

  const item = await wishlistService.createWishlistItem(payload);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: 'Wishlist item added successfully',
    data: item,
  });
});

const updateWishlistItem = catchAsync(async (req, res) => {
  const files = req.files as { referenceImage?: Express.Multer.File[] } | undefined;

  const payload: UpdateWishlistInput = { ...req.body };

  if (files?.referenceImage?.[0]) {
    const uploaded = await storageAdapter.upload(files.referenceImage[0], 'wishlist');
    payload.referenceImage = uploaded.url;
  }

  const item = await wishlistService.updateWishlistItem(req.params.id, payload);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Wishlist item updated successfully',
    data: item,
  });
});

const deleteWishlistItem = catchAsync(async (req, res) => {
  await wishlistService.deleteWishlistItem(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Wishlist item removed',
    data: null,
  });
});

const convertToPurchase = catchAsync(async (req, res) => {
  const product = await wishlistService.convertToPurchase(req.params.id, {
    price: Number(req.body.price),
    purchaseDate: new Date(req.body.purchaseDate),
    purchasedFrom: req.body.purchasedFrom ?? null,
    warrantyExpiry: req.body.warrantyExpiry ? new Date(req.body.warrantyExpiry) : null,
    serialNumber: req.body.serialNumber ?? null,
  });

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: 'Wishlist item converted to purchase successfully',
    data: product,
  });
});

export default {
  getWishlist,
  getWishlistItemById,
  createWishlistItem,
  updateWishlistItem,
  deleteWishlistItem,
  convertToPurchase,
};
