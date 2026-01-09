const express = require('express');
const MedicalHistory = require('../models/MedicalHistory');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

/**
 * @route GET /api/medical/history
 * @desc Get medical history
 * @access Private
 */
router.get('/history', asyncHandler(async (req, res) => {
  const { record_type, limit = 20, offset = 0 } = req.query;

  let query = { user_id: req.user.user_id };
  if (record_type) query.record_type = record_type;

  const records = await MedicalHistory.find(query)
    .sort({ date_recorded: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(offset));

  res.json({
    success: true,
    data: { medical_history: records }
  });
}));

module.exports = router;