/**
 * Bitcoin Price API Tests
 * Tests for Bitcoin price data integration
 */

import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { bitcoinPriceAPI, BitcoinPriceData } from '../src/bitcoin-price-api.js';

// Mock fetch for testing
const mockFetch = (response: any, ok: boolean = true) => {
  return Promise.resolve({
    ok,
    json: () => Promise.resolve(response),
    status: ok ? 200 : 400,
    statusText: ok ? 'OK' : 'Bad Request'
  });
};

describe('Bitcoin Price API', () => {
  let originalFetch: typeof global.fetch;

  beforeEach(() => {
    originalFetch = global.fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  describe('getCurrentPrice', () => {
    it('should get current Bitcoin price in USD', async () => {
      const mockResponse = {
        id: 'bitcoin',
        symbol: 'btc',
        name: 'Bitcoin',
        market_data: {
          current_price: { usd: 50000 },
          market_cap: { usd: 1000000000000 },
          market_cap_rank: 1,
          fully_diluted_valuation: { usd: 1050000000000 },
          total_volume: { usd: 20000000000 },
          high_24h: { usd: 51000 },
          low_24h: { usd: 49000 },
          price_change_24h: 1000,
          price_change_percentage_24h: 2.0,
          market_cap_change_24h: 20000000000,
          market_cap_change_percentage_24h: 2.0,
          circulating_supply: 20000000,
          total_supply: 20000000,
          max_supply: 21000000,
          ath: { usd: 69000 },
          ath_change_percentage: { usd: -27.5 },
          ath_date: { usd: '2021-11-10T14:24:11.849Z' },
          atl: { usd: 67.81 },
          atl_change_percentage: { usd: 73650.0 },
          atl_date: { usd: '2013-07-06T00:00:00.000Z' },
          roi: null,
          last_updated: '2024-01-01T00:00:00.000Z'
        }
      };

      (global.fetch as any) = () => mockFetch(mockResponse);

      const result = await bitcoinPriceAPI.getCurrentPrice('usd');

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.current_price).toBe(50000);
      expect(result.data?.currency).toBe('USD');
    });

    it('should handle API errors gracefully', async () => {
      (global.fetch as any) = () => mockFetch({}, false);

      const result = await bitcoinPriceAPI.getCurrentPrice('usd');

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should handle network errors', async () => {
      (global.fetch as any) = () => Promise.reject(new Error('Network error'));

      const result = await bitcoinPriceAPI.getCurrentPrice('usd');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
    });
  });

  describe('getMultiCurrencyPrices', () => {
    it('should get Bitcoin prices in multiple currencies', async () => {
      const mockResponse = {
        bitcoin: {
          usd: 50000,
          eur: 45000,
          gbp: 40000,
          jpy: 7000000
        }
      };

      (global.fetch as any) = () => mockFetch(mockResponse);

      const result = await bitcoinPriceAPI.getMultiCurrencyPrices(['usd', 'eur', 'gbp', 'jpy']);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
    });

    it('should handle API errors', async () => {
      (global.fetch as any) = () => mockFetch({}, false);

      const result = await bitcoinPriceAPI.getMultiCurrencyPrices(['usd', 'eur']);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('getHistoricalData', () => {
    it('should get historical Bitcoin price data', async () => {
      const mockResponse = {
        prices: [
          [1640995200000, 47000],
          [1641081600000, 48000],
          [1641168000000, 49000]
        ],
        market_caps: [
          [1640995200000, 900000000000],
          [1641081600000, 920000000000],
          [1641168000000, 940000000000]
        ],
        total_volumes: [
          [1640995200000, 20000000000],
          [1641081600000, 22000000000],
          [1641168000000, 24000000000]
        ]
      };

      (global.fetch as any) = () => mockFetch(mockResponse);

      const result = await bitcoinPriceAPI.getHistoricalData(7, 'usd');

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.prices).toHaveLength(3);
    });

    it('should handle API errors', async () => {
      (global.fetch as any) = () => mockFetch({}, false);

      const result = await bitcoinPriceAPI.getHistoricalData(7, 'usd');

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('getGlobalMarketData', () => {
    it('should get global cryptocurrency market data', async () => {
      const mockResponse = {
        data: {
          total_market_cap: { usd: 2000000000000 },
          total_volume: { usd: 100000000000 },
          market_cap_percentage: { bitcoin: 40.0 },
          market_cap_change_percentage_24h_usd: 2.5
        }
      };

      (global.fetch as any) = () => mockFetch(mockResponse);

      const result = await bitcoinPriceAPI.getGlobalMarketData();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
    });

    it('should handle API errors', async () => {
      (global.fetch as any) = () => mockFetch({}, false);

      const result = await bitcoinPriceAPI.getGlobalMarketData();

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('getPriceByDateRange', () => {
    it('should get Bitcoin price data for date range', async () => {
      const mockResponse = {
        prices: [
          [1640995200000, 47000],
          [1641081600000, 48000]
        ],
        market_caps: [
          [1640995200000, 900000000000],
          [1641081600000, 920000000000]
        ],
        total_volumes: [
          [1640995200000, 20000000000],
          [1641081600000, 22000000000]
        ]
      };

      (global.fetch as any) = () => mockFetch(mockResponse);

      const result = await bitcoinPriceAPI.getPriceByDateRange('2024-01-01', '2024-01-02', 'usd');

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.prices).toHaveLength(2);
    });

    it('should handle API errors', async () => {
      (global.fetch as any) = () => mockFetch({}, false);

      const result = await bitcoinPriceAPI.getPriceByDateRange('2024-01-01', '2024-01-02', 'usd');

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('checkPriceAlert', () => {
    it('should check if Bitcoin price is above target', async () => {
      const mockResponse = {
        id: 'bitcoin',
        symbol: 'btc',
        name: 'Bitcoin',
        market_data: {
          current_price: { usd: 50000 },
          market_cap: { usd: 1000000000000 },
          market_cap_rank: 1,
          fully_diluted_valuation: { usd: 1050000000000 },
          total_volume: { usd: 20000000000 },
          high_24h: { usd: 51000 },
          low_24h: { usd: 49000 },
          price_change_24h: 1000,
          price_change_percentage_24h: 2.0,
          market_cap_change_24h: 20000000000,
          market_cap_change_percentage_24h: 2.0,
          circulating_supply: 20000000,
          total_supply: 20000000,
          max_supply: 21000000,
          ath: { usd: 69000 },
          ath_change_percentage: { usd: -27.5 },
          ath_date: { usd: '2021-11-10T14:24:11.849Z' },
          atl: { usd: 67.81 },
          atl_change_percentage: { usd: 73650.0 },
          atl_date: { usd: '2013-07-06T00:00:00.000Z' },
          roi: null,
          last_updated: '2024-01-01T00:00:00.000Z'
        }
      };

      (global.fetch as any) = () => mockFetch(mockResponse);

      const result = await bitcoinPriceAPI.checkPriceAlert(45000, 'usd', 'above');

      expect(result.success).toBe(true);
      expect(result.alert).toBe(true);
      expect(result.currentPrice).toBe(50000);
    });

    it('should check if Bitcoin price is below target', async () => {
      const mockResponse = {
        id: 'bitcoin',
        symbol: 'btc',
        name: 'Bitcoin',
        market_data: {
          current_price: { usd: 40000 },
          market_cap: { usd: 800000000000 },
          market_cap_rank: 1,
          fully_diluted_valuation: { usd: 840000000000 },
          total_volume: { usd: 15000000000 },
          high_24h: { usd: 41000 },
          low_24h: { usd: 39000 },
          price_change_24h: -1000,
          price_change_percentage_24h: -2.5,
          market_cap_change_24h: -20000000000,
          market_cap_change_percentage_24h: -2.5,
          circulating_supply: 20000000,
          total_supply: 20000000,
          max_supply: 21000000,
          ath: { usd: 69000 },
          ath_change_percentage: { usd: -42.0 },
          ath_date: { usd: '2021-11-10T14:24:11.849Z' },
          atl: { usd: 67.81 },
          atl_change_percentage: { usd: 58900.0 },
          atl_date: { usd: '2013-07-06T00:00:00.000Z' },
          roi: null,
          last_updated: '2024-01-01T00:00:00.000Z'
        }
      };

      (global.fetch as any) = () => mockFetch(mockResponse);

      const result = await bitcoinPriceAPI.checkPriceAlert(45000, 'usd', 'below');

      expect(result.success).toBe(true);
      expect(result.alert).toBe(true);
      expect(result.currentPrice).toBe(40000);
    });

    it('should handle API errors', async () => {
      (global.fetch as any) = () => mockFetch({}, false);

      const result = await bitcoinPriceAPI.checkPriceAlert(45000, 'usd', 'above');

      expect(result.success).toBe(false);
      expect(result.alert).toBe(false);
    });
  });
});
