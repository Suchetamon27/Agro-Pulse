// Client-side persistence and intelligent simulation store for AgroPulse.
// Ensures all features work seamlessly offline and on static Vercel hosting,
// while remaining compatible with optional Supabase backend configuration.

export interface SensorReadingItem {
  id: string;
  user_id: string;
  farm_name?: string;
  latitude: number;
  longitude: number;
  soil_moisture: number;
  temperature: number;
  humidity: number;
  timestamp: string;
}

export interface GuardianAlertItem {
  id: string;
  alert_type: string;
  severity: string;
  latitude: number;
  longitude: number;
  area_radius: number;
  title: string;
  description: string;
  affected_farms: number;
  is_active: boolean;
  created_at: string;
  expires_at: string;
}

export interface CarbonCreditData {
  user_id: string;
  credits_earned: number;
  sustainability_score: number;
  water_efficiency_score: number;
  soil_health_score: number;
  last_calculated_at: string;
  updated_at: string;
}

export interface PlantDiagnosisItem {
  id: string;
  user_id: string;
  diagnosis: string;
  confidence_level: string;
  image_url?: string;
  created_at: string;
}

export interface ProduceListingItem {
  id: string;
  user_id: string;
  crop_type: string;
  quantity: string;
  price_per_unit: number;
  total_price: number;
  location: string;
  status: 'available' | 'sold';
  created_at: string;
}

export interface SwapListingItem {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: 'seed' | 'tool' | 'equipment';
  item_type?: 'organic' | 'hybrid' | 'heirloom';
  quantity: string;
  price_per_unit?: number;
  rental_price_per_day?: number;
  is_for_rent: boolean;
  is_for_sale: boolean;
  location: string;
  available: boolean;
  created_at: string;
}

export interface CommunityAnswerItem {
  id: string;
  post_id: string;
  user_id: string;
  author_name?: string;
  content: string;
  is_ai_answer: boolean;
  upvotes: number;
  created_at: string;
}

export interface CommunityPostItem {
  id: string;
  user_id: string;
  author_name?: string;
  title: string;
  content: string;
  category: string;
  upvotes: number;
  created_at: string;
  answers: CommunityAnswerItem[];
}

export interface DataStreamItem {
  farmer_id: string;
  farmer_name: string;
  farm_name: string;
  location: {
    state: string;
    district: string;
    latitude: number;
    longitude: number;
  };
  available_data: {
    soil_health: boolean;
    temperature: boolean;
    humidity: boolean;
    irrigation: boolean;
    pest_monitoring?: boolean;
    yield_history?: boolean;
  };
  latest_reading: {
    temperature: number;
    soil_moisture: number;
    humidity: number;
    timestamp: string;
  };
  data_freshness: string;
  price_per_request: number;
  status: 'online' | 'offline';
}

export interface MarketplaceTransactionItem {
  id: string;
  sender_id: string;
  receiver_id: string;
  amount: number;
  data_type: string;
  status: string;
  description: string;
  created_at: string;
}

export interface FarmSettings {
  farmerName: string;
  farmName: string;
  district: string;
  state: string;
  primaryCrop: string;
  farmAreaAcres: number;
  smsAlerts: boolean;
  autoIrrigationAlerts: boolean;
  sensorRefreshMinutes: number;
}

