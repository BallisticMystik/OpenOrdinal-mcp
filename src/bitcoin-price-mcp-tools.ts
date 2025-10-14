/**
 * Bitcoin Price MCP Tools
 * MCP tool definitions and handlers for Bitcoin price data
 */

import { bitcoinPriceAPI, BitcoinPriceData, BitcoinHistoricalData, BitcoinMarketData } from './bitcoin-price-api.js';

export const bitcoinPriceMCPTools = [
  {
    name: 'get_bitcoin_price',
    description: 'Get current Bitcoin price data in specified currency',
    inputSchema: {
      type: 'object',
      properties: {
        currency: {
          type: 'string',
          description: 'Currency code (e.g., usd, eur, gbp, jpy)',
          default: 'usd'
        }
      },
      required: []
    }
  },
  {
    name: 'get_bitcoin_multi_currency_prices',
    description: 'Get Bitcoin prices in multiple currencies',
    inputSchema: {
      type: 'object',
      properties: {
        currencies: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of currency codes',
          default: ['usd', 'eur', 'gbp', 'jpy']
        }
      },
      required: []
    }
  },
  {
    name: 'get_bitcoin_historical_data',
    description: 'Get historical Bitcoin price data',
    inputSchema: {
      type: 'object',
      properties: {
        days: {
          type: 'number',
          description: 'Number of days of historical data (1-365)',
          default: 7,
          minimum: 1,
          maximum: 365
        },
        currency: {
          type: 'string',
          description: 'Currency code',
          default: 'usd'
        }
      },
      required: []
    }
  },
  {
    name: 'get_bitcoin_price_by_date_range',
    description: 'Get Bitcoin price data for specific date range',
    inputSchema: {
      type: 'object',
      properties: {
        from: {
          type: 'string',
          description: 'Start date (YYYY-MM-DD format)',
          pattern: '^\\d{4}-\\d{2}-\\d{2}$'
        },
        to: {
          type: 'string',
          description: 'End date (YYYY-MM-DD format)',
          pattern: '^\\d{4}-\\d{2}-\\d{2}$'
        },
        currency: {
          type: 'string',
          description: 'Currency code',
          default: 'usd'
        }
      },
      required: ['from', 'to']
    }
  },
  {
    name: 'get_global_crypto_market_data',
    description: 'Get global cryptocurrency market data',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    }
  },
  {
    name: 'check_bitcoin_price_alert',
    description: 'Check if Bitcoin price meets alert conditions',
    inputSchema: {
      type: 'object',
      properties: {
        targetPrice: {
          type: 'number',
          description: 'Target price to check against'
        },
        currency: {
          type: 'string',
          description: 'Currency code',
          default: 'usd'
        },
        condition: {
          type: 'string',
          enum: ['above', 'below'],
          description: 'Alert condition',
          default: 'above'
        }
      },
      required: ['targetPrice']
    }
  },
  {
    name: 'get_bitcoin_market_summary',
    description: 'Get comprehensive Bitcoin market summary',
    inputSchema: {
      type: 'object',
      properties: {
        currency: {
          type: 'string',
          description: 'Currency code',
          default: 'usd'
        },
        includeHistorical: {
          type: 'boolean',
          description: 'Include 7-day historical data',
          default: false
        }
      },
      required: []
    }
  }
];

