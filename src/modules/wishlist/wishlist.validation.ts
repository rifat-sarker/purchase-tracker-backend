import { z } from 'zod';
import { CATEGORY_VALUES } from '../product/product.constant';

const PRIORITY_VALUES = ['HIGH', 'MEDIUM', 'LOW'] as const;

const tagsPreprocess = (val: unknown) => {
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // not JSON — treat as comma-separated
    }
    return val
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return val;
};

const baseWishlistFields = {
  name: z.string().min(1, 'Name is required'),
  category: z.enum(CATEGORY_VALUES, { errorMap: () => ({ message: 'Invalid category' }) }),
  brand: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  estimatedPrice: z.coerce.number().positive().optional().nullable(),
  currency: z.string().default('BDT'),
  priority: z.enum(PRIORITY_VALUES).default('MEDIUM'),
  link: z.string().url('Must be a valid URL').optional().nullable(),
  notes: z.string().optional().nullable(),
  referenceImage: z.string().optional().nullable(),
  tags: z.preprocess(tagsPreprocess, z.array(z.string()).default([])),
};

const createWishlistSchema = z.object({
  body: z.object(baseWishlistFields).strict(),
});

const updateWishlistSchema = z.object({
  body: z
    .object({
      name: baseWishlistFields.name.optional(),
      category: baseWishlistFields.category.optional(),
      brand: baseWishlistFields.brand,
      model: baseWishlistFields.model,
      estimatedPrice: baseWishlistFields.estimatedPrice,
      currency: baseWishlistFields.currency.optional(),
      priority: baseWishlistFields.priority.optional(),
      link: z.string().url('Must be a valid URL').optional().nullable(),
      notes: baseWishlistFields.notes,
      referenceImage: baseWishlistFields.referenceImage,
      tags: baseWishlistFields.tags.optional(),
    })
    .strict(),
});

const getWishlistQuerySchema = z.object({
  query: z.object({
    category: z.enum(CATEGORY_VALUES).optional(),
    priority: z.enum(PRIORITY_VALUES).optional(),
  }),
});

export default { createWishlistSchema, updateWishlistSchema, getWishlistQuerySchema };