const KEYS = {
  WALLET: 'agropulse_wallet_balance',
  MKT_WALLET: 'agropulse_marketplace_wallet',
  SENSORS: 'agropulse_sensor_readings',
  ALERTS: 'agropulse_guardian_alerts',
  CARBON: 'agropulse_carbon_credits',
  DIAGNOSES: 'agropulse_plant_diagnoses',
  PRODUCE: 'agropulse_produce_listings',
  SWAP: 'agropulse_swap_listings',
  SWAP_REQUESTS: 'agropulse_swap_requests',
  COMMUNITY: 'agropulse_community_posts',
  DATA_STREAMS: 'agropulse_data_streams',
  TRANSACTIONS: 'agropulse_transactions',
  SETTINGS: 'agropulse_settings',
  CLIMATE: 'agropulse_climate',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export const DEFAULT_SETTINGS: FarmSettings = {
  farmerName: 'Farmer Singh',
  farmName: 'Ravi Valley Farm',
  district: 'Ludhiana',
  state: 'Punjab',
  primaryCrop: 'Wheat',
  farmAreaAcres: 10,
  smsAlerts: true,
  autoIrrigationAlerts: true,
  sensorRefreshMinutes: 10,
};

export function getSettings(): FarmSettings {
  return readJson<FarmSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(settings: FarmSettings): void {
  writeJson(KEYS.SETTINGS, settings);
}

// Wallet helpers
export function getWalletBalance(): number {
  const raw = localStorage.getItem(KEYS.WALLET);
  if (raw !== null) {
    const parsed = parseFloat(raw);
    if (!Number.isNaN(parsed)) return parsed;
  }
  localStorage.setItem(KEYS.WALLET, '2450');
  return 2450;
}

export function setWalletBalance(amount: number): number {
  const rounded = Math.max(0, Math.round(amount * 100) / 100);
  localStorage.setItem(KEYS.WALLET, String(rounded));
  window.dispatchEvent(new CustomEvent('agropulse:wallet-updated', { detail: rounded }));
  return rounded;
}

export function getMarketplaceWallet(): number {
  const raw = localStorage.getItem(KEYS.MKT_WALLET);
  if (raw !== null) {
    const parsed = parseFloat(raw);
    if (!Number.isNaN(parsed)) return parsed;
  }
  localStorage.setItem(KEYS.MKT_WALLET, '4265');
  return 4265;
}

export function setMarketplaceWallet(amount: number): number {
  const rounded = Math.max(0, Math.round(amount * 100) / 100);
  localStorage.setItem(KEYS.MKT_WALLET, String(rounded));
  window.dispatchEvent(new CustomEvent('agropulse:marketplace-updated'));
  return rounded;
}

// Climate state
export interface ClimateState {
  temp: number;
  humidity: number;
  soilMoisture: number;
  updatedAt: string;
}

export function getClimateState(): ClimateState {
  return readJson<ClimateState>(KEYS.CLIMATE, {
    temp: 28.5,
    humidity: 65,
    soilMoisture: 48,
    updatedAt: new Date().toISOString(),
  });
}

export function setClimateState(climate: ClimateState): void {
  writeJson(KEYS.CLIMATE, climate);
  window.dispatchEvent(new CustomEvent('agropulse:climate-updated', { detail: climate }));
}

// Sensors
const PUNJAB_FARMS = [
  { name: 'Ravi Valley Farm', lat: 30.905, lon: 75.86 },
  { name: 'Golden Fields Estate', lat: 30.898, lon: 75.852 },
  { name: 'Sunrise Agro Park', lat: 30.91, lon: 75.865 },
  { name: 'Green Harvest Co-op', lat: 30.895, lon: 75.86 },
  { name: 'Punjab Pride Farms', lat: 30.908, lon: 75.85 },
  { name: 'Wheat Valley Organics', lat: 30.897, lon: 75.868 },
];

export function getLocalSensorReadings(): SensorReadingItem[] {
  const existing = readJson<SensorReadingItem[] | null>(KEYS.SENSORS, null);
  if (existing && existing.length > 0) return existing;

  const now = Date.now();
  const seeded: SensorReadingItem[] = [
    {
      id: 'sensor-seed-1',
      user_id: 'mock-user-id',
      farm_name: 'Ravi Valley Farm',
      latitude: 30.905,
      longitude: 75.86,
      soil_moisture: 54.2,
      temperature: 28.4,
      humidity: 64,
      timestamp: new Date(now - 12 * 60 * 1000).toISOString(),
    },
    {
      id: 'sensor-seed-2',
      user_id: 'mock-user-id',
      farm_name: 'Golden Fields Estate',
      latitude: 30.898,
      longitude: 75.852,
      soil_moisture: 44.8,
      temperature: 29.1,
      humidity: 62,
      timestamp: new Date(now - 24 * 60 * 1000).toISOString(),
    },
    {
      id: 'sensor-seed-3',
      user_id: 'mock-user-id',
      farm_name: 'Sunrise Agro Park',
      latitude: 30.91,
      longitude: 75.865,
      soil_moisture: 62.5,
      temperature: 27.8,
      humidity: 67,
      timestamp: new Date(now - 38 * 60 * 1000).toISOString(),
    },
  ];
  writeJson(KEYS.SENSORS, seeded);
  return seeded;
}

export function simulateLocalSensorReadings(): {
  readings: SensorReadingItem[];
  climate: ClimateState;
} {
  const now = Date.now();
  const generated: SensorReadingItem[] = PUNJAB_FARMS.map((farm, idx) => {
    const soil_moisture = Math.round((32 + Math.random() * 44) * 10) / 10;
    const temperature = Math.round((25.5 + Math.random() * 7.5) * 10) / 10;
    const humidity = Math.round(52 + Math.random() * 28);
    return {
      id: `sensor-${now}-${idx}`,
      user_id: 'mock-user-id',
      farm_name: farm.name,
      latitude: farm.lat + (Math.random() - 0.5) * 0.002,
      longitude: farm.lon + (Math.random() - 0.5) * 0.002,
      soil_moisture,
      temperature,
      humidity,
      timestamp: new Date(now - idx * 60 * 1000).toISOString(),
    };
  });

  writeJson(KEYS.SENSORS, generated);

  const avgTemp =
    Math.round((generated.reduce((s, r) => s + r.temperature, 0) / generated.length) * 10) / 10;
  const avgHumidity = Math.round(
    generated.reduce((s, r) => s + r.humidity, 0) / generated.length
  );
  const avgMoisture = Math.round(
    generated.reduce((s, r) => s + r.soil_moisture, 0) / generated.length
  );

  const climate: ClimateState = {
    temp: avgTemp,
    humidity: avgHumidity,
    soilMoisture: avgMoisture,
    updatedAt: new Date().toISOString(),
  };
  setClimateState(climate);

  // Recalculate sustainability metrics from new sensor readings
  calculateLocalCarbonCredits();

  window.dispatchEvent(new CustomEvent('agropulse:sensors-updated', { detail: generated }));
  return { readings: generated, climate };
}

// Carbon Shield
export function calculateLocalCarbonCredits(): CarbonCreditData {
  const existing = readJson<CarbonCreditData | null>(KEYS.CARBON, null);
  const readings = getLocalSensorReadings();
  const avgSoilMoisture =
    readings.reduce((sum, d) => sum + d.soil_moisture, 0) / Math.max(1, readings.length);

  const waterEfficiency = Math.round(
    Math.max(55, Math.min(98, 100 - Math.abs(52 - avgSoilMoisture) * 1.4))
  );
  const soilHealth = Math.round(Math.max(60, Math.min(96, avgSoilMoisture * 1.45)));
  const sustainabilityScore = Math.round((waterEfficiency + soilHealth) / 2);
  const creditsEarned =
    existing && existing.credits_earned === 0
      ? Number((sustainabilityScore / 12).toFixed(2))
      : Number((sustainabilityScore / 10).toFixed(2));

  const updated: CarbonCreditData = {
    user_id: 'mock-user-id',
    credits_earned: creditsEarned,
    sustainability_score: sustainabilityScore,
    water_efficiency_score: waterEfficiency,
    soil_health_score: soilHealth,
    last_calculated_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  writeJson(KEYS.CARBON, updated);
  return updated;
}

export function exchangeLocalCarbonCredits(credits: number): { success: boolean; amount: number } {
  const amount = Math.round(credits * 100);
  const currentWallet = getWalletBalance();
  setWalletBalance(currentWallet + amount);

  const existing = calculateLocalCarbonCredits();
  writeJson(KEYS.CARBON, {
    ...existing,
    credits_earned: 0,
    updated_at: new Date().toISOString(),
  });

  return { success: true, amount };
}

// Guardian Alerts
export function getLocalAlerts(): GuardianAlertItem[] {
  return readJson<GuardianAlertItem[]>(KEYS.ALERTS, []);
}

export function runLocalGuardianAnalysis(): {
  alerts: GuardianAlertItem[];
  cropHealth: number;
} {
  const climate = getClimateState();
  const now = new Date();
  const expires = new Date(now.getTime() + 48 * 3600 * 1000).toISOString();

  const candidateAlerts: GuardianAlertItem[] = [];

  if (climate.temp >= 31) {
    candidateAlerts.push({
      id: `alert-heat-${Date.now()}`,
      alert_type: 'heat_wave',
      severity: 'high',
      latitude: 30.901,
      longitude: 75.8573,
      area_radius: 5,
      title: 'Heat Stress Advisory',
      description: `Canopy ambient temperature reached ${climate.temp}°C. Schedule early-morning drip irrigation for Sector B2.`,
      affected_farms: 6,
      is_active: true,
      created_at: now.toISOString(),
      expires_at: expires,
    });
  }

  if (climate.soilMoisture < 45) {
    candidateAlerts.push({
      id: `alert-drought-${Date.now() + 1}`,
      alert_type: 'drought',
      severity: 'medium',
      latitude: 30.895,
      longitude: 75.86,
      area_radius: 4,
      title: 'Moisture Deficit Alert',
      description: `Average soil moisture dropped to ${climate.soilMoisture}%. Recommend 25mm irrigation cycle within 18 hours.`,
      affected_farms: 4,
      is_active: true,
      created_at: now.toISOString(),
      expires_at: expires,
    });
  }

  if (climate.humidity > 72 || candidateAlerts.length === 0) {
    candidateAlerts.push({
      id: `alert-pest-${Date.now() + 2}`,
      alert_type: 'pest',
      severity: 'medium',
      latitude: 30.905,
      longitude: 75.86,
      area_radius: 3,
      title: 'Aphid & Fungal Watch',
      description:
        'Satellite NDVI & humidity index show mild pest pressure in Central Sector B2. Apply preventive neem oil spray (5ml/L).',
      affected_farms: 3,
      is_active: true,
      created_at: now.toISOString(),
      expires_at: expires,
    });
  }

  writeJson(KEYS.ALERTS, candidateAlerts);
  const cropHealth = Math.max(76, Math.min(96, Math.round(92 - candidateAlerts.length * 3)));
  return { alerts: candidateAlerts, cropHealth };
}

// AI Advisor
export function generateLocalAIGuidance(
  soilMoisture: number,
  temperature: number,
  humidity: number,
  cropType: string,
  weatherForecast?: string
): { success: boolean; guidance: string } {
  const irrigationAdvice =
    soilMoisture < 38
      ? `Soil moisture is currently low (${soilMoisture}%). Initiate a 30-minute irrigation cycle before 7:00 AM to restore optimal root-zone moisture (50-60%).`
      : soilMoisture > 68
        ? `Soil moisture is high (${soilMoisture}%). Pause irrigation for 48 hours and verify drainage channels to prevent root waterlogging.`
        : `Soil moisture (${soilMoisture}%) is within the optimal target band for ${cropType}. Maintain your current scheduled drip/furrow interval.`;

  const thermalAdvice =
    temperature > 34
      ? `Elevated temperature (${temperature}°C) increases evapotranspiration. Apply light organic mulch between rows to retain topsoil moisture.`
      : `Current temperature (${temperature}°C) supports vigorous tillering and grain filling for ${cropType}.`;

  const diseaseAdvice =
    humidity > 70
      ? `Humidity at ${humidity}% raises fungal & aphid risk (${weatherForecast || 'Monsoon pattern'}). Inspect lower leaf undersides and spray neem oil (5ml/L) preventively.`
      : `Humidity (${humidity}%) is favorable with low fungal pressure. Continue weekly NDVI & Leaf Doctor scans on Sector B2.`;

  const guidance = [
    `1. Irrigation Management: ${irrigationAdvice}`,
    `2. Micro-Climate & Canopy Care: ${thermalAdvice}`,
    `3. Crop Protection: ${diseaseAdvice}`,
    `4. Yield Optimization: Top-dress balanced micronutrients (Zinc + Boron foliar spray) at dusk to lock in the projected +12% yield gain.`,
  ].join('\n\n');

  return { success: true, guidance };
}

// Plant Doctor
export function getLocalPlantDiagnoses(): PlantDiagnosisItem[] {
  return readJson<PlantDiagnosisItem[]>(KEYS.DIAGNOSES, []);
}

export async function analyzeLeafClientSide(imageDataUrl: string): Promise<{
  success: boolean;
  diagnosis: string;
  confidence: string;
}> {
  // Analyze basic RGB pixel statistics from the uploaded leaf image
  const stats = await new Promise<{ greenRatio: number; yellowRatio: number; brownRatio: number }>(
    (resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const size = 64;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ greenRatio: 0.6, yellowRatio: 0.2, brownRatio: 0.1 });
            return;
          }
          ctx.drawImage(img, 0, 0, size, size);
          const { data } = ctx.getImageData(0, 0, size, size);
          let green = 0;
          let yellow = 0;
          let brown = 0;
          const total = size * size;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            if (g > r + 12 && g > b + 12) green++;
            else if (r > 140 && g > 120 && b < 110) yellow++;
            else if (r > g && r > b && r < 180) brown++;
          }
          resolve({
            greenRatio: green / total,
            yellowRatio: yellow / total,
            brownRatio: brown / total,
          });
        } catch {
          resolve({ greenRatio: 0.55, yellowRatio: 0.25, brownRatio: 0.12 });
        }
      };
      img.onerror = () => resolve({ greenRatio: 0.55, yellowRatio: 0.25, brownRatio: 0.12 });
      img.src = imageDataUrl;
    }
  );

  let diagnosisText = '';
  let confidence = '92%';

  if (stats.brownRatio > 0.22) {
    confidence = '94%';
    diagnosisText = `Detected Condition: Early Blight / Leaf Spot (Moderate Severity)\n\nVisual Findings:\n• Necrotic brown lesions detected across ~${Math.round(stats.brownRatio * 100)}% of sampled leaf surface.\n• Typical spore spread accelerates in warm humid conditions.\n\nRecommended Treatment:\n1. Prune and safely discard heavily spotted lower leaves.\n2. Organic Spray: Apply Copper Oxychloride (2.5g/L) or Neem Oil + Trichoderma bio-fungicide every 7 days.\n3. Avoid overhead sprinkler watering in the evening; water directly at root base.\n4. Re-scan after 5 days to verify halt of lesion expansion.`;
  } else if (stats.yellowRatio > 0.26) {
    confidence = '91%';
    diagnosisText = `Detected Condition: Nitrogen Chlorosis / Early Yellow Rust Stress\n\nVisual Findings:\n• Chlorotic yellowing noted across ~${Math.round(stats.yellowRatio * 100)}% of leaf area.\n• Indicates either nitrogen uptake lag or early stripe rust onset.\n\nRecommended Treatment:\n1. Perform a quick soil nitrate check in the affected sector.\n2. Apply foliar Urea (1.5%) + chelated Zinc spray during early morning.\n3. If powdery yellow pustules are visible in stripes, apply Propiconazole (1ml/L).\n4. Maintain steady 50-55% soil moisture for nutrient absorption.`;
  } else if (stats.greenRatio > 0.42) {
    confidence = '96%';
    diagnosisText = `Detected Condition: Healthy Crop Foliage (No Active Disease)\n\nVisual Findings:\n• Strong chlorophyll density (~${Math.round(stats.greenRatio * 100)}% vibrant green index).\n• No fungal lesions, rust pustules, or pest chewing damage detected.\n\nPreventive Care:\n1. Continue regular morning field scouting and weekly NDVI checks.\n2. Maintain balanced irrigation (45-60% soil moisture).\n3. Keep preventive neem oil application on 14-day schedule during monsoon humidity.`;
  } else {
    confidence = '89%';
    diagnosisText = `Detected Condition: Mild Nutrient Stress & Leaf Tip Scorch\n\nVisual Findings:\n• Mixed pigment uniformity detected on uploaded leaf sample.\n• Likely linked to daytime heat stress or potassium imbalance.\n\nRecommended Treatment:\n1. Apply Potassium Sulphate (SOP 1%) foliar spray to strengthen cell walls.\n2. Schedule irrigation before 8:00 AM to lower canopy heat.\n3. Upload a close-up daylight photo if symptoms spread to upper leaves.`;
  }

  const history = getLocalPlantDiagnoses();
  const newItem: PlantDiagnosisItem = {
    id: `diag-${Date.now()}`,
    user_id: 'mock-user-id',
    diagnosis: diagnosisText,
    confidence_level: confidence,
    created_at: new Date().toISOString(),
  };
  writeJson(KEYS.DIAGNOSES, [newItem, ...history].slice(0, 10));

  return { success: true, diagnosis: diagnosisText, confidence };
}

