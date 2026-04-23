# 🌧 Jal Sankalp
### Smart Rooftop Rainwater Harvesting Potential Calculator

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-7.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Google%20Maps-API-4285F4?style=for-the-badge&logo=googlemaps&logoColor=white" />
</p>

<p align="center">
  <b>Helping Indian households discover how much rainwater their rooftop can harvest — and how much money they can save.</b>
</p>

---

## 🎯 Problem Statement

Urban India faces a growing water crisis:
- **Critical water scarcity** in 21 of India's 32 major cities (NITI Aayog)
- Households spend ₹500–₹5000/month on tanker dependency
- **No accessible tool** exists for individuals to evaluate rainwater harvesting feasibility for their specific home

Jal Sankalp solves this by providing a **free, data-driven, personalised assessment** in under 5 minutes.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 📍 **Location Intelligence** | State → District → Pincode dropdown cascade covering 28+ states |
| 🛰️ **GPS Detection** | Auto-detects nearest pincode using Haversine distance formula |
| 🗺️ **Map Drawing Tool** | Draw your actual roof on Google Maps satellite view — area calculated using spherical geometry |
| 🌧️ **Rainfall Database** | Historical IMD rainfall data for 100+ pincodes across India |
| 🪨 **Aquifer Analysis** | Groundwater and soil data for 13 major Indian cities |
| 💰 **Financial Projections** | Setup cost, annual savings, and payback period calculation |
| 📊 **Feasibility Scoring** | 4-factor scoring system (0–100) with personalised recommendations |
| 📄 **Report Download** | Complete assessment report as a downloadable text file |
| ⭐ **Feedback System** | Star rating and comments saved to MongoDB |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND                          │
│   HTML5 + CSS3 (Dark Design System) + Vanilla JS    │
│                                                      │
│  Landing → Step1 → Step2 → Step3 → Step4 → Results  │
│                    (5-step guided form)              │
└────────────────────┬────────────────────────────────┘
                     │ fetch() / REST API
                     ▼
