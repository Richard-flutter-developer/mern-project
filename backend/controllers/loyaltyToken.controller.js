const LoyaltyToken = require('../models/LoyaltyToken');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// Get all loyalty tokens
const getLoyaltyTokens = async (req, res, next) => {
  try {
    const { brand, status } = req.query;
    const filter = {};
    if (brand) filter.brand = brand;
    if (status) filter.status = status;

    const tokens = await LoyaltyToken.find(filter)
      .populate('projectId', 'projectNumber title')
      .sort({ createdAt: -1 });

    const totalPointsINR = tokens.reduce((sum, t) => sum + (t.pointValueINR || 0), 0);
    const redeemedPointsINR = tokens
      .filter((t) => t.status === 'Redeemed & Credited')
      .reduce((sum, t) => sum + (t.pointValueINR || 0), 0);
    const pendingPointsINR = totalPointsINR - redeemedPointsINR;

    return successResponse(res, {
      tokens,
      summary: {
        totalTokens: tokens.length,
        totalPointsINR,
        redeemedPointsINR,
        pendingPointsINR,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Add / Log a newly scanned loyalty token
const logLoyaltyToken = async (req, res, next) => {
  try {
    const { tokenCode, brand, productName, packSize, pointValueINR, projectId, notes } = req.body;

    if (!tokenCode) {
      return errorResponse(res, 'Token barcode/coupon code is required', null, 400);
    }

    const existing = await LoyaltyToken.findOne({ tokenCode: tokenCode.trim().toUpperCase() });
    if (existing) {
      return errorResponse(res, `Token ${tokenCode} is already scanned and registered`, null, 409);
    }

    const token = await LoyaltyToken.create({
      tokenCode: tokenCode.trim().toUpperCase(),
      brand: brand || 'Asian Paints (Masterstrokes)',
      productName: productName || 'Royale Luxury Emulsion 20L',
      packSize: packSize || '20 Liters',
      pointValueINR: Number(pointValueINR) || 150,
      projectId: projectId || null,
      scannedBy: req.user?.name || 'Site Supervisor',
      notes,
    });

    await logAudit({
      action: 'LOG_LOYALTY_TOKEN',
      entityType: 'LoyaltyToken',
      entityId: token._id,
      details: { tokenCode: token.tokenCode, pointValueINR: token.pointValueINR },
      user: req.user,
      req,
    });

    return successResponse(res, token, 'Loyalty token logged successfully into business bank', 201);
  } catch (err) {
    next(err);
  }
};

// Update token status (e.g. mark redeemed with bank reference)
const updateTokenStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, bankTxnRef, notes } = req.body;

    const token = await LoyaltyToken.findById(id);
    if (!token) {
      return errorResponse(res, 'Token not found', null, 404);
    }

    if (status) token.status = status;
    if (bankTxnRef) token.bankTxnRef = bankTxnRef;
    if (notes) token.notes = notes;

    await token.save();

    return successResponse(res, token, 'Token status updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete a token entry
const deleteLoyaltyToken = async (req, res, next) => {
  try {
    const { id } = req.params;
    const token = await LoyaltyToken.findByIdAndDelete(id);
    if (!token) {
      return errorResponse(res, 'Token not found', null, 404);
    }
    return successResponse(res, null, 'Token record deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getLoyaltyTokens,
  logLoyaltyToken,
  updateTokenStatus,
  deleteLoyaltyToken,
};