// Market Intelligence
export function getLocalMarketIntelligence(weatherAnomaly = 'Normal conditions') {
  const basePrices = {
    rice: 3480,
    wheat: 2150,
    corn: 1920,
  };

  const lower = weatherAnomaly.toLowerCase();
  let riceTrend = 0.6;
  let wheatTrend = 0.5;
  let cornTrend = 0.4;
  let multiplier = 1;

  if (lower.includes('drought')) {
    riceTrend = 2.6;
    wheatTrend = 1.6;
    cornTrend = 2.1;
    multiplier = 1.07;
  } else if (lower.includes('flood')) {
    riceTrend = 1.9;
    wheatTrend = 1.2;
    cornTrend = 1.5;
    multiplier = 1.05;
  } else if (lower.includes('heat')) {
    riceTrend = 1.3;
    wheatTrend = 2.2;
    cornTrend = 1.8;
    multiplier = 1.06;
  }

  const current_prices = {
    rice: Math.round(basePrices.rice * multiplier),
    wheat: Math.round(basePrices.wheat * multiplier),
    corn: Math.round(basePrices.corn * multiplier),
  };

  const predictions = {
    rice: [] as Array<{ day: number; price: number }>,
    wheat: [] as Array<{ day: number; price: number }>,
    corn: [] as Array<{ day: number; price: number }>,
  };

  for (let day = 1; day <= 7; day++) {
    const wave = 1 + Math.sin(day * 0.9) * 0.004;
    predictions.rice.push({
      day,
      price: Math.round(current_prices.rice * (1 + (riceTrend * day) / 100) * wave),
    });
    predictions.wheat.push({
      day,
      price: Math.round(current_prices.wheat * (1 + (wheatTrend * day) / 100) * wave),
    });
    predictions.corn.push({
      day,
      price: Math.round(current_prices.corn * (1 + (cornTrend * day) / 100) * wave),
    });
  }

  return {
    success: true,
    current_prices,
    predictions,
    weather_context: weatherAnomaly,
  };
}

