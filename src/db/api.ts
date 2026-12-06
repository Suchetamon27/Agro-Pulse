import { supabase } from './supabase';
import {
  analyzeLeafClientSide,
  calculateLocalCarbonCredits,
  exchangeLocalCarbonCredits,
  generateLocalAIGuidance,
  getLocalAlerts,
  getLocalMarketplaceData,
  getLocalMarketIntelligence,
  getLocalPlantDiagnoses,
  getLocalSwapListings,
  getLocalTransactions,
  runLocalGuardianAnalysis,
  simulateLocalSensorReadings,
  addLocalSwapRequest,
} from '@/lib/agroStore';

export interface FarmLocation {
  id: string;
  name: string;
  state: string;
  district: string | null;
  latitude: number;
  longitude: number;
  created_at: string;
}

export interface WeatherData {
  current: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    wind_speed: number;
    uvi: number;
    clouds: number;
    weather: {
      id?: number;
      main?: string;
      description?: string;
      icon?: string;
    };
  };
  hourly: Array<{
    dt: number;
    temp: number;
    humidity: number;
    weather: Array<{ description: string }>;
  }>;
  daily: Array<{
    dt: number;
    temp: { min: number; max: number };
    weather: Array<{ description: string }>;
  }>;
  timezone: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'farmer' | 'buyer';
  phone?: string;
  wallet_balance: number;
  farm_locations?: FarmLocation;
}

export interface SensorData {
  id: string;
  user_id: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  soil_moisture: number;
  temperature: number;
  humidity: number;
}

export interface Alert {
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

export interface Transaction {
  id: string;
  sender_id: string;
  receiver_id: string;
  amount: number;
  data_type: string;
  status: string;
  description: string;
  created_at: string;
}

export const getFarmLocations = async (): Promise<FarmLocation[]> => {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('farm_locations')
        .select('*')
        .order('name');
      if (!error && Array.isArray(data) && data.length > 0) {
        return data;
      }
    } catch {
      // fall back to local defaults
    }
  }
  return [
    {
      id: 'loc-1',
      name: 'Ravi Valley Farm',
      state: 'Punjab',
      district: 'Ludhiana',
      latitude: 30.905,
      longitude: 75.86,
      created_at: new Date().toISOString(),
    },
    {
      id: 'loc-2',
      name: 'Golden Fields Estate',
      state: 'Punjab',
      district: 'Ludhiana',
      latitude: 30.898,
      longitude: 75.852,
      created_at: new Date().toISOString(),
    },
  ];
};

