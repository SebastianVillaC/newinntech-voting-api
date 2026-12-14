import { z } from '../config/zod';

export const paginationShape = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
};

type Pagination = { page: number; limit: number };

export const toPrismaPagination = ({ page, limit }: Pagination) => ({
  skip: (page - 1) * limit,
  take: limit,
});

export const buildMeta = ({ page, limit }: Pagination, total: number) => ({
  page,
  limit,
  total,
  total_pages: Math.ceil(total / limit),
});