┌─────────────────────────────────────────────────────┐
│                 BACKEND (Node.js + Express)          │
│                                                      │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │  Routes  │  │  Calculation │  │  Rainfall     │  │
│  │  /api/*  │  │  Engine      │  │  Database     │  │
│  └──────────┘  └──────────────┘  └───────────────┘  │
│                                                      │
│  Helmet · CORS · Rate Limiting · Input Validation   │
└────────────────────┬────────────────────────────────┘
                     │ Mongoose ODM
                     ▼
┌─────────────────────────────────────────────────────┐
│                    MongoDB                           │
│                                                      │
│   assessments collection   │   feedback collection  │
└─────────────────────────────────────────────────────┘
```

---

## 🧮 Calculation Engine

The core formulas powering the assessment:

```
Annual Harvest (L) = Roof Area (m²) × Annual Rainfall (mm) × Roof Efficiency

Roof Efficiency:  Concrete 95% | Metal 90% | Clay 85% | Tiles 80%

Water Saving %  = Annual Harvest ÷ (Family Members × 140L × 365)  [max 85%]

Annual Savings  = Monthly Bill × 12 × Water Saving %

Payback Period  = Setup Cost ÷ Annual Savings

Feasibility     = Rainfall Score (30) + Roof Area Score (30)
                + Water Source Score (20) + Groundwater Score (20)
```

---

## 🗂️ Project Structure

```
jal-sankalp/
├── index.html              ← Frontend (5-step assessment form)
├── script__1_.js           ← Core calculation and UI logic
├── api.js                  ← Frontend to Backend bridge
├── style.css               ← Design system (dark theme)
├── bg1_jpg.jpeg            ← Hero background
├── .gitignore
├── .gitattributes
│
└── backend/
    ├── server.js           ← Express app entry point
    ├── package.json
    ├── .env.example        ← Environment variables template
    │
    ├── models/
    │   └── index.js        ← Mongoose schemas (Assessment + Feedback)
    │
    ├── routes/
    │   └── index.js        ← 8 REST API endpoints
    │
    └── utils/
        ├── calculationEngine.js  ← All harvest maths and scoring
        └── rainfallData.js       ← Pincode to rainfall lookup table
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local) or MongoDB Atlas account
- Google Maps API key (for map drawing feature)

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/jal-sankalp.git
cd jal-sankalp
```

### 2. Set up the backend
```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jal_sankalp
ALLOWED_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
```

### 3. Start the backend server
```bash
npm run dev
# Server running at http://localhost:5000
```

### 4. Open the frontend

Open `index.html` with VS Code Live Server, or any local server.

---

## 📡 API Reference

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server health check |
| `GET` | `/location/:pincode` | Rainfall and aquifer data for a pincode |
| `POST` | `/calculate` | Run harvest calculation (no DB save) |
| `POST` | `/assessments` | Save a completed assessment to MongoDB |
| `GET` | `/assessments` | List all assessments with pagination |
| `GET` | `/assessments/:id` | Fetch single assessment by ID |
| `POST` | `/feedback` | Submit star rating and comments |
| `GET` | `/stats` | Aggregate statistics across all assessments |

#### Example — Calculate Harvest Potential
```bash
curl -X POST http://localhost:5000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "pincode": "411001",
    "roofArea": 120,
    "roofType": "concrete",
    "familyMembers": 4,
    "waterSource": "municipal",
    "waterBill": 1500
  }'
```

#### Response
```json
{
  "success": true,
  "location": {
    "district": "Pune",
    "state": "Maharashtra",
    "annualRainfall": 647.1
  },
  "results": {
    "annualHarvest": 73773,
    "setupCost": 45000,
    "annualSavings": 6500,
    "paybackYears": 6.9,
    "feasibilityScore": 70,
    "structureType": "Underground Sump"
  }
}
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | HTML5, CSS3, JavaScript | 5-step guided assessment UI |
| **Backend** | Node.js + Express.js | REST API server |
| **Database** | MongoDB + Mongoose | Assessment and feedback storage |
| **Maps** | Google Maps JavaScript API | Satellite roof drawing |
| **Security** | Helmet, express-rate-limit | HTTP headers, rate limiting |
| **Validation** | express-validator | Input sanitisation |
| **Logging** | Morgan | HTTP request logging |
| **Dev** | Nodemon | Auto-restart on file changes |

---

## 📊 Data Sources

- **Rainfall Data** — India Meteorological Department (IMD) district-level 30-year averages
- **Aquifer Data** — Central Ground Water Board (CGWB) reports for 13 major cities
- **Groundwater Levels** — State-wise groundwater authority data
- **Pincode Mapping** — India Post district pincode database

---

## 🔐 Security

- `helmet` — Sets security-related HTTP response headers
- `cors` — Whitelisted origins only
- `express-rate-limit` — 200 requests per IP per 15 minutes
- `express-validator` — All inputs validated before DB operations
- `.env` — All secrets kept out of source code

---

## 🗺️ GPS and Map Features

**GPS Location Detection** uses the browser's `navigator.geolocation` API combined with the Haversine formula to find the nearest pincode from the rainfall database to the user's actual GPS coordinates.

**Map Drawing Tool** uses Google Maps satellite view at zoom level 18 where individual rooftops are clearly visible. Users draw a polygon using `DrawingManager`, and the area is calculated in real time using `google.maps.geometry.spherical.computeArea()` which accounts for Earth's curvature. Vertices are draggable for precise refinement.

---

## 🔮 Future Roadmap

- [ ] Real-time weather API integration (OpenWeatherMap / IMD live data)
- [ ] AI-based personalised recommendations
- [ ] Mobile app version (React Native)
- [ ] Government scheme integration (Jal Shakti Abhiyan subsidies)
- [ ] Multi-language support (Hindi, Marathi, Tamil, Telugu)
- [ ] Smart city dashboard for municipal corporations

---


