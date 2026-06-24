const express = require('express');
const authenticate = require('./middleware/authentication.middleware');
const { API_VERSION } = require('./config/constants');

const router = express.Router();

const authRoutes = require('./server/user/auth.routes');
const userRoutes = require('./server/user/user.routes');

router.use(`/${API_VERSION}`, authRoutes);
router.use(`/${API_VERSION}`, authenticate, userRoutes);

module.exports = router;
