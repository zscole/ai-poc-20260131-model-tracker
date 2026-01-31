'use client';

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface TokenData {
  name?: string;
  symbol?: string;
  price?: number;
  marketCap?: number;
  volume24h?: number;
  priceChange24h?: number;
  lastUpdated?: string;
  supply?: number;
  decimals?: number;
}

interface JupiterPriceData {
  data?: {
    [key: string]: {
      id: string;
      mintSymbol: string;
      vsToken: string;
      vsTokenSymbol: string;
      price: number;
    };
  };
}

const TOKEN_ADDRESS = 'HXU8HiXKeMBTZ9QCSxWrdGySBhbHeJLhGbY6b4z6BAGS';

export default function TokenTracker() {
  const [tokenData, setTokenData] = useState<TokenData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchTokenData = useCallback(async () => {
    try {
      setError(null);
      
      // Try Jupiter API first
      try {
        const jupiterResponse = await axios.get<JupiterPriceData>(
          `https://price.jup.ag/v4/price?ids=${TOKEN_ADDRESS}`,
          { timeout: 10000 }
        );

        if (jupiterResponse.data?.data?.[TOKEN_ADDRESS]) {
          const jupiterData = jupiterResponse.data.data[TOKEN_ADDRESS];
          setTokenData({
            symbol: jupiterData.mintSymbol || 'GRU',
            name: '$GRU Token',
            price: jupiterData.price,
            lastUpdated: new Date().toISOString(),
          });
          setLastRefresh(new Date());
          setLoading(false);
          return;
        }
      } catch (jupiterError) {
        console.warn('Jupiter API failed:', jupiterError);
      }

      // Fallback: Try to get basic token info from Solana RPC
      try {
        const response = await axios.post(
          'https://api.mainnet-beta.solana.com',
          {
            jsonrpc: '2.0',
            id: 1,
            method: 'getAccountInfo',
            params: [
              TOKEN_ADDRESS,
              {
                encoding: 'jsonParsed',
              },
            ],
          },
          { timeout: 10000 }
        );

        if (response.data?.result?.value) {
          setTokenData({
            symbol: 'GRU',
            name: '$GRU Token',
            price: null,
            lastUpdated: new Date().toISOString(),
          });
          setLastRefresh(new Date());
        } else {
          throw new Error('Token not found');
        }
      } catch (rpcError) {
        console.warn('Solana RPC failed:', rpcError);
        throw new Error('Unable to fetch token data from any source');
      }

    } catch (err) {
      console.error('Error fetching token data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch token data');
      // Set basic token info even on error
      setTokenData({
        symbol: 'GRU',
        name: '$GRU Token',
        price: null,
        lastUpdated: null,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTokenData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchTokenData, 30000);
    
    return () => clearInterval(interval);
  }, [fetchTokenData]);

  const formatPrice = (price: number | null | undefined) => {
    if (price === null || price === undefined) return 'N/A';
    if (price < 0.000001) return price.toExponential(4);
    if (price < 0.01) return price.toFixed(8);
    if (price < 1) return price.toFixed(6);
    return price.toFixed(4);
  };

  const formatMarketCap = (marketCap: number | null | undefined) => {
    if (!marketCap) return 'N/A';
    if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(2)}B`;
    if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(2)}M`;
    if (marketCap >= 1e3) return `$${(marketCap / 1e3).toFixed(2)}K`;
    return `$${marketCap.toFixed(2)}`;
  };

  const getPriceChangeColor = (change: number | null | undefined) => {
    if (!change) return 'text-gray-400';
    return change >= 0 ? 'text-green-400' : 'text-red-400';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            $GRU Token Tracker
          </h1>
          <p className="text-gray-300 text-lg">
            Real-time price tracking for $GRU on Solana
          </p>
        </div>

        {/* Token Address */}
        <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-2">Contract Address</h2>
          <div className="bg-black/20 rounded-lg p-3 font-mono text-sm break-all">
            <span className="text-yellow-300">{TOKEN_ADDRESS}</span>
            <button
              onClick={() => navigator.clipboard.writeText(TOKEN_ADDRESS)}
              className="ml-2 text-blue-400 hover:text-blue-300 text-xs"
              title="Copy to clipboard"
            >
              📋
            </button>
          </div>
        </div>

        {/* Main Price Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-6 text-center">
          {loading ? (
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300/20 rounded w-32 mx-auto mb-4"></div>
              <div className="h-16 bg-gray-300/20 rounded w-48 mx-auto mb-2"></div>
              <div className="h-4 bg-gray-300/20 rounded w-24 mx-auto"></div>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-white mb-2">
                {tokenData.name || '$GRU Token'}
              </h2>
              <div className="text-5xl md:text-7xl font-bold text-white mb-4">
                ${formatPrice(tokenData.price)}
              </div>
              {tokenData.priceChange24h !== undefined && (
                <div className={`text-xl ${getPriceChangeColor(tokenData.priceChange24h)}`}>
                  {tokenData.priceChange24h >= 0 ? '+' : ''}
                  {tokenData.priceChange24h?.toFixed(2)}%
                  <span className="text-gray-400 text-sm ml-2">24h</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6">
            <h3 className="text-gray-300 text-sm font-medium mb-2">Symbol</h3>
            <p className="text-2xl font-bold text-white">
              {tokenData.symbol || 'GRU'}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6">
            <h3 className="text-gray-300 text-sm font-medium mb-2">Market Cap</h3>
            <p className="text-2xl font-bold text-white">
              {formatMarketCap(tokenData.marketCap)}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6">
            <h3 className="text-gray-300 text-sm font-medium mb-2">24h Volume</h3>
            <p className="text-2xl font-bold text-white">
              {tokenData.volume24h ? formatMarketCap(tokenData.volume24h) : 'N/A'}
            </p>
          </div>
        </div>

        {/* Status Bar */}
        <div className="bg-white/10 backdrop-blur-lg rounded-lg p-4 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-300">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${error ? 'bg-red-400' : 'bg-green-400'}`}></div>
              <span>{error ? 'Offline' : 'Live'}</span>
            </div>
            {tokenData.lastUpdated && (
              <div>
                Last updated: {new Date(tokenData.lastUpdated).toLocaleTimeString()}
              </div>
            )}
          </div>
          <button
            onClick={fetchTokenData}
            disabled={loading}
            className="mt-2 sm:mt-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg text-white text-sm font-medium transition-colors"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {error && (
          <div className="mt-4 bg-red-900/50 border border-red-500/50 rounded-lg p-4 text-red-200">
            <strong>Error:</strong> {error}
            <p className="text-sm mt-1">
              Having trouble fetching live data. The token information may be limited.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8 text-gray-400 text-sm">
          <p>Auto-refreshes every 30 seconds</p>
          <p className="mt-2">
            Data sourced from Jupiter API and Solana RPC
          </p>
        </div>
      </div>
    </div>
  );
}