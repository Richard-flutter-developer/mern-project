const express = require('express');
const router = express.Router();
const {
  getLoyaltyTokens,
  logLoyaltyToken,
  updateTokenStatus,
  deleteLoyaltyToken,
} = require('../controllers/loyaltyToken.controller');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getLoyaltyTokens)
  .post(logLoyaltyToken);

router.route('/:id')
  .patch(updateTokenStatus)
  .delete(deleteLoyaltyToken);

module.exports = router;
