import { Category, WishlistPriority } from '@prisma/client';
import httpStatus from 'http-status';
import prisma from '../../lib/prisma';
import AppError from '../../utils/AppError';

export interface GetWishlistQuery {
  category?: Category;
  priority?: WishlistPriority;
}

export interface CreateWishlistInput {
  name: string;
  category: Category;
  brand?: string | null;
  model?: string | null;
  estimatedPrice?: number | null;
  currency?: string;
  priority?: WishlistPriority;
  link?: string | null;
  notes?: string | null;
  referenceImage?: string | null;
  tags?: string[];
}

export interface UpdateWishlistInput extends Partial<CreateWishlistInput> {}

const getWishlist = async (query: GetWishlistQuery) => {
  const where: { category?: Category; priority?: WishlistPriority } = {};
  if (query.category) where.category = query.category;
  if (query.priority) where.priority = query.priority;

  const items = await prisma.wishlistItem.findMany({
    where,
    orderBy: [
      // High priority first, then by creation date
      { priority: 'asc' },
      { createdAt: 'desc' },
    ],
  });

  return items;
};

const getWishlistItemById = async (id: string) => {
  const item = await prisma.wishlistItem.findUnique({ where: { id } });
  if (!item) throw new AppError(httpStatus.NOT_FOUND, 'Wishlist item not found');
  return item;
};

const createWishlistItem = async (input: CreateWishlistInput) => {
  return prisma.wishlistItem.create({
    data: {
      name: input.name,
      category: input.category,
      brand: input.brand ?? null,
      model: input.model ?? null,
      estimatedPrice: input.estimatedPrice ?? null,
      currency: input.currency ?? 'BDT',
      priority: input.priority ?? 'MEDIUM',
      link: input.link ?? null,
      notes: input.notes ?? null,
      referenceImage: input.referenceImage ?? null,
      tags: input.tags ?? [],
    },
  });
};

const updateWishlistItem = async (id: string, input: UpdateWishlistInput) => {
  await getWishlistItemById(id); // throws 404 if not found

  return prisma.wishlistItem.update({
    where: { id },
    data: { ...input },
  });
};

const deleteWishlistItem = async (id: string) => {
  await getWishlistItemById(id);
  await prisma.wishlistItem.delete({ where: { id } });
};

/**
 * Convert a wishlist item into a Product and remove it from the wishlist.
 * Returns the newly created Product.
 */
const convertToPurchase = async (
  id: string,
  purchaseData: {
    price: number;
    purchaseDate: Date;
    purchasedFrom?: string | null;
    warrantyExpiry?: Date | null;
    serialNumber?: string | null;
  },
) => {
  const item = await getWishlistItemById(id);

  const [product] = await prisma.$transaction([
    prisma.product.create({
      data: {
        name: item.name,
        category: item.category,
        brand: item.brand,
        model: item.model,
        referenceImage: item.referenceImage,
        tags: item.tags,
        notes: item.notes,
        price: purchaseData.price,
        currency: item.currency,
        purchaseDate: purchaseData.purchaseDate,
        purchasedFrom: purchaseData.purchasedFrom ?? null,
        warrantyExpiry: purchaseData.warrantyExpiry ?? null,
        serialNumber: purchaseData.serialNumber ?? null,
        status: 'ACTIVE',
        specs: {},
        receiptImages: [],
      },
    }),
    prisma.wishlistItem.delete({ where: { id } }),
  ]);

  return product;
};

export default {
  getWishlist,
  getWishlistItemById,
  createWishlistItem,
  updateWishlistItem,
  deleteWishlistItem,
  convertToPurchase,
};