// Produce Shop
const SEEDED_PRODUCE: ProduceListingItem[] = [
  {
    id: 'prod-1',
    user_id: 'farmer-ravi',
    crop_type: 'Wheat',
    quantity: '25 quintals',
    price_per_unit: 2180,
    total_price: 54500,
    location: 'Ludhiana, Punjab',
    status: 'available',
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prod-2',
    user_id: 'farmer-harpreet',
    crop_type: 'Rice',
    quantity: '15 quintals',
    price_per_unit: 3450,
    total_price: 51750,
    location: 'Amritsar, Punjab',
    status: 'available',
    created_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prod-3',
    user_id: 'farmer-gurpreet',
    crop_type: 'Potato',
    quantity: '12 quintals',
    price_per_unit: 1250,
    total_price: 15000,
    location: 'Jalandhar, Punjab',
    status: 'available',
    created_at: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prod-4',
    user_id: 'farmer-manjit',
    crop_type: 'Tomato',
    quantity: '1 quintal',
    price_per_unit: 1850,
    total_price: 1850,
    location: 'Patiala, Punjab',
    status: 'available',
    created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prod-5',
    user_id: 'farmer-balbir',
    crop_type: 'Onion',
    quantity: '1 quintal',
    price_per_unit: 2100,
    total_price: 2100,
    location: 'Bathinda, Punjab',
    status: 'available',
    created_at: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prod-6',
    user_id: 'farmer-sukhwinder',
    crop_type: 'Corn',
    quantity: '1 quintal',
    price_per_unit: 1920,
    total_price: 1920,
    location: 'Moga, Punjab',
    status: 'available',
    created_at: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
  },
];

