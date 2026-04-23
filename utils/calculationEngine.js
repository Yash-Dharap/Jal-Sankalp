/**
 * calculationEngine.js
 * ─────────────────────────────────────────────────────────────
 * All rainwater harvesting maths, scoring, and recommendation
 * logic — ported from the original frontend script and made
 * reusable on the server.
 * ─────────────────────────────────────────────────────────────
 */

// ── Roof efficiency coefficients ─────────────────────────────
const ROOF_EFFICIENCY = {
  concrete: 0.95,
  metal:    0.90,
  clay:     0.85,
  tiles:    0.80,
};

// ── Monthly rainfall distribution (fraction of annual) ───────
const MONTHLY_DIST = {
  janFeb: 0.04,   // Jan + Feb
  marMay: 0.12,   // Mar + Apr + May
  junSep: 0.72,   // Jun + Jul + Aug + Sep  (monsoon)
  octDec: 0.12,   // Oct + Nov + Dec
};

// ── Aquifer data ──────────────────────────────────────────────
const AQUIFER_DATA = {
  '411001': { aquiferType:'Hard Rock (Basaltic)', depth:'10-25 meters', quality:'Good to Moderate', yieldPotential:'Low to Moderate (1-10 lps)', rechargeability:'Moderate', suitability:'Good for artificial recharge', soilType:'Black Cotton Soil', permeability:'Low to Moderate', infiltrationRate:'2-5 cm/hour', recommendedStructures:['Recharge Pit','Percolation Tank','Check Dam'], geology:'Deccan Trap Basalt' },
  '400001': { aquiferType:'Coastal Alluvium', depth:'5-15 meters', quality:'Poor to Moderate (Saline intrusion)', yieldPotential:'Moderate (5-15 lps)', rechargeability:'High', suitability:'Excellent for recharge', soilType:'Sandy Clay', permeability:'Moderate to High', infiltrationRate:'8-15 cm/hour', recommendedStructures:['Injection Well','Recharge Well','Spreading Basin'], geology:'Recent Alluvium' },
  '413001': { aquiferType:'Hard Rock (Granite-Gneiss)', depth:'15-35 meters', quality:'Good', yieldPotential:'Low (0.5-5 lps)', rechargeability:'Low to Moderate', suitability:'Moderate for recharge', soilType:'Red Sandy Soil', permeability:'Low', infiltrationRate:'1-3 cm/hour', recommendedStructures:['Recharge Pit','Dug Well Recharge','Fracture Zone Targeting'], geology:'Archean Crystalline' },
  '560001': { aquiferType:'Hard Rock (Granite)', depth:'8-20 meters', quality:'Good to Moderate', yieldPotential:'Low to Moderate (1-8 lps)', rechargeability:'Moderate', suitability:'Good for recharge', soilType:'Red Lateritic Soil', permeability:'Moderate', infiltrationRate:'3-8 cm/hour', recommendedStructures:['Recharge Pit','Percolation Tank','Rooftop Recharge'], geology:'Peninsular Gneiss' },
  '600001': { aquiferType:'Coastal Alluvium', depth:'5-18 meters', quality:'Poor to Moderate (Saline intrusion)', yieldPotential:'Moderate (3-12 lps)', rechargeability:'High', suitability:'Good for managed recharge', soilType:'Sandy Clay', permeability:'Moderate to High', infiltrationRate:'6-12 cm/hour', recommendedStructures:['Injection Well','Managed Aquifer Recharge','Desalination + Recharge'], geology:'Quaternary Alluvium' },
  '500001': { aquiferType:'Hard Rock (Granite)', depth:'15-40 meters', quality:'Good to Moderate', yieldPotential:'Low to Moderate (1-8 lps)', rechargeability:'Low to Moderate', suitability:'Moderate for recharge', soilType:'Red Sandy Soil', permeability:'Low to Moderate', infiltrationRate:'2-6 cm/hour', recommendedStructures:['Recharge Pit','Percolation Tank','Dug Well Recharge'], geology:'Dharwar Supergroup' },
  '682001': { aquiferType:'Coastal Sedimentary', depth:'2-10 meters', quality:'Good (Shallow fresh water)', yieldPotential:'High (10-25 lps)', rechargeability:'Very High', suitability:'Excellent for recharge', soilType:'Lateritic Clay', permeability:'High', infiltrationRate:'12-25 cm/hour', recommendedStructures:['Spreading Basin','Infiltration Pond','Recharge Well'], geology:'Tertiary Sediments + Alluvium' },
  '695001': { aquiferType:'Hard Rock (Crystalline)', depth:'5-15 meters', quality:'Good', yieldPotential:'Moderate (3-12 lps)', rechargeability:'Moderate', suitability:'Good for recharge', soilType:'Lateritic Red Soil', permeability:'Moderate', infiltrationRate:'5-12 cm/hour', recommendedStructures:['Recharge Pit','Percolation Tank','Rooftop Recharge'], geology:'Khondalite Group' },
  '380001': { aquiferType:'Alluvial', depth:'20-60 meters', quality:'Good to Moderate', yieldPotential:'High (15-40 lps)', rechargeability:'High', suitability:'Excellent for recharge', soilType:'Alluvial Clay', permeability:'Moderate to High', infiltrationRate:'8-15 cm/hour', recommendedStructures:['Injection Well','Spreading Basin','Percolation Tank'], geology:'Quaternary Alluvium' },
  '302001': { aquiferType:'Hard Rock (Aravalli)', depth:'25-80 meters', quality:'Good to Poor (High TDS)', yieldPotential:'Low (0.5-3 lps)', rechargeability:'Low', suitability:'Moderate for targeted recharge', soilType:'Sandy Desert Soil', permeability:'Low', infiltrationRate:'1-4 cm/hour', recommendedStructures:['Recharge Pit','Johad','Bawri (Stepwell)'], geology:'Delhi Supergroup' },
  '141001': { aquiferType:'Alluvial', depth:'10-30 meters', quality:'Good to Moderate', yieldPotential:'High (20-60 lps)', rechargeability:'Very High', suitability:'Excellent for recharge', soilType:'Alluvial Loam', permeability:'High', infiltrationRate:'12-25 cm/hour', recommendedStructures:['Injection Well','Spreading Basin','Farm Pond'], geology:'Indo-Gangetic Alluvium' },
  '700001': { aquiferType:'Deltaic Alluvium', depth:'5-20 meters', quality:'Poor (Arsenic contamination)', yieldPotential:'High (15-40 lps)', rechargeability:'Very High', suitability:'Good with treatment', soilType:'Deltaic Clay', permeability:'Moderate to High', infiltrationRate:'6-15 cm/hour', recommendedStructures:['Managed Aquifer Recharge','Injection Well','Treatment + Recharge'], geology:'Recent Deltaic Deposits' },
  '110001': { aquiferType:'Alluvial', depth:'8-25 meters', quality:'Poor to Moderate', yieldPotential:'Moderate (8-25 lps)', rechargeability:'High', suitability:'Good for managed recharge', soilType:'Alluvial Sandy Clay', permeability:'Moderate to High', infiltrationRate:'8-18 cm/hour', recommendedStructures:['Injection Well','Recharge Pit','Percolation Tank'], geology:'Yamuna Alluvium' },
};

