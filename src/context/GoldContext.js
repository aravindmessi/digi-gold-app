import React, { createContext, useState, useContext, useEffect } from 'react';
import { goldAPI } from '../services/api';

const GoldContext = createContext();

export const useGold = () => {
  const context = useContext(GoldContext);
  if (!context) {
    throw new Error('useGold must be used within GoldProvider');
  }
  return context;
};

export const GoldProvider = ({ children }) => {
  const [goldPrice, setGoldPrice] = useState(null);

  const [portfolio, setPortfolio] = useState({
    totalGold: 0,
    totalValue: 0,
    totalInvested: 0,
    profitLoss: 0,
    profitLossPercentage: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [priceHistory, setPriceHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  /* =========================
     FETCH GOLD PRICE
  ========================= */
  const fetchGoldPrice = async () => {
    try {
      setLoading(true);
      const data = await goldAPI.getCurrentPrice();

      setGoldPrice({
        price: data?.price || 0,
        change: data?.change || 0,
        changePercent: data?.changePercent || 0,
      });
    } catch (err) {
      console.log('Error fetching gold price:', err);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     FETCH PRICE HISTORY
  ========================= */
  const fetchPriceHistory = async (period = '1D') => {
    try {
      setLoading(true);
      const data = await goldAPI.getPriceHistory(period);

      // backend returns { data: [...] }
      const history = data?.data || [];

      setPriceHistory(Array.isArray(history) ? history : []);
    } catch (err) {
      console.log('Error fetching price history:', err);
      setPriceHistory([]);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     FETCH PORTFOLIO
  ========================= */
  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const data = await goldAPI.getPortfolio();

      setPortfolio({
        totalGold: data?.totalGold || 0,
        totalValue: data?.totalValue || 0,
        totalInvested: data?.totalInvested || 0,
        profitLoss: data?.profitLoss || 0,
        profitLossPercentage: data?.profitLossPercentage || 0,
      });
    } catch (err) {
      console.log('Error fetching portfolio:', err);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     FETCH TRANSACTIONS
  ========================= */
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await goldAPI.getTransactions();

      setTransactions(data?.transactions || []);
      return data?.transactions || [];
    } catch (err) {
      console.error('Error fetching transactions:', err);
      return [];
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     BUY GOLD
  ========================= */
  const buyGold = async (grams, amount) => {
    try {
      setLoading(true);
      const result = await goldAPI.buyGold(grams, amount);

      await fetchPortfolio();
      await fetchTransactions();

      return { success: true, data: result };
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || 'Purchase failed';
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     SELL GOLD
  ========================= */
  const sellGold = async (grams, amount) => {
    try {
      setLoading(true);
      const result = await goldAPI.sellGold(grams, amount);

      await fetchPortfolio();
      await fetchTransactions();

      return { success: true, data: result };
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || 'Sale failed';
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     INITIAL LOAD
  ========================= */
  useEffect(() => {
    fetchGoldPrice();
    fetchPortfolio();
    fetchPriceHistory('1D');

    const interval = setInterval(fetchGoldPrice, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <GoldContext.Provider
      value={{
        goldPrice,
        portfolio,
        transactions,
        priceHistory,
        loading,
        fetchGoldPrice,
        fetchPriceHistory,
        fetchPortfolio,
        fetchTransactions,
        buyGold,
        sellGold,
      }}
    >
      {children}
    </GoldContext.Provider>
  );
};