/**
 * routes/index.js
 * ─────────────────────────────────────────────────────────────
 * All API routes for Jal Sankalp
 *
 *  GET  /api/health              → server health check
 *  GET  /api/location/:pincode   → rainfall + location info
 *  POST /api/calculate           → run harvest calculation
 *  POST /api/assessments         → save a completed assessment
 *  GET  /api/assessments         → list assessments (admin/stats)
 *  GET  /api/assessments/:id     → fetch single assessment
 *  POST /api/feedback            → submit user feedback
 *  GET  /api/stats               → aggregate statistics
 * ─────────────────────────────────────────────────────────────
 */

const express  = require('express');
const { body, param, validationResult } = require('express-validator');
const router   = express.Router();

const { Assessment, Feedback } = require('../models');
const { calculateHarvestPotential, AQUIFER_DATA } = require('../utils/calculationEngine');
const { getRainfallByPincode }                     = require('../utils/rainfallData');

// ── Helper: send validation errors ───────────────────────────
function handleValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  return null;
}

// ─────────────────────────────────────────────────────────────
//  GET /api/health
// ─────────────────────────────────────────────────────────────
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status:  'OK',
    service: 'Jal Sankalp API',
    version: '1.0.0',
    time:    new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────────────────────
//  GET /api/location/:pincode
//  Returns rainfall data + aquifer info for a pincode
// ─────────────────────────────────────────────────────────────
router.get(
  '/location/:pincode',
  param('pincode').isPostalCode('IN').withMessage('Invalid Indian pincode'),
  async (req, res) => {
    if (handleValidationErrors(req, res)) return;

    const { pincode } = req.params;
    const rainfall = getRainfallByPincode(pincode);

    if (!rainfall) {
      return res.status(404).json({
        success: false,
        message: `No data found for pincode ${pincode}. Please try a nearby pincode.`,
      });
    }

    const aquifer = AQUIFER_DATA[pincode] || null;

    res.json({
      success: true,
      data: {
        pincode,
        district:        rainfall.district,
        state:           rainfall.state,
        annualRainfall:  rainfall.annual,
        monsoonRainfall: rainfall.monsoon,
        note:            rainfall.note || null,
        aquifer,
      },
    });
  }
);

// ─────────────────────────────────────────────────────────────
//  POST /api/calculate
//  Runs the calculation engine without saving to DB.
//  Useful for live preview before final submission.
// ─────────────────────────────────────────────────────────────
router.post(
  '/calculate',
  [
    body('roofArea').isFloat({ min: 1 }).withMessage('Roof area must be > 0'),
    body('roofType').isIn(['concrete','metal','clay','tiles']).withMessage('Invalid roof type'),
    body('pincode').isPostalCode('IN').withMessage('Invalid pincode'),
  ],
  async (req, res) => {
    if (handleValidationErrors(req, res)) return;

    const { roofArea, roofType, pincode, familyMembers, waterSource, waterBill } = req.body;

    const locationData = getRainfallByPincode(pincode);
    if (!locationData) {
      return res.status(404).json({
        success: false,
        message: `No rainfall data for pincode ${pincode}`,
      });
    }

    const results = calculateHarvestPotential({
      roofArea:        parseFloat(roofArea),
      roofType,
      annualRainfall:  locationData.annual,
      monsoonRainfall: locationData.monsoon,
      familyMembers:   parseInt(familyMembers) || 4,
      waterSource:     waterSource || 'municipal',
      waterBill:       parseFloat(waterBill) || 1000,
      pincode,
    });

    res.json({
      success: true,
      location: {
        district:        locationData.district,
        state:           locationData.state,
        annualRainfall:  locationData.annual,
        monsoonRainfall: locationData.monsoon,
      },
      results,
    });
  }
);