export function getLocalProduceListings(): ProduceListingItem[] {
  const existing = readJson<ProduceListingItem[] | null>(KEYS.PRODUCE, null);
  if (existing) return existing.filter((l) => l.status === 'available');
  writeJson(KEYS.PRODUCE, SEEDED_PRODUCE);
  return SEEDED_PRODUCE;
}

export function addLocalProduceListing(
  input: Omit<ProduceListingItem, 'id' | 'created_at' | 'status'>
): ProduceListingItem {
  const all = readJson<ProduceListingItem[]>(KEYS.PRODUCE, SEEDED_PRODUCE);
  const created: ProduceListingItem = {
    ...input,
    id: `prod-${Date.now()}`,
    status: 'available',
    created_at: new Date().toISOString(),
  };
  writeJson(KEYS.PRODUCE, [created, ...all]);
  return created;
}

export function buyLocalProduceListing(id: string): boolean {
  const all = readJson<ProduceListingItem[]>(KEYS.PRODUCE, SEEDED_PRODUCE);
  const updated = all.map((item) =>
    item.id === id ? { ...item, status: 'sold' as const } : item
  );
  writeJson(KEYS.PRODUCE, updated);
  return true;
}

// Seed & Tool Swap
const SEEDED_SWAP: SwapListingItem[] = [
  {
    id: 'swap-1',
    user_id: 'farmer-ravi',
    title: 'HD-2967 Certified Wheat Seeds',
    description: 'High-yield rust-resistant wheat seeds, 96% germination tested at PAU Ludhiana.',
    category: 'seed',
    item_type: 'hybrid',
    quantity: '50 kg bags',
    price_per_unit: 1450,
    is_for_sale: true,
    is_for_rent: false,
    location: 'Ludhiana, Punjab',
    available: true,
    created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
  },
  {
    id: 'swap-2',
    user_id: 'farmer-harpreet',
    title: 'Pusa Basmati 1121 Organic Seeds',
    description: 'Naturally saved organic aromatic basmati rice seed lot, zero chemical treatment.',
    category: 'seed',
    item_type: 'organic',
    quantity: '30 kg',
    price_per_unit: 2200,
    is_for_sale: true,
    is_for_rent: false,
    location: 'Amritsar, Punjab',
    available: true,
    created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
  },
  {
    id: 'swap-3',
    user_id: 'farmer-gurpreet',
    title: '16L Solar Knapsack Sprayer',
    description: 'Dual battery & solar-assisted sprayer with brass mist nozzles. Well maintained.',
    category: 'tool',
    quantity: '2 units',
    price_per_unit: 3200,
    rental_price_per_day: 180,
    is_for_sale: true,
    is_for_rent: true,
    location: 'Jalandhar, Punjab',
    available: true,
    created_at: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
  },
  {
    id: 'swap-4',
    user_id: 'farmer-manjit',
    title: '6-Foot Rotavator / Rotary Tiller',
    description: 'Heavy-duty tractor attachment for rapid seedbed preparation and residue mulching.',
    category: 'equipment',
    quantity: '1 unit',
    rental_price_per_day: 950,
    is_for_sale: false,
    is_for_rent: true,
    location: 'Patiala, Punjab',
    available: true,
    created_at: new Date(Date.now() - 16 * 3600 * 1000).toISOString(),
  },
  {
    id: 'swap-5',
    user_id: 'farmer-balbir',
    title: 'Digital Soil Moisture & pH Probe',
    description: 'Instant 3-in-1 soil moisture, pH, and sunlight meter for precision field checks.',
    category: 'tool',
    quantity: '3 units',
    price_per_unit: 850,
    rental_price_per_day: 80,
    is_for_sale: true,
    is_for_rent: true,
    location: 'Ludhiana, Punjab',
    available: true,
    created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'swap-6',
    user_id: 'farmer-eco',
    title: 'Heirloom Desi Maize Seeds',
    description: 'Drought-tolerant traditional yellow maize variety suited for rainfed fields.',
    category: 'seed',
    item_type: 'heirloom',
    quantity: '20 kg',
    price_per_unit: 1100,
    is_for_sale: true,
    is_for_rent: false,
    location: 'Moga, Punjab',
    available: true,
    created_at: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
  },
];

