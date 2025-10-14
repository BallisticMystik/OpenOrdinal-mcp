/**
 * Bitcoin Price API Integration
 * Provides real-time Bitcoin price data using CoinGecko API
 */

export interface BitcoinPriceData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number;
  max_supply: number;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  roi: null | {
    times: number;
    currency: string;
    percentage: number;
  };
  last_updated: string;
}

export interface BitcoinPriceResponse {
  success: boolean;
  data?: BitcoinPriceData;
  error?: string;
  timestamp: number;
}

export interface BitcoinHistoricalData {
  prices: [number, number][]; // [timestamp, price]
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

export interface BitcoinHistoricalResponse {
  success: boolean;
  data?: BitcoinHistoricalData;
  error?: string;
  timestamp: number;
}

export interface BitcoinMarketData {
  success: boolean;
  data?: {
    total_market_cap: { [currency: string]: number };
    total_volume: { [currency: string]: number };
    market_cap_percentage: { [currency: string]: number };
    market_cap_change_percentage_24h_usd: number;
  };
  error?: string;
  timestamp: number;
}

export class BitcoinPriceAPI {
  private baseUrl = 'https://api.coingecko.com/api/v3';
  private timeout = 10000; // 10 seconds

  /**
   * Get current Bitcoin price data
   */
  async getCurrentPrice(currency: string = 'usd'): Promise<BitcoinPriceResponse> {
    try {
      const response = await fetch(
        `${this.baseUrl}/coins/bitcoin?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'OpenOrdinalMCP/1.0'
          },
          signal: AbortSignal.timeout(this.timeout)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: {
          id: data.id,
          symbol: data.symbol,
          name: data.name,
          current_price: data.market_data.current_price[currency.toLowerCase()],
          currency: currency.toUpperCase(),
          market_cap: data.market_data.market_cap[currency.toLowerCase()],
          market_cap_rank: data.market_data.market_cap_rank,
          fully_diluted_valuation: data.market_data.fully_diluted_valuation[currency.toLowerCase()],
          total_volume: data.market_data.total_volume[currency.toLowerCase()],
          high_24h: data.market_data.high_24h[currency.toLowerCase()],
          low_24h: data.market_data.low_24h[currency.toLowerCase()],
          price_change_24h: data.market_data.price_change_24h,
          price_change_percentage_24h: data.market_data.price_change_percentage_24h,
          market_cap_change_24h: data.market_data.market_cap_change_24h,
          market_cap_change_percentage_24h: data.market_data.market_cap_change_percentage_24h,
          circulating_supply: data.market_data.circulating_supply,
          total_supply: data.market_data.total_supply,
          max_supply: data.market_data.max_supply,
          ath: data.market_data.ath[currency.toLowerCase()],
          ath_change_percentage: data.market_data.ath_change_percentage[currency.toLowerCase()],
          ath_date: data.market_data.ath_date[currency.toLowerCase()],
          atl: data.market_data.atl[currency.toLowerCase()],
          atl_change_percentage: data.market_data.atl_change_percentage[currency.toLowerCase()],
          atl_date: data.market_data.atl_date[currency.toLowerCase()],
          roi: data.market_data.roi,
          last_updated: data.market_data.last_updated
        },
        timestamp: Date.now()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: Date.now()
      };
    }
  }

  /**
   * Get Bitcoin price in multiple currencies
   */
  async getMultiCurrencyPrices(currencies: string[] = ['usd', 'eur', 'gbp', 'jpy']): Promise<BitcoinPriceResponse> {
    try {
      const currencyString = currencies.join(',');
      const response = await fetch(
        `${this.baseUrl}/simple/price?ids=bitcoin&vs_currencies=${currencyString}&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true&include_last_updated_at=true`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'OpenOrdinalMCP/1.0'
          },
          signal: AbortSignal.timeout(this.timeout)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: {
          id: 'bitcoin',
          symbol: 'btc',
          name: 'Bitcoin',
          current_price: data.bitcoin,
          market_cap: data.bitcoin,
          market_cap_rank: 1,
          fully_diluted_valuation: 0,
          total_volume: data.bitcoin,
          high_24h: 0,
          low_24h: 0,
          price_change_24h: 0,
          price_change_percentage_24h: 0,
          market_cap_change_24h: 0,
          market_cap_change_percentage_24h: 0,
          circulating_supply: 0,
          total_supply: 0,
          max_supply: 0,
          ath: 0,
          ath_change_percentage: 0,
          ath_date: '',
          atl: 0,
          atl_change_percentage: 0,
          atl_date: '',
          roi: null,
          last_updated: new Date().toISOString()
        },
        timestamp: Date.now()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: Date.now()
      };
    }
  }

  /**
   * Get historical Bitcoin price data
   */
  async getHistoricalData(
    days: number = 7,
    currency: string = 'usd'
  ): Promise<BitcoinHistoricalResponse> {
    try {
      const response = await fetch(
        `${this.baseUrl}/coins/bitcoin/market_chart?vs_currency=${currency}&days=${days}&interval=${days <= 1 ? 'hourly' : 'daily'}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'OpenOrdinalMCP/1.0'
          },
          signal: AbortSignal.timeout(this.timeout)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: {
          prices: data.prices,
          market_caps: data.market_caps,
          total_volumes: data.total_volumes
        },
        timestamp: Date.now()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: Date.now()
      };
    }
  }