// ─────────────────────────────────────────────────────────────
//  POST /api/assessments
//  Save a completed assessment to MongoDB
// ─────────────────────────────────────────────────────────────
router.post(
  '/assessments',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('pincode').isPostalCode('IN').withMessage('Invalid pincode'),
    body('roofArea').isFloat({ min: 1 }).withMessage('Roof area must be > 0'),
    body('roofType').isIn(['concrete','metal','clay','tiles']).withMessage('Invalid roof type'),
  ],
  async (req, res) => {
    if (handleValidationErrors(req, res)) return;

    try {
      const {
        name, language, pincode,
        roofArea, roofType, areaMethod,
        familyMembers, waterSource, waterBill,
      } = req.body;

      // 1. Fetch location data
      const locationData = getRainfallByPincode(pincode);
      if (!locationData) {
        return res.status(404).json({
          success: false,
          message: `No rainfall data found for pincode ${pincode}`,
        });
      }

      // 2. Run calculation
      const results = calculateHarvestPotential({
        roofArea:        parseFloat(roofArea),
        roofType,
        annualRainfall:  locationData.annual,
        monsoonRainfall: locationData.monsoon,
        familyMembers:   parseInt(familyMembers) || 4,
        waterSource:     waterSource || 'municipal',
        waterBill:       parseFloat(waterBill) || 1000,
        pincode,
      });

      // 3. Build and save document
      const assessment = new Assessment({
        name:     name.trim(),
        language: language || 'english',
        location: {
          pincode,
          district:         locationData.district,
          state:            locationData.state,
          area:             `${locationData.district}, ${locationData.state}`,
          annualRainfall:   locationData.annual,
          monsoonRainfall:  locationData.monsoon,
          groundwaterLevel: results.groundwaterStr,
        },
        roof: {
          type:       roofType,
          area:       parseFloat(roofArea),
          efficiency: results.efficiency,
          areaMethod: areaMethod || 'manual',
        },
        familyMembers: parseInt(familyMembers) || 4,
        waterSource:   waterSource || 'municipal',
        waterBill:     parseFloat(waterBill) || 1000,
        results: {
          annualHarvest:    results.annualHarvest,
          monsoonHarvest:   results.monsoonHarvest,
          monthlyPattern:   results.monthlyPattern,
          setupCost:        results.setupCost,
          annualSavings:    results.annualSavings,
          paybackYears:     results.paybackYears,
          structureType:    results.structureType,
          capacity:         results.capacity,
          feasibilityScore: results.feasibilityScore,
          scarcityLevel:    results.scarcityLevel,
          rainfallPoints:   results.rainfallPoints,
          areaPoints:       results.areaPoints,
          sourcePoints:     results.sourcePoints,
          gwPoints:         results.gwPoints,
        },
        aquifer: results.aquifer
          ? {
              aquiferType:         results.aquifer.aquiferType,
              depth:               results.aquifer.depth,
              quality:             results.aquifer.quality,
              soilType:            results.aquifer.soilType,
              permeability:        results.aquifer.permeability,
              recommendedStructure: results.aquifer.recommendedStructures?.[0] || '',
            }
          : undefined,
      });

      await assessment.save();

      res.status(201).json({
        success: true,
        message: 'Assessment saved successfully',
        data: {
          id:      assessment._id,
          results: assessment.results,
          location: assessment.location,
          aquifer:  assessment.aquifer,
        },
      });
    } catch (err) {
      console.error('Save assessment error:', err);
      res.status(500).json({ success: false, message: 'Failed to save assessment' });
    }
  }
);

// ─────────────────────────────────────────────────────────────
//  GET /api/assessments
//  List assessments with pagination & optional state filter
// ─────────────────────────────────────────────────────────────
router.get('/assessments', async (req, res) => {
  try {
    const page     = parseInt(req.query.page)  || 1;
    const limit    = Math.min(parseInt(req.query.limit) || 20, 100);
    const stateFilter = req.query.state;

    const filter = {};
    if (stateFilter) filter['location.state'] = new RegExp(stateFilter, 'i');

    const [docs, total] = await Promise.all([
      Assessment.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('name location.district location.state location.annualRainfall roof.area results.feasibilityScore results.annualHarvest createdAt'),
      Assessment.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: docs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('List assessments error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch assessments' });
  }
});

// ─────────────────────────────────────────────────────────────
//  GET /api/assessments/:id
//  Fetch a single assessment by ID
// ─────────────────────────────────────────────────────────────
router.get(
  '/assessments/:id',
  param('id').isMongoId().withMessage('Invalid assessment ID'),
  async (req, res) => {
    if (handleValidationErrors(req, res)) return;
    try {
      const doc = await Assessment.findById(req.params.id);
      if (!doc) return res.status(404).json({ success:false, message:'Assessment not found' });
      res.json({ success: true, data: doc });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Error fetching assessment' });
    }
  }
);

// ─────────────────────────────────────────────────────────────
//  POST /api/feedback
//  Submit feedback for an assessment
// ─────────────────────────────────────────────────────────────
router.post(
  '/feedback',
  [
    body('rating').isInt({ min:1, max:5 }).withMessage('Rating must be between 1 and 5'),
    body('assessmentId').optional().isMongoId().withMessage('Invalid assessment ID'),
    body('comments').optional().isString().isLength({ max:1000 }),
  ],
  async (req, res) => {
    if (handleValidationErrors(req, res)) return;
    try {
      const { rating, assessmentId, comments, pincode, location } = req.body;
      const fb = new Feedback({ rating, comments, pincode, location,
        assessmentId: assessmentId || undefined });
      await fb.save();
      res.status(201).json({ success: true, message: 'Thank you for your feedback!' });
    } catch (err) {
      console.error('Feedback error:', err);
      res.status(500).json({ success: false, message: 'Failed to save feedback' });
    }
  }
);

// ─────────────────────────────────────────────────────────────
//  GET /api/stats
//  Aggregate statistics for the dashboard / impact report
// ─────────────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [totalAssessments, avgScoreArr, topStates, totalHarvestArr, avgFeedback] = await Promise.all([
      Assessment.countDocuments(),

      Assessment.aggregate([
        { $group: { _id: null, avgScore: { $avg: '$results.feasibilityScore' } } }
      ]),

      Assessment.aggregate([
        { $group: { _id: '$location.state', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),

      Assessment.aggregate([
        { $group: { _id: null, totalHarvest: { $sum: '$results.annualHarvest' } } }
      ]),

      Feedback.aggregate([
        { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalAssessments,
        averageFeasibilityScore: avgScoreArr[0]?.avgScore
          ? Math.round(avgScoreArr[0].avgScore * 10) / 10
          : null,
        topStates: topStates.map(s => ({ state: s._id, count: s.count })),
        totalAnnualHarvestLitres: totalHarvestArr[0]?.totalHarvest || 0,
        feedback: avgFeedback[0]
          ? { averageRating: Math.round(avgFeedback[0].avgRating * 10) / 10,
              count: avgFeedback[0].count }
          : null,
      },
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

module.exports = router;