export function getLocalSwapListings(category?: string): SwapListingItem[] {
  const existing = readJson<SwapListingItem[] | null>(KEYS.SWAP, null);
  const list = existing ?? SEEDED_SWAP;
  if (!existing) writeJson(KEYS.SWAP, SEEDED_SWAP);
  const avail = list.filter((l) => l.available);
  if (category && category !== 'all') {
    return avail.filter((l) => l.category === category);
  }
  return avail;
}

export function addLocalSwapListing(
  input: Omit<SwapListingItem, 'id' | 'created_at' | 'available'>
): SwapListingItem {
  const list = readJson<SwapListingItem[]>(KEYS.SWAP, SEEDED_SWAP);
  const created: SwapListingItem = {
    ...input,
    id: `swap-${Date.now()}`,
    available: true,
    created_at: new Date().toISOString(),
  };
  writeJson(KEYS.SWAP, [created, ...list]);
  return created;
}

export function addLocalSwapRequest(request: Record<string, unknown>) {
  const requests = readJson<Record<string, unknown>[]>(KEYS.SWAP_REQUESTS, []);
  const created = { id: `req-${Date.now()}`, ...request, created_at: new Date().toISOString() };
  writeJson(KEYS.SWAP_REQUESTS, [created, ...requests]);
  return created;
}

// Community Q&A
const SEEDED_COMMUNITY: CommunityPostItem[] = [
  {
    id: 'post-1',
    user_id: 'farmer-singh',
    author_name: 'Farmer Singh',
    title: 'How to control early aphid spots on wheat crop without heavy chemicals?',
    content:
      'I noticed small green aphid clusters on the flag leaves in my North Field Sector B2 over the last 2 days. Looking for organic or low-impact recommendations before spraying.',
    category: 'pest',
    upvotes: 14,
    created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    answers: [
      {
        id: 'ans-1',
        post_id: 'post-1',
        user_id: 'ai-assistant',
        author_name: 'AI Expert',
        is_ai_answer: true,
        upvotes: 11,
        created_at: new Date(Date.now() - 5.9 * 3600 * 1000).toISOString(),
        content:
          '1. **Organic Spray**: Mix 5ml cold-pressed Neem Oil (1500 ppm Azadirachtin) + 2ml liquid soap per liter of water and spray early morning.\n2. **Biological Control**: Encourage ladybird beetles along field bunds.\n3. **Threshold Check**: Spray only if aphid count exceeds 10-15 per tiller; avoid excess nitrogen top-dressing which softens leaf tissue.',
      },
      {
        id: 'ans-2',
        post_id: 'post-1',
        user_id: 'farmer-harpreet',
        author_name: 'Harpreet Gill (Ludhiana)',
        is_ai_answer: false,
        upvotes: 6,
        created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
        content:
          'Neem oil spray worked very well in our village last week. Repeating once after 7 days cleared Sector A2 completely.',
      },
    ],
  },
  {
    id: 'post-2',
    user_id: 'farmer-gurpreet',
    author_name: 'Gurpreet Kaur',
    title: 'Best irrigation interval when soil moisture reads 45-50% in Ludhiana?',
    content:
      'My soil probe shows 48% moisture at 15cm depth and afternoon temperature is around 29°C. Should I irrigate today or wait 3 more days?',
    category: 'irrigation',
    upvotes: 9,
    created_at: new Date(Date.now() - 22 * 3600 * 1000).toISOString(),
    answers: [
      {
        id: 'ans-3',
        post_id: 'post-2',
        user_id: 'ai-assistant',
        author_name: 'AI Expert',
        is_ai_answer: true,
        upvotes: 8,
        created_at: new Date(Date.now() - 21.9 * 3600 * 1000).toISOString(),
        content:
          '48% soil moisture is right inside the healthy band (45-60%). You can safely wait 2-3 days and trigger irrigation when moisture dips near 38-40%, preferably between 6:00 AM and 8:00 AM to cut evaporation losses.',
      },
    ],
  },
];