// ── Groundwater lookup table ──────────────────────────────────
const GROUNDWATER_DATA = {
  '411001':'5-15 m', '400001':'3-8 m',  '413001':'10-25 m',
  '560001':'4-12 m', '600001':'3-9 m',  '500001':'8-20 m',
  '682001':'1-5 m',  '695001':'3-10 m', '380001':'12-30 m',
  '302001':'15-40 m','141001':'5-15 m', '700001':'2-8 m',
  '110001':'4-12 m',
};

// ── Recommended structure table ───────────────────────────────
function getStructureRecommendation(annualHarvest) {
  if (annualHarvest < 50000) {
    return { type: 'Small Ferrocement Tank', capacity: '5,000–10,000 L', costBase: 25000 };
  } else if (annualHarvest < 150000) {
    return { type: 'Underground Sump', capacity: '10,000–25,000 L', costBase: 45000 };
  } else if (annualHarvest < 300000) {
    return { type: 'RCC Underground Tank', capacity: '25,000–50,000 L', costBase: 75000 };
  } else {
    return { type: 'Percolation Tank / Recharge Pit', capacity: '50,000+ L', costBase: 120000 };
  }
}

// ── Water scarcity classification ─────────────────────────────
function getWaterScarcityLevel(rainfall) {
  if (rainfall < 600)  return { level: 'Critical', description: 'Extremely water scarce region' };
  if (rainfall < 1000) return { level: 'High',     description: 'Water scarce region' };
  if (rainfall < 1500) return { level: 'Moderate', description: 'Moderately water stressed' };
  if (rainfall < 2500) return { level: 'Low',      description: 'Adequate water resources' };
  return                      { level: 'Very Low', description: 'Abundant water resources' };
}

