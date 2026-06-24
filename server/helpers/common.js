exports.parseQuery = query => {
  const parsedQuery = { ...query };
  const pagination = {
    limit: Math.min(parseInt(query.limit, 10) || 10, 100),
    page: Math.max(parseInt(query.page, 10) - 1 || 0, 0)
  };

  if (query.email) {
    parsedQuery.email = query.email;
  }

  if (query.userType) {
    parsedQuery.userType = query.userType;
  }

  delete parsedQuery.limit;
  delete parsedQuery.page;

  return { parsedQuery, pagination };
};