export function getLocalCommunityPosts(): CommunityPostItem[] {
  const existing = readJson<CommunityPostItem[] | null>(KEYS.COMMUNITY, null);
  if (existing) return existing;
  writeJson(KEYS.COMMUNITY, SEEDED_COMMUNITY);
  return SEEDED_COMMUNITY;
}

export function createLocalCommunityPost(title: string, content: string, category: string): CommunityPostItem {
  const posts = getLocalCommunityPosts();
  const created: CommunityPostItem = {
    id: `post-${Date.now()}`,
    user_id: 'mock-user-id',
    author_name: getSettings().farmerName,
    title,
    content,
    category,
    upvotes: 0,
    created_at: new Date().toISOString(),
    answers: [],
  };
  writeJson(KEYS.COMMUNITY, [created, ...posts]);
  return created;
}

export function addLocalCommunityAnswer(
  postId: string,
  content: string,
  isAiAnswer: boolean,
  authorName?: string
): CommunityPostItem[] {
  const posts = getLocalCommunityPosts();
  const updated = posts.map((post) => {
    if (post.id !== postId) return post;
    const answer: CommunityAnswerItem = {
      id: `ans-${Date.now()}`,
      post_id: postId,
      user_id: isAiAnswer ? 'ai-assistant' : 'mock-user-id',
      author_name: authorName || (isAiAnswer ? 'AI Expert' : getSettings().farmerName),
      content,
      is_ai_answer: isAiAnswer,
      upvotes: 0,
      created_at: new Date().toISOString(),
    };
    return { ...post, answers: [...post.answers, answer] };
  });
  writeJson(KEYS.COMMUNITY, updated);
  return updated;
}

export function upvoteLocalCommunityPost(postId: string): CommunityPostItem[] {
  const posts = getLocalCommunityPosts();
  const updated = posts.map((p) => (p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p));
  writeJson(KEYS.COMMUNITY, updated);
  return updated;
}

// Marketplace Data Streams & Transactions
const SEEDED_DATA_STREAMS: DataStreamItem[] = [
  {
    farmer_id: 'f-1',
    farmer_name: 'Owner of Ravi Valley Farm',
    farm_name: 'Ravi Valley Farm',
    location: { state: 'Punjab', district: 'Ludhiana', latitude: 30.905, longitude: 75.86 },
    available_data: {
      soil_health: true,
      temperature: true,
      humidity: true,
      irrigation: true,
      pest_monitoring: true,
      yield_history: true,
    },
    latest_reading: {
      temperature: 28.4,
      soil_moisture: 54.2,
      humidity: 64,
      timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    },
    data_freshness: 'real-time',
    price_per_request: 6,
    status: 'online',
  },
  {
    farmer_id: 'f-2',
    farmer_name: 'Owner of Golden Fields Estate',
    farm_name: 'Golden Fields Estate',
    location: { state: 'Punjab', district: 'Ludhiana', latitude: 30.898, longitude: 75.852 },
    available_data: {
      soil_health: true,
      temperature: true,
      humidity: true,
      irrigation: false,
      pest_monitoring: true,
      yield_history: false,
    },
    latest_reading: {
      temperature: 29.1,
      soil_moisture: 46.5,
      humidity: 61,
      timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    },
    data_freshness: 'real-time',
    price_per_request: 5,
    status: 'online',
  },
  {
    farmer_id: 'f-3',
    farmer_name: 'Owner of Sunrise Agro Park',
    farm_name: 'Sunrise Agro Park',
    location: { state: 'Punjab', district: 'Ludhiana', latitude: 30.91, longitude: 75.865 },
    available_data: {
      soil_health: true,
      temperature: true,
      humidity: true,
      irrigation: true,
      pest_monitoring: false,
      yield_history: true,
    },
    latest_reading: {
      temperature: 27.9,
      soil_moisture: 61.0,
      humidity: 68,
      timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    },
    data_freshness: 'recent',
    price_per_request: 8,
    status: 'online',
  },
  {
    farmer_id: 'f-4',
    farmer_name: 'Owner of Green Harvest Co-op',
    farm_name: 'Green Harvest Co-op',
    location: { state: 'Punjab', district: 'Ludhiana', latitude: 30.895, longitude: 75.86 },
    available_data: {
      soil_health: true,
      temperature: true,
      humidity: true,
      irrigation: true,
      pest_monitoring: true,
      yield_history: true,
    },
    latest_reading: {
      temperature: 28.8,
      soil_moisture: 51.3,
      humidity: 63,
      timestamp: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
    },
    data_freshness: 'recent',
    price_per_request: 7,
    status: 'online',
  },
  {
    farmer_id: 'f-5',
    farmer_name: 'Owner of Wheat Valley Organics',
    farm_name: 'Wheat Valley Organics',
    location: { state: 'Punjab', district: 'Patiala', latitude: 30.897, longitude: 75.868 },
    available_data: {
      soil_health: true,
      temperature: true,
      humidity: false,
      irrigation: true,
      pest_monitoring: false,
      yield_history: true,
    },
    latest_reading: {
      temperature: 29.4,
      soil_moisture: 43.2,
      humidity: 58,
      timestamp: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
    },
    data_freshness: 'recent',
    price_per_request: 4,
    status: 'offline',
  },
];

