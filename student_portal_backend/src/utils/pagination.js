const getPaginationParams = (query) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = parseInt(query.limit, 10) || 10;
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

const formatPaginatedResult = (data, totalItems, page, limit) => {
  const totalPages = Math.ceil(totalItems / limit);
  return {
    items: data,
    pagination: {
      totalItems,
      totalPages,
      currentPage: page,
      limit
    }
  };
};

module.exports = {
  getPaginationParams,
  formatPaginatedResult
};
