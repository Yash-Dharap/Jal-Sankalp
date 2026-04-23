/**
 * rainfallData.js
 * Comprehensive pincode → rainfall + location lookup.
 * Used by /api/location/:pincode and the calculation route.
 */

const RAINFALL_DATA = {
  // ── Andaman & Nicobar ──────────────────────────────────────
  '744101': { district:'Nicobar',        state:'Andaman And Nicobar Islands', annual:2805.2, monsoon:1207.2 },
  '744102': { district:'South Andaman',  state:'Andaman And Nicobar Islands', annual:3015.7, monsoon:1757.2 },
  '744201': { district:'N & M Andaman', state:'Andaman And Nicobar Islands', annual:2913.3, monsoon:1884.4 },

  // ── Arunachal Pradesh ──────────────────────────────────────
  '792001': { district:'Lohit',       state:'Arunachal Pradesh', annual:3043.8, monsoon:1848.5 },
  '792002': { district:'East Siang',  state:'Arunachal Pradesh', annual:4034.7, monsoon:3008.4 },
  '790001': { district:'Tirap',       state:'Arunachal Pradesh', annual:3571.5, monsoon:2385.5 },

  // ── Assam ─────────────────────────────────────────────────
  '781001': { district:'Cachar',    state:'Assam', annual:2999.2, monsoon:1889.9 },
  '784001': { district:'Darrang',   state:'Assam', annual:1957.8, monsoon:1259.1 },
  '783101': { district:'Goalpara',  state:'Assam', annual:2575.3, monsoon:1710.1 },
  '781101': { district:'Kamrup',    state:'Assam', annual:1813.4, monsoon:1147.7 },
  '787001': { district:'Lakhimpur', state:'Assam', annual:2859.3, monsoon:2025.2 },

  // ── West Bengal ───────────────────────────────────────────
  '700001': { district:'Kolkata',     state:'West Bengal', annual:1582.2, monsoon:1274.9 },
  '700002': { district:'Kolkata',     state:'West Bengal', annual:1582.2, monsoon:1274.9 },
  '736101': { district:'Cooch Behar', state:'West Bengal', annual:3443.7, monsoon:2737.6 },
  '734101': { district:'Darjeeling',  state:'West Bengal', annual:3118.5, monsoon:2440.3 },
  '735101': { district:'Jalpaiguri',  state:'West Bengal', annual:3468.3, monsoon:2757.9 },
  '732101': { district:'Malda',       state:'West Bengal', annual:1419.4, monsoon:1117.3 },

  // ── Maharashtra ───────────────────────────────────────────
  '400001': { district:'Mumbai City', state:'Maharashtra', annual:2374.1, monsoon:2316.9 },
  '400002': { district:'Mumbai City', state:'Maharashtra', annual:2374.1, monsoon:2316.9 },
  '400003': { district:'Mumbai City', state:'Maharashtra', annual:2374.1, monsoon:2316.9 },
  '411001': { district:'Pune',        state:'Maharashtra', annual:647.1,  monsoon:636.2  },
  '411002': { district:'Pune',        state:'Maharashtra', annual:647.1,  monsoon:636.2  },
  '411003': { district:'Pune',        state:'Maharashtra', annual:647.1,  monsoon:636.2  },
  '413001': { district:'Solapur',     state:'Maharashtra', annual:747.1,  monsoon:636.2  },
  '415001': { district:'Satara',      state:'Maharashtra', annual:1544.4, monsoon:1348.6 },
  '416001': { district:'Kolhapur',    state:'Maharashtra', annual:2257.5, monsoon:2142.4 },

  // ── Karnataka ─────────────────────────────────────────────
  '560001': { district:'Bangalore Urban', state:'Karnataka', annual:905.7,  monsoon:833.7  },
  '560002': { district:'Bangalore Urban', state:'Karnataka', annual:905.7,  monsoon:833.7  },
  '560003': { district:'Bangalore Urban', state:'Karnataka', annual:905.7,  monsoon:833.7  },
  '575001': { district:'Dakshina Kannada', state:'Karnataka', annual:3278.9, monsoon:3117.7 },
  '576101': { district:'Udupi',           state:'Karnataka', annual:3470.6, monsoon:3261.5 },
  '590001': { district:'Belgaum',         state:'Karnataka', annual:836.4,  monsoon:437.6  },

  // ── Kerala ────────────────────────────────────────────────
  '682001': { district:'Ernakulam',         state:'Kerala', annual:3029.9, monsoon:2065.0 },
  '682002': { district:'Ernakulam',         state:'Kerala', annual:3029.9, monsoon:2065.0 },
  '695001': { district:'Thiruvananthapuram',state:'Kerala', annual:1803.2, monsoon:871.3  },
  '680001': { district:'Thrissur',          state:'Kerala', annual:3063.1, monsoon:2197.5 },
  '673001': { district:'Kozhikode',         state:'Kerala', annual:3384.1, monsoon:2603.1 },

  // ── Tamil Nadu ────────────────────────────────────────────
  '600001': { district:'Chennai',   state:'Tamil Nadu', annual:1326.6, monsoon:1158.4 },
  '600002': { district:'Chennai',   state:'Tamil Nadu', annual:1326.6, monsoon:1158.4 },
  '600003': { district:'Chennai',   state:'Tamil Nadu', annual:1326.6, monsoon:1158.4 },
  '641001': { district:'Coimbatore',state:'Tamil Nadu', annual:730.9,  monsoon:641.8  },
  '625001': { district:'Madurai',   state:'Tamil Nadu', annual:871.5,  monsoon:543.0  },
  '620001': { district:'Thanjavur', state:'Tamil Nadu', annual:1160.4, monsoon:783.9  },

  // ── Andhra Pradesh / Telangana ────────────────────────────
  '500001': { district:'Hyderabad',     state:'Telangana',       annual:851.3,  monsoon:643.5 },
  '500002': { district:'Hyderabad',     state:'Telangana',       annual:851.3,  monsoon:643.5 },
  '530001': { district:'Visakhapatnam', state:'Andhra Pradesh',  annual:1120.7, monsoon:674.4 },
  '515001': { district:'Anantapur',     state:'Andhra Pradesh',  annual:572.7,  monsoon:322.8 },

  // ── Rajasthan ─────────────────────────────────────────────
  '302001': { district:'Jaipur',  state:'Rajasthan', annual:652.9, monsoon:469.1 },
  '302002': { district:'Jaipur',  state:'Rajasthan', annual:652.9, monsoon:469.1 },
  '342001': { district:'Jodhpur', state:'Rajasthan', annual:365.9, monsoon:274.8 },
  '313001': { district:'Udaipur', state:'Rajasthan', annual:612.6, monsoon:521.7 },

  // ── Gujarat ───────────────────────────────────────────────
  '380001': { district:'Ahmedabad', state:'Gujarat', annual:747.1,  monsoon:636.2  },
  '380002': { district:'Ahmedabad', state:'Gujarat', annual:747.1,  monsoon:636.2  },
  '395001': { district:'Surat',     state:'Gujarat', annual:1286.2, monsoon:1158.4 },
  '361001': { district:'Jamnagar',  state:'Gujarat', annual:579.1,  monsoon:540.1  },

  // ── Punjab ────────────────────────────────────────────────
  '141001': { district:'Ludhiana',  state:'Punjab', annual:719.1, monsoon:551.5 },
  '144001': { district:'Jalandhar', state:'Punjab', annual:685.6, monsoon:534.2 },
  '143001': { district:'Amritsar',  state:'Punjab', annual:721.7, monsoon:537.6 },

  // ── Haryana ───────────────────────────────────────────────
  '122001': { district:'Gurgaon', state:'Haryana', annual:419.8, monsoon:334.8 },
  '132001': { district:'Karnal',  state:'Haryana', annual:644.2, monsoon:534.3 },
  '125001': { district:'Hisar',   state:'Haryana', annual:401.4, monsoon:325.1 },

  // ── Delhi ─────────────────────────────────────────────────
  '110001': { district:'New Delhi', state:'Delhi', annual:747.1, monsoon:636.2 },
  '110002': { district:'New Delhi', state:'Delhi', annual:747.1, monsoon:636.2 },
  '110003': { district:'New Delhi', state:'Delhi', annual:747.1, monsoon:636.2 },

  // ── Uttar Pradesh ─────────────────────────────────────────
  '226001': { district:'Lucknow',  state:'Uttar Pradesh', annual:918.2, monsoon:787.9 },
  '208001': { district:'Kanpur',   state:'Uttar Pradesh', annual:862.4, monsoon:734.8 },
  '201001': { district:'Ghaziabad',state:'Uttar Pradesh', annual:791.7, monsoon:680.3 },
  '282001': { district:'Agra',     state:'Uttar Pradesh', annual:675.6, monsoon:576.4 },
  '221001': { district:'Varanasi', state:'Uttar Pradesh', annual:1089.4,monsoon:923.6 },

  // ── Madhya Pradesh ────────────────────────────────────────
  '462001': { district:'Bhopal',   state:'Madhya Pradesh', annual:1156.5, monsoon:984.3 },
  '452001': { district:'Indore',   state:'Madhya Pradesh', annual:932.2,  monsoon:800.1 },
  '492001': { district:'Raipur',   state:'Madhya Pradesh', annual:1341.7, monsoon:1145.8},
  '482001': { district:'Jabalpur', state:'Madhya Pradesh', annual:1368.8, monsoon:1176.2},

  // ── Odisha ────────────────────────────────────────────────
  '751001': { district:'Bhubaneswar', state:'Odisha', annual:1496.2, monsoon:1286.3 },
  '769001': { district:'Sambalpur',   state:'Odisha', annual:1458.9, monsoon:1247.4 },

  // ── Jharkhand ─────────────────────────────────────────────
  '834001': { district:'Ranchi',   state:'Jharkhand', annual:1438.5, monsoon:1218.6 },
  '826001': { district:'Dhanbad',  state:'Jharkhand', annual:1286.7, monsoon:1098.3 },

  // ── Uttarakhand ───────────────────────────────────────────
  '248001': { district:'Dehradun', state:'Uttarakhand', annual:2073.4, monsoon:1684.2 },
  '263001': { district:'Nainital', state:'Uttarakhand', annual:2412.3, monsoon:1943.8 },

  // ── Himachal Pradesh ──────────────────────────────────────
  '171001': { district:'Shimla',  state:'Himachal Pradesh', annual:1574.6, monsoon:1073.8 },
  '175001': { district:'Manali',  state:'Himachal Pradesh', annual:1267.3, monsoon:643.2  },

  // ── Jammu & Kashmir ───────────────────────────────────────
  '180001': { district:'Jammu',   state:'Jammu And Kashmir', annual:1085.4, monsoon:678.3 },
  '190001': { district:'Srinagar',state:'Jammu And Kashmir', annual:724.7,  monsoon:302.4 },

  // ── Goa ───────────────────────────────────────────────────
  '403001': { district:'North Goa', state:'Goa', annual:3150.4, monsoon:3012.7 },
  '403601': { district:'South Goa', state:'Goa', annual:2987.6, monsoon:2841.3 },
};

/**
 * Look up rainfall data by pincode.
 * Falls back to state-level average if exact pincode missing.
 */
function getRainfallByPincode(pincode) {
  if (!pincode) return null;
  const clean = String(pincode).trim();

  // Exact match
  if (RAINFALL_DATA[clean]) return { pincode: clean, ...RAINFALL_DATA[clean] };

  // Try first 3 digits prefix match (same district usually)
  const prefix = clean.slice(0, 3);
  const match = Object.entries(RAINFALL_DATA).find(([k]) => k.startsWith(prefix));
  if (match) {
    return {
      pincode: clean,
      ...match[1],
      note: 'Approximate — based on nearby area data',
    };
  }

  return null;
}

module.exports = { RAINFALL_DATA, getRainfallByPincode };