const SEEDED_TRANSACTIONS: MarketplaceTransactionItem[] = [
  {
    id: 'tx-1',
    sender_id: 'buyer-coop',
    receiver_id: 'mock-user-id',
    amount: 42,
    data_type: 'Soil Health Data',
    status: 'completed',
    description: 'Weekly NPK & moisture telemetry package',
    created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
  },
  {
    id: 'tx-2',
    sender_id: 'buyer-agrotech',
    receiver_id: 'mock-user-id',
    amount: 28,
    data_type: 'Pest Monitoring Data',
    status: 'completed',
    description: 'Sector B2 aphid alert dataset',
    created_at: new Date(Date.now() - 11 * 3600 * 1000).toISOString(),
  },
  {
    id: 'tx-3',
    sender_id: 'buyer-pau',
    receiver_id: 'mock-user-id',
    amount: 55,
    data_type: 'Irrigation Efficiency',
    status: 'completed',
    description: 'Drip schedule & evapotranspiration log',
    created_at: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
  },
];

export function getLocalMarketplaceData() {
  const streams = readJson<DataStreamItem[] | null>(KEYS.DATA_STREAMS, null) ?? SEEDED_DATA_STREAMS;
  if (!localStorage.getItem(KEYS.DATA_STREAMS)) {
    writeJson(KEYS.DATA_STREAMS, SEEDED_DATA_STREAMS);
  }
  const avgPrice =
    streams.reduce((sum, s) => sum + s.price_per_request, 0) / Math.max(1, streams.length);
  return {
    success: true,
    data_streams: streams,
    marketplace_stats: {
      total_providers: streams.length + 5,
      online_providers: streams.filter((s) => s.status === 'online').length,
      avg_price: Math.round(avgPrice),
      weekly_volume: 4265,
      top_data_type: 'Soil Health',
      demand_index: 'High',
    },
  };
}

export function addLocalDataStream(input: {
  farm_name: string;
  district: string;
  state: string;
  price_per_request: number;
  categories: string[];
}): DataStreamItem {
  const existing = getLocalMarketplaceData().data_streams;
  const climate = getClimateState();
  const created: DataStreamItem = {
    farmer_id: `f-${Date.now()}`,
    farmer_name: getSettings().farmerName,
    farm_name: input.farm_name,
    location: {
      state: input.state,
      district: input.district,
      latitude: 30.901,
      longitude: 75.8573,
    },
    available_data: {
      soil_health: input.categories.includes('Soil Health'),
      temperature: true,
      humidity: true,
      irrigation: input.categories.includes('Irrigation Efficiency'),
      pest_monitoring: input.categories.includes('Pest Monitoring'),
      yield_history: input.categories.includes('Yield History'),
    },
    latest_reading: {
      temperature: climate.temp,
      soil_moisture: climate.soilMoisture,
      humidity: climate.humidity,
      timestamp: new Date().toISOString(),
    },
    data_freshness: 'real-time',
    price_per_request: input.price_per_request,
    status: 'online',
  };
  writeJson(KEYS.DATA_STREAMS, [created, ...existing]);
  window.dispatchEvent(new CustomEvent('agropulse:marketplace-updated'));
  return created;
}

export function getLocalTransactions(): MarketplaceTransactionItem[] {
  const existing = readJson<MarketplaceTransactionItem[] | null>(KEYS.TRANSACTIONS, null);
  if (existing) return existing;
  writeJson(KEYS.TRANSACTIONS, SEEDED_TRANSACTIONS);
  return SEEDED_TRANSACTIONS;
}

export function recordLocalTransaction(
  amount: number,
  dataType: string,
  description: string
): MarketplaceTransactionItem {
  const existing = getLocalTransactions();
  const tx: MarketplaceTransactionItem = {
    id: `tx-${Date.now()}`,
    sender_id: 'mock-user-id',
    receiver_id: 'provider',
    amount,
    data_type: dataType,
    status: 'completed',
    description,
    created_at: new Date().toISOString(),
  };
  writeJson(KEYS.TRANSACTIONS, [tx, ...existing]);
  window.dispatchEvent(new CustomEvent('agropulse:marketplace-updated'));
  return tx;
}

export function resetAllDemoData(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  localStorage.removeItem('insurance_policies');
  localStorage.removeItem('farm_expenses');
  window.dispatchEvent(new CustomEvent('agropulse:wallet-updated', { detail: 2450 }));
  window.dispatchEvent(new CustomEvent('agropulse:marketplace-updated'));
}
