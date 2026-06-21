const express = require('express');
const router = express.Router();
const noticesController = require('./notices.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const validateMiddleware = require('../../middlewares/validate.middleware');
const { createNoticeValidator } = require('../../validators/notice.validator');
const asyncHandler = require('../../utils/asyncHandler');

// All routes require auth
router.use(authMiddleware);

router.post('/', roleMiddleware('ADMIN'), createNoticeValidator, validateMiddleware, asyncHandler(noticesController.create));
router.get('/', roleMiddleware('ADMIN', 'FACULTY', 'STUDENT'), asyncHandler(noticesController.list));

module.exports = router;
