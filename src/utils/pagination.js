const { z } = require('../config/zod');

const paginationShape = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
};

const toPrismaPagination = ({ page, limit }) => ({ skip: (page - 1) * limit, take: limit });

const buildMeta = ({ page, limit }, total) => ({
  page,
  limit,
  total,
  total_pages: Math.ceil(total / limit),
});

module.exports = { paginationShape, toPrismaPagination, buildMeta };
