/**
 * Reusable pagination helpers.
 * Call paginate(req.query) to get { page, limit, offset } for Sequelize queries,
 * then formatPagination(count, page, limit) for the response envelope.
 */
const paginate = ({ page = 1, limit = 10 }) => {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (p - 1) * l;
  return { page: p, limit: l, offset };
};

const formatPagination = (count, page, limit) => ({
  page,
  limit,
  total: count,
  totalPages: Math.ceil(count / limit),
});

module.exports = { paginate, formatPagination };
