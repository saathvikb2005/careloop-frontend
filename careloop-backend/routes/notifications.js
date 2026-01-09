const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

/**
 * @route GET /api/notifications
 * @desc Get notifications (placeholder)
 * @access Private
 */
router.get('/', asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      notifications: []
    }
  });
}));

module.exports = router;