  /**
   * Get global cryptocurrency market data
   */
  async getGlobalMarketData(): Promise<BitcoinMarketData> {
    try {
      const response = await fetch(
        `${this.baseUrl}/global`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'OpenOrdinalMCP/1.0'
          },
          signal: AbortSignal.timeout(this.timeout)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: data.data,
        timestamp: Date.now()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: Date.now()
      };
    }
  }

  /**
   * Get Bitcoin price with specific date range
   */
  async getPriceByDateRange(
    from: string,
    to: string,
    currency: string = 'usd'
  ): Promise<BitcoinHistoricalResponse> {
    try {
      const fromTimestamp = Math.floor(new Date(from).getTime() / 1000);
      const toTimestamp = Math.floor(new Date(to).getTime() / 1000);
      
      const response = await fetch(
        `${this.baseUrl}/coins/bitcoin/market_chart/range?vs_currency=${currency}&from=${fromTimestamp}&to=${toTimestamp}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'OpenOrdinalMCP/1.0'
          },
          signal: AbortSignal.timeout(this.timeout)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: {
          prices: data.prices,
          market_caps: data.market_caps,
          total_volumes: data.total_volumes
        },
        timestamp: Date.now()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: Date.now()
      };
    }
  }

  /**
   * Get Bitcoin price alerts (price thresholds)
   */
  async checkPriceAlert(
    targetPrice: number,
    currency: string = 'usd',
    condition: 'above' | 'below' = 'above'
  ): Promise<{ success: boolean; alert: boolean; currentPrice: number; message: string }> {
    try {
      const priceData = await this.getCurrentPrice(currency);
      
      if (!priceData.success || !priceData.data) {
        return {
          success: false,
          alert: false,
          currentPrice: 0,
          message: 'Failed to fetch price data'
        };
      }

      const currentPrice = priceData.data.current_price;
      const alert = condition === 'above' ? currentPrice >= targetPrice : currentPrice <= targetPrice;
      
      return {
        success: true,
        alert,
        currentPrice,
        message: alert 
          ? `Bitcoin price is ${condition} target price of ${targetPrice} ${currency.toUpperCase()}`
          : `Bitcoin price is not ${condition} target price of ${targetPrice} ${currency.toUpperCase()}`
      };
    } catch (error) {
      return {
        success: false,
        alert: false,
        currentPrice: 0,
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}

// Export singleton instance
export const bitcoinPriceAPI = new BitcoinPriceAPI();