export class BitcoinPriceMCPToolsManager {
  /**
   * Handle Bitcoin price MCP tool calls
   */
  async handleBitcoinPriceTool(toolName: string, args: any): Promise<any> {
    try {
      switch (toolName) {
        case 'get_bitcoin_price':
          return await this.handleGetBitcoinPrice(args);
        
        case 'get_bitcoin_multi_currency_prices':
          return await this.handleGetMultiCurrencyPrices(args);
        
        case 'get_bitcoin_historical_data':
          return await this.handleGetHistoricalData(args);
        
        case 'get_bitcoin_price_by_date_range':
          return await this.handleGetPriceByDateRange(args);
        
        case 'get_global_crypto_market_data':
          return await this.handleGetGlobalMarketData(args);
        
        case 'check_bitcoin_price_alert':
          return await this.handleCheckPriceAlert(args);
        
        case 'get_bitcoin_market_summary':
          return await this.handleGetMarketSummary(args);
        
        default:
          return {
            success: false,
            error: `Unknown Bitcoin price tool: ${toolName}`
          };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private async handleGetBitcoinPrice(args: any) {
    const currency = args.currency || 'usd';
    const result = await bitcoinPriceAPI.getCurrentPrice(currency);
    
    if (result.success && result.data) {
      return {
        success: true,
        data: {
          price: result.data.current_price,
          currency: currency.toUpperCase(),
          change24h: result.data.price_change_24h,
          changePercentage24h: result.data.price_change_percentage_24h,
          marketCap: result.data.market_cap,
          volume24h: result.data.total_volume,
          high24h: result.data.high_24h,
          low24h: result.data.low_24h,
          lastUpdated: result.data.last_updated
        }
      };
    }
    
    return result;
  }

  private async handleGetMultiCurrencyPrices(args: any) {
    const currencies = args.currencies || ['usd', 'eur', 'gbp', 'jpy'];
    const result = await bitcoinPriceAPI.getMultiCurrencyPrices(currencies);
    
    if (result.success && result.data) {
      return {
        success: true,
        data: {
          prices: result.data.current_price,
          currencies: currencies,
          lastUpdated: result.data.last_updated
        }
      };
    }
    
    return result;
  }

  private async handleGetHistoricalData(args: any) {
    const days = args.days || 7;
    const currency = args.currency || 'usd';
    const result = await bitcoinPriceAPI.getHistoricalData(days, currency);
    
    if (result.success && result.data) {
      return {
        success: true,
        data: {
          prices: result.data.prices,
          marketCaps: result.data.market_caps,
          volumes: result.data.total_volumes,
          currency: currency.toUpperCase(),
          days: days,
          dataPoints: result.data.prices.length
        }
      };
    }
    
    return result;
  }

  private async handleGetPriceByDateRange(args: any) {
    const { from, to, currency = 'usd' } = args;
    const result = await bitcoinPriceAPI.getPriceByDateRange(from, to, currency);
    
    if (result.success && result.data) {
      return {
        success: true,
        data: {
          prices: result.data.prices,
          marketCaps: result.data.market_caps,
          volumes: result.data.total_volumes,
          currency: currency.toUpperCase(),
          from: from,
          to: to,
          dataPoints: result.data.prices.length
        }
      };
    }
    
    return result;
  }

  private async handleGetGlobalMarketData(args: any) {
    const result = await bitcoinPriceAPI.getGlobalMarketData();
    
    if (result.success && result.data) {
      return {
        success: true,
        data: {
          totalMarketCap: result.data.total_market_cap,
          totalVolume: result.data.total_volume,
          marketCapPercentage: result.data.market_cap_percentage,
          marketCapChange24h: result.data.market_cap_change_percentage_24h_usd
        }
      };
    }
    
    return result;
  }

  private async handleCheckPriceAlert(args: any) {
    const { targetPrice, currency = 'usd', condition = 'above' } = args;
    const result = await bitcoinPriceAPI.checkPriceAlert(targetPrice, currency, condition);
    
    return {
      success: result.success,
      data: {
        alert: result.alert,
        currentPrice: result.currentPrice,
        targetPrice: targetPrice,
        condition: condition,
        currency: currency.toUpperCase(),
        message: result.message
      }
    };
  }

  private async handleGetMarketSummary(args: any) {
    const { currency = 'usd', includeHistorical = false } = args;
    
    // Get current price data
    const currentPriceResult = await bitcoinPriceAPI.getCurrentPrice(currency);
    
    if (!currentPriceResult.success || !currentPriceResult.data) {
      return currentPriceResult;
    }

    const summary: any = {
      success: true,
      data: {
        current: {
          price: currentPriceResult.data.current_price,
          currency: currency.toUpperCase(),
          change24h: currentPriceResult.data.price_change_24h,
          changePercentage24h: currentPriceResult.data.price_change_percentage_24h,
          marketCap: currentPriceResult.data.market_cap,
          volume24h: currentPriceResult.data.total_volume,
          high24h: currentPriceResult.data.high_24h,
          low24h: currentPriceResult.data.low_24h,
          lastUpdated: currentPriceResult.data.last_updated
        },
        allTimeHigh: {
          price: currentPriceResult.data.ath,
          date: currentPriceResult.data.ath_date,
          changePercentage: currentPriceResult.data.ath_change_percentage
        },
        allTimeLow: {
          price: currentPriceResult.data.atl,
          date: currentPriceResult.data.atl_date,
          changePercentage: currentPriceResult.data.atl_change_percentage
        },
        supply: {
          circulating: currentPriceResult.data.circulating_supply,
          total: currentPriceResult.data.total_supply,
          max: currentPriceResult.data.max_supply
        }
      }
    };

    // Include historical data if requested
    if (includeHistorical) {
      const historicalResult = await bitcoinPriceAPI.getHistoricalData(7, currency);
      if (historicalResult.success && historicalResult.data) {
        summary.data.historical = {
          prices: historicalResult.data.prices,
          marketCaps: historicalResult.data.market_caps,
          volumes: historicalResult.data.total_volumes,
          days: 7
        };
      }
    }

    return summary;
  }
}

export function createBitcoinPriceMCPToolsManager(): BitcoinPriceMCPToolsManager {
  return new BitcoinPriceMCPToolsManager();
}