// ─────────────────────────────────────────────────────────────
//  MAIN CALCULATOR
// ─────────────────────────────────────────────────────────────
/**
 * @param {Object} input
 * @param {number}  input.roofArea        – sq meters
 * @param {string}  input.roofType        – concrete|metal|clay|tiles
 * @param {number}  input.annualRainfall  – mm
 * @param {number}  input.monsoonRainfall – mm
 * @param {number}  [input.familyMembers]
 * @param {string}  [input.waterSource]   – borewell|municipal|other
 * @param {number}  [input.waterBill]     – ₹/month
 * @param {string}  [input.pincode]
 * @returns {Object} results
 */
function calculateHarvestPotential(input) {
  const {
    roofArea,
    roofType     = 'concrete',
    annualRainfall,
    monsoonRainfall,
    familyMembers = 4,
    waterSource   = 'municipal',
    waterBill     = 1000,
    pincode       = '',
  } = input;

  const efficiency = ROOF_EFFICIENCY[roofType] || 0.80;

  // ── 1. Harvest volumes ──────────────────────────────────────
  const annualHarvest  = Math.round(roofArea * (annualRainfall  / 1000) * efficiency * 1000);
  const monsoonHarvest = Math.round(roofArea * (monsoonRainfall / 1000) * efficiency * 1000);

  const monthlyPattern = {
    janFeb: Math.round(annualHarvest * MONTHLY_DIST.janFeb),
    marMay: Math.round(annualHarvest * MONTHLY_DIST.marMay),
    junSep: Math.round(annualHarvest * MONTHLY_DIST.junSep),
    octDec: Math.round(annualHarvest * MONTHLY_DIST.octDec),
  };

  // ── 2. Structure recommendation ─────────────────────────────
  const structure = getStructureRecommendation(annualHarvest);

  // ── 3. Cost & savings ───────────────────────────────────────
  const areaMultiplier   = roofArea > 200 ? 1.4 : roofArea > 100 ? 1.0 : 0.7;
  const setupCost        = Math.round(structure.costBase * areaMultiplier);

  const monthlyBill      = waterBill || 1000;
  const annualBillBefore = monthlyBill * 12;
  const waterSavingFrac  = Math.min(annualHarvest / (familyMembers * 140 * 365 * 1), 0.85);
  const annualSavings    = Math.round(annualBillBefore * waterSavingFrac);
  const paybackYears     = annualSavings > 0 ? Math.round((setupCost / annualSavings) * 10) / 10 : 0;

  // ── 4. Feasibility scoring ──────────────────────────────────
  // Rainfall (0-30)
  let rainfallPoints = 0;
  if      (annualRainfall > 2000) rainfallPoints = 30;
  else if (annualRainfall > 1200) rainfallPoints = 25;
  else if (annualRainfall > 800)  rainfallPoints = 20;
  else if (annualRainfall > 500)  rainfallPoints = 15;
  else                            rainfallPoints = 10;

  // Roof area (0-30)
  let areaPoints = 0;
  if      (roofArea > 300) areaPoints = 30;
  else if (roofArea > 150) areaPoints = 25;
  else if (roofArea > 75)  areaPoints = 20;
  else if (roofArea > 30)  areaPoints = 15;
  else                     areaPoints = 10;

  // Water source / savings potential (0-20)
  let sourcePoints = 0;
  if      (waterSource === 'municipal') sourcePoints = 20;
  else if (waterSource === 'borewell')  sourcePoints = 15;
  else                                  sourcePoints = 10;

  // Groundwater depth (0-20) — derived from pincode data if available
  const gwStr = GROUNDWATER_DATA[pincode] || '5-15 m';
  const gwNum = parseInt(gwStr.split('-')[0]) || 10;
  let gwPoints = 0;
  if      (gwNum <= 5)  gwPoints = 20;
  else if (gwNum <= 10) gwPoints = 15;
  else if (gwNum <= 20) gwPoints = 12;
  else                  gwPoints = 8;

  const feasibilityScore = rainfallPoints + areaPoints + sourcePoints + gwPoints;

  // ── 5. Scarcity info ────────────────────────────────────────
  const scarcity = getWaterScarcityLevel(annualRainfall);

  // ── 6. Aquifer data snapshot ────────────────────────────────
  const aquifer = AQUIFER_DATA[pincode] || null;

  return {
    annualHarvest,
    monsoonHarvest,
    monthlyPattern,
    setupCost,
    annualSavings,
    paybackYears,
    structureType: structure.type,
    capacity:      structure.capacity,
    feasibilityScore,
    scarcityLevel:    scarcity.level,
    scarcityDesc:     scarcity.description,
    rainfallPoints,
    areaPoints,
    sourcePoints,
    gwPoints,
    efficiency,
    aquifer,
    groundwaterStr: gwStr,
  };
}

module.exports = {
  calculateHarvestPotential,
  AQUIFER_DATA,
  ROOF_EFFICIENCY,
  getWaterScarcityLevel,
};
