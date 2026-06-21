const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const validateMiddleware = require('../../middlewares/validate.middleware');
const {
  registerValidator,
  loginValidator,
  changePasswordValidator
} = require('../../validators/auth.validator');
const asyncHandler = require('../../utils/asyncHandler');

router.post('/register', registerValidator, validateMiddleware, asyncHandler(authController.register));
router.post('/login', loginValidator, validateMiddleware, asyncHandler(authController.login));
router.get('/me', authMiddleware, asyncHandler(authController.getMe));
router.put('/change-password', authMiddleware, changePasswordValidator, validateMiddleware, asyncHandler(authController.changePassword));
router.post('/logout', authMiddleware, asyncHandler(authController.logout));

module.exports = router;
