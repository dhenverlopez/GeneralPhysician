module.exports.security = {
  cors: {
    allRoutes: true,
    allowOrigins: '*',
    allowCredentials: false,
    allowRequestMethods: 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    allowRequestHeaders: 'content-type, authorization',
  },
};
