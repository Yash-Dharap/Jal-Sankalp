const mongoose = require('mongoose');

// ─────────────────────────────────────────────────────────────
//  Assessment Schema
//  Stores one complete user assessment + computed results
// ─────────────────────────────────────────────────────────────
const assessmentSchema = new mongoose.Schema(
  {
    // ── User Info ──────────────────────────────────────
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    language: {
      type: String,
      enum: ['english', 'hindi'],
      default: 'english',
    },

    // ── Location ───────────────────────────────────────
    location: {
      pincode:          { type: String, required: true, trim: true },
      district:         { type: String, trim: true },
      state:            { type: String, trim: true },
      area:             { type: String, trim: true },
      annualRainfall:   { type: Number },   // mm
      monsoonRainfall:  { type: Number },   // mm
      groundwaterLevel: { type: String },
      coordinates:      { lat: Number, lng: Number },
    },

    // ── Roof ───────────────────────────────────────────
    roof: {
      type:       { type: String, enum: ['concrete', 'metal', 'clay', 'tiles'] },
      area:       { type: Number, required: true },  // sq meters
      efficiency: { type: Number },                  // 0.80 – 0.95
      areaMethod: { type: String, enum: ['manual', 'total', 'map'] },
    },

    // ── Family & Water ─────────────────────────────────
    familyMembers: { type: Number, min: 1 },
    waterSource:   { type: String, enum: ['borewell', 'municipal', 'other'] },
    waterBill:     { type: Number, min: 0 },  // ₹/month

    // ── Computed Results ───────────────────────────────
    results: {
      annualHarvest:    Number,  // litres
      monsoonHarvest:   Number,
      monthlyPattern: {
        janFeb: Number,
        marMay: Number,
        junSep: Number,
        octDec: Number,
      },
      setupCost:        Number,  // ₹
      annualSavings:    Number,  // ₹
      paybackYears:     Number,
      structureType:    String,
      capacity:         String,
      feasibilityScore: Number,  // 0-100
      scarcityLevel:    String,
      rainfallPoints:   Number,
      areaPoints:       Number,
      sourcePoints:     Number,
      gwPoints:         Number,
    },

    // ── Aquifer Snapshot ───────────────────────────────
    aquifer: {
      aquiferType:    String,
      depth:          String,
      quality:        String,
      soilType:       String,
      permeability:   String,
      recommendedStructure: String,
    },
  },
  {
    timestamps: true,                // createdAt, updatedAt
    versionKey: false,
  }
);

// Index for fast pincode lookup & admin listing
assessmentSchema.index({ 'location.pincode': 1 });
assessmentSchema.index({ 'location.state': 1 });
assessmentSchema.index({ createdAt: -1 });

// ─────────────────────────────────────────────────────────────
//  Feedback Schema
// ─────────────────────────────────────────────────────────────
const feedbackSchema = new mongoose.Schema(
  {
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assessment',
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comments: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    pincode:  { type: String, trim: true },
    location: { type: String, trim: true },
  },
  { timestamps: true, versionKey: false }
);

module.exports = {
  Assessment: mongoose.model('Assessment', assessmentSchema),
  Feedback:   mongoose.model('Feedback',   feedbackSchema),
};
