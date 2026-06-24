process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-minimum-16-chars';
process.env.JWT_EXPIRATION = '1h';
process.env.MONGO_HOST = '127.0.0.1';
process.env.MONGO_PORT = '27017';
process.env.MONGO_DB = 'test';
process.env.CORS_ORIGINS = 'http://localhost:3000';
process.env.LOG_LEVEL = 'silent';