export const getWeatherData = async (lat: number, lon: number): Promise<WeatherData | null> => {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('get-weather', {
        body: { lat, lon },
      });
      if (!error && data?.current) return data;
    } catch {
      // fall through to Open-Meteo / default fallback
    }
  }

  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`
    );
    if (res.ok) {
      const json = await res.json();
      const temp = json?.current?.temperature_2m ?? 28.5;
      const humidity = json?.current?.relative_humidity_2m ?? 65;
      const wind = json?.current?.wind_speed_10m ?? 8;
      return {
        current: {
          temp,
          feels_like: temp + 1,
          humidity,
          pressure: 1012,
          wind_speed: wind,
          uvi: 6,
          clouds: 25,
          weather: { main: 'Clear', description: 'Optimal crop sunlight' },
        },
        hourly: [],
        daily: [],
        timezone: 'Asia/Kolkata',
      };
    }
  } catch {
    // offline or blocked network; fall back silently
  }

  return {
    current: {
      temp: 28.5,
      feels_like: 29.5,
      humidity: 65,
      pressure: 1012,
      wind_speed: 8,
      uvi: 6,
      clouds: 20,
      weather: { main: 'Clear', description: 'Optimal sunlight' },
    },
    hourly: [],
    daily: [],
    timezone: 'Asia/Kolkata',
  };
};

export const analyzeGuardianData = async (
  latitude: number,
  longitude: number,
  radius: number = 10
) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('api-guardian', {
        body: { latitude, longitude, radius },
      });
      if (!error && data) return data;
    } catch {
      // fallback below
    }
  }
  return runLocalGuardianAnalysis();
};

export const getMarketplaceData = async (_limit: number = 10) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('api-marketplace', {
        method: 'GET',
      });
      if (!error && data?.data_streams?.length) return data;
    } catch {
      // fallback below
    }
  }
  return getLocalMarketplaceData();
};

export const getCurrentUser = (): User | null => {
  try {
    const userStr = localStorage.getItem('agropulse_user');
    return userStr ? JSON.parse(userStr) : null;
  } catch {
    return null;
  }
};

export const logoutUser = () => {
  localStorage.removeItem('agropulse_token');
  localStorage.removeItem('agropulse_user');
};

export const getActiveAlerts = async (): Promise<Alert[]> => {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .eq('is_active', true)
        .gte('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(10);
      if (!error && Array.isArray(data) && data.length > 0) return data;
    } catch {
      // fallback below
    }
  }
  return getLocalAlerts();
};

export const getRecentTransactions = async (userId?: string): Promise<Transaction[]> => {
  if (supabase) {
    try {
      let query = supabase
        .from('transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
      if (userId) {
        query = query.or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);
      }
      const { data, error } = await query;
      if (!error && Array.isArray(data) && data.length > 0) return data;
    } catch {
      // fallback below
    }
  }
  return getLocalTransactions();
};

export const getAIGuidance = async (
  soilMoisture: number,
  temperature: number,
  humidity: number,
  cropType: string,
  weatherForecast?: string
) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('ai-advisor', {
        body: { soilMoisture, temperature, humidity, cropType, weatherForecast },
      });
      if (!error && data?.success) return data;
    } catch {
      // fallback below
    }
  }
  await new Promise((r) => setTimeout(r, 450));
  return generateLocalAIGuidance(soilMoisture, temperature, humidity, cropType, weatherForecast);
};

export const simulateSensor = async (userId: string, farmLocationId?: string) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('simulate-sensor', {
        body: { userId, farmLocationId },
      });
      if (!error && data) return data;
    } catch {
      // fallback below
    }
  }
  return simulateLocalSensorReadings();
};

export const analyzePlantImage = async (
  imageBase64OrDataUrl: string,
  userId: string
): Promise<{ success: boolean; diagnosis: string; confidence?: string } | null> => {
  const base64Only = imageBase64OrDataUrl.includes(',')
    ? imageBase64OrDataUrl.split(',')[1]
    : imageBase64OrDataUrl;
  const fullDataUrl = imageBase64OrDataUrl.includes(',')
    ? imageBase64OrDataUrl
    : `data:image/jpeg;base64,${imageBase64OrDataUrl}`;

  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('plant-doctor', {
        body: { imageBase64: base64Only, userId },
      });
      if (!error && data?.success) return data;
    } catch {
      // fallback below
    }
  }
  await new Promise((r) => setTimeout(r, 700));
  return analyzeLeafClientSide(fullDataUrl);
};

export const getPlantDiagnosisHistory = async (userId?: string) => {
  if (supabase) {
    try {
      let query = supabase
        .from('plant_diagnoses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (!error && Array.isArray(data) && data.length > 0) return data;
    } catch {
      // fallback below
    }
  }
  return getLocalPlantDiagnoses();
};

export const getMarketIntelligence = async (weatherAnomaly?: string) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('market-intelligence', {
        body: { weatherAnomaly },
      });
      if (!error && data?.current_prices) return data;
    } catch {
      // fallback below
    }
  }
  return getLocalMarketIntelligence(weatherAnomaly);
};

export const calculateCarbonCredits = async (userId: string) => {
  if (supabase) {
    try {
      const { data: sensorData } = await supabase
        .from('sensor_data')
        .select('*')
        .eq('user_id', userId)
        .order('timestamp', { ascending: false })
        .limit(10);
      if (sensorData && sensorData.length > 0) {
        const avgSoilMoisture =
          sensorData.reduce((sum, d) => sum + parseFloat(d.soil_moisture.toString()), 0) /
          sensorData.length;
        const waterEfficiency = Math.max(0, Math.min(100, 100 - Math.abs(50 - avgSoilMoisture) * 2));
        const soilHealth = Math.max(0, Math.min(100, avgSoilMoisture * 1.5));
        const sustainabilityScore = Math.round((waterEfficiency + soilHealth) / 2);
        return {
          user_id: userId,
          credits_earned: sustainabilityScore / 10,
          sustainability_score: sustainabilityScore,
          water_efficiency_score: Math.round(waterEfficiency),
          soil_health_score: Math.round(soilHealth),
          last_calculated_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      }
    } catch {
      // fallback below
    }
  }
  return calculateLocalCarbonCredits();
};

export const exchangeCarbonCredits = async (_userId: string, credits: number) => {
  return exchangeLocalCarbonCredits(credits);
};

export const getListings = async (category?: string) => {
  if (supabase) {
    try {
      let query = supabase
        .from('listings')
        .select('*')
        .eq('available', true)
        .order('created_at', { ascending: false });
      if (category) query = query.eq('category', category);
      const { data, error } = await query;
      if (!error && Array.isArray(data) && data.length > 0) return data;
    } catch {
      // fallback below
    }
  }
  return getLocalSwapListings(category);
};

export const createListingRequest = async (request: Record<string, unknown>) => {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('listing_requests')
        .insert(request)
        .select()
        .single();
      if (!error && data) return data;
    } catch {
      // fallback below
    }
  }
  return addLocalSwapRequest(request);
};
