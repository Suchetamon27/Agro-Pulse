import { beforeEach, describe, expect, it } from 'vitest';
import {
  addLocalCommunityAnswer,
  addLocalDataStream,
  addLocalProduceListing,
  addLocalSwapListing,
  addLocalSwapRequest,
  buyLocalProduceListing,
  calculateLocalCarbonCredits,
  createLocalCommunityPost,
  exchangeLocalCarbonCredits,
  generateLocalAIGuidance,
  getClimateState,
  getLocalAlerts,
  getLocalCommunityPosts,
  getLocalMarketplaceData,
  getLocalMarketIntelligence,
  getLocalProduceListings,
  getLocalSensorReadings,
  getLocalSwapListings,
  getLocalTransactions,
  getMarketplaceWallet,
  getSettings,
  getWalletBalance,
  recordLocalTransaction,
  resetAllDemoData,
  runLocalGuardianAnalysis,
  saveSettings,
  setMarketplaceWallet,
  setWalletBalance,
  simulateLocalSensorReadings,
  upvoteLocalCommunityPost,
} from '../agroStore';

describe('agroStore persistence and simulation engine', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes and updates wallet balances safely', () => {
    expect(getWalletBalance()).toBe(2450);
    expect(setWalletBalance(3125.5)).toBe(3125.5);
    expect(getWalletBalance()).toBe(3125.5);
    expect(setWalletBalance(-100)).toBe(0);

    expect(getMarketplaceWallet()).toBe(4265);
    expect(setMarketplaceWallet(3000)).toBe(3000);
    expect(getMarketplaceWallet()).toBe(3000);
  });

  it('simulates local sensor readings and updates climate state', () => {
    const initial = getLocalSensorReadings();
    expect(initial.length).toBeGreaterThanOrEqual(3);

    const { readings, climate } = simulateLocalSensorReadings();
    expect(readings).toHaveLength(6);
    expect(climate.temp).toBeGreaterThan(20);
    expect(climate.humidity).toBeGreaterThan(40);
    expect(climate.soilMoisture).toBeGreaterThan(20);
    expect(getClimateState().temp).toBe(climate.temp);
  });

  it('calculates carbon credits and credits wallet on exchange', () => {
    const credits = calculateLocalCarbonCredits();
    expect(credits.sustainability_score).toBeGreaterThan(0);
    expect(credits.credits_earned).toBeGreaterThan(0);

    const startBalance = getWalletBalance();
    const res = exchangeLocalCarbonCredits(credits.credits_earned);
    expect(res.success).toBe(true);
    expect(getWalletBalance()).toBe(startBalance + res.amount);
  });

  it('generates context-aware AI Advisor guidance across weather extremes', () => {
    const dry = generateLocalAIGuidance(28, 36, 45, 'Wheat', 'Heatwave');
    expect(dry.success).toBe(true);
    expect(dry.guidance).toContain('Soil moisture is currently low');
    expect(dry.guidance).toContain('Elevated temperature');

    const humid = generateLocalAIGuidance(55, 27, 82, 'Rice', 'Monsoon');
    expect(humid.guidance).toContain('fungal & aphid risk');
  });

  it('runs Yield Guardian AI risk analysis and stores active alerts', () => {
    const result = runLocalGuardianAnalysis();
    expect(result.alerts.length).toBeGreaterThan(0);
    expect(result.cropHealth).toBeGreaterThanOrEqual(76);
    expect(getLocalAlerts().length).toBe(result.alerts.length);
  });

  it('models 7-day crop price trends under weather anomaly scenarios', () => {
    const normal = getLocalMarketIntelligence('Normal conditions');
    const drought = getLocalMarketIntelligence('Severe drought predicted');
    expect(drought.current_prices.rice).toBeGreaterThan(normal.current_prices.rice);
    expect(drought.predictions.wheat).toHaveLength(7);
    expect(drought.predictions.corn[6].price).toBeGreaterThan(drought.current_prices.corn);
  });

  it('creates and purchases produce shop listings', () => {
    const initialCount = getLocalProduceListings().length;
    const created = addLocalProduceListing({
      user_id: 'farmer-test',
      crop_type: 'Mustard',
      quantity: '10 quintals',
      price_per_unit: 5200,
      total_price: 52000,
      location: 'Patiala, Punjab',
    });
    expect(getLocalProduceListings()).toHaveLength(initialCount + 1);

    expect(buyLocalProduceListing(created.id)).toBe(true);
    expect(getLocalProduceListings()).toHaveLength(initialCount);
  });

  it('supports Seed & Tool Swap listing creation, filtering, and requests', () => {
    const seeds = getLocalSwapListings('seed');
    expect(seeds.every((s) => s.category === 'seed')).toBe(true);

    const added = addLocalSwapListing({
      user_id: 'farmer-test',
      title: 'Solar Moisture Sensor',
      description: 'Field-ready probe',
      category: 'tool',
      quantity: '1 unit',
      price_per_unit: 1200,
      is_for_sale: true,
      is_for_rent: false,
      location: 'Ludhiana, Punjab',
    });
    expect(getLocalSwapListings('tool').some((i) => i.id === added.id)).toBe(true);

    const req = addLocalSwapRequest({ listing_id: added.id, request_type: 'purchase' });
    expect(req.id).toContain('req-');
  });

  it('manages Community Q&A posts, AI answers, and upvotes', () => {
    const before = getLocalCommunityPosts().length;
    const post = createLocalCommunityPost('Best fertilizer for Wheat?', 'Seeking advice', 'fertilizer');
    expect(getLocalCommunityPosts()).toHaveLength(before + 1);

    const withAnswer = addLocalCommunityAnswer(post.id, 'Use balanced NPK.', true, 'AI Expert');
    const target = withAnswer.find((p) => p.id === post.id);
    expect(target?.answers).toHaveLength(1);
    expect(target?.answers[0].is_ai_answer).toBe(true);

    const upvoted = upvoteLocalCommunityPost(post.id);
    expect(upvoted.find((p) => p.id === post.id)?.upvotes).toBe(1);
  });

  it('publishes marketplace streams, records transactions, and resets settings cleanly', () => {
    const beforeCount = getLocalMarketplaceData().data_streams.length;
    addLocalDataStream({
      farm_name: 'Test Precision Farm',
      district: 'Ludhiana',
      state: 'Punjab',
      price_per_request: 9,
      categories: ['Soil Health'],
    });
    expect(getLocalMarketplaceData().data_streams).toHaveLength(beforeCount + 1);

    const txCount = getLocalTransactions().length;
    recordLocalTransaction(9, 'Soil Health Data', 'Purchased telemetry');
    expect(getLocalTransactions()).toHaveLength(txCount + 1);

    const customSettings = { ...getSettings(), farmerName: 'Harjinder Singh' };
    saveSettings(customSettings);
    expect(getSettings().farmerName).toBe('Harjinder Singh');

    resetAllDemoData();
    expect(getSettings().farmerName).toBe('Farmer Singh');
  });
});
