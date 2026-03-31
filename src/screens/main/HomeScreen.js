import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { LineChart } from 'react-native-chart-kit';
import { useGold } from '../../context/GoldContext';
import { useAuth } from '../../context/AuthContext';

const screenWidth = Dimensions.get('window').width;

export default function HomeScreen() {
  const { user } = useAuth();
  const {
    goldPrice,
    portfolio,
    priceHistory,
    fetchGoldPrice,
    fetchPortfolio,
    fetchPriceHistory,
  } = useGold();
  
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('1D');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      fetchGoldPrice(),
      fetchPortfolio(),
      fetchPriceHistory(selectedPeriod),
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handlePeriodChange = async (period) => {
    setSelectedPeriod(period);
    await fetchPriceHistory(period);
  };

  const periods = ['1D', '1W', '1M', '3M', '1Y', 'ALL'];
const safePriceHistory = Array.isArray(priceHistory) ? priceHistory : [];
  // Prepare chart data
  const chartData = {
  labels: safePriceHistory.map((item, index) => 
    index % Math.ceil((safePriceHistory.length || 1) / 6) === 0 ? item?.time || '' : ''
  ),
  datasets: [
    {
      data: safePriceHistory.length > 0 
        ? safePriceHistory.map(item => item?.price || 0)
        : [0],
      strokeWidth: 2,
    },
  ],
};
  const priceChange = goldPrice?.change || 0;
  const priceChangePercent = goldPrice?.changePercent || 0;
  const isPositive = priceChange >= 0;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name || 'User'}!</Text>
          <Text style={styles.headerSubtitle}>Welcome back</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Icon name="notifications-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Portfolio Card */}
      <View style={styles.portfolioCard}>
        <Text style={styles.portfolioLabel}>Total Portfolio Value</Text>
        <Text style={styles.portfolioValue}>
          ₹{portfolio.totalValue?.toLocaleString('en-IN') || '0'}
        </Text>
        <View style={styles.portfolioStats}>
          <View style={styles.portfolioStat}>
            <Text style={styles.statLabel}>Holdings</Text>
            <Text style={styles.statValue}>{portfolio.totalGold?.toFixed(3) || '0'} g</Text>
          </View>
          <View style={styles.portfolioStat}>
            <Text style={styles.statLabel}>P&L</Text>
            <Text
              style={[
                styles.statValue,
                portfolio.profitLoss >= 0 ? styles.profitText : styles.lossText,
              ]}
            >
              {portfolio.profitLoss >= 0 ? '+' : ''}
              ₹{portfolio.profitLoss?.toLocaleString('en-IN') || '0'}
            </Text>
          </View>
          <View style={styles.portfolioStat}>
            <Text style={styles.statLabel}>Returns</Text>
            <Text
              style={[
                styles.statValue,
                portfolio.profitLossPercentage >= 0 ? styles.profitText : styles.lossText,
              ]}
            >
              {portfolio.profitLossPercentage >= 0 ? '+' : ''}
              {portfolio.profitLossPercentage?.toFixed(2) || '0'}%
            </Text>
          </View>
        </View>
      </View>

      {/* Gold Price Card */}
      <View style={styles.priceCard}>
        <View style={styles.priceHeader}>
          <View>
            <Text style={styles.priceLabel}>Gold Price (per gram)</Text>
            <Text style={styles.priceValue}>
              ₹{goldPrice?.price?.toLocaleString('en-IN') || '0'}
            </Text>
            <View style={styles.priceChangeContainer}>
              <Icon
                name={isPositive ? 'arrow-up' : 'arrow-down'}
                size={16}
                color={isPositive ? '#34C759' : '#FF3B30'}
              />
              <Text style={[styles.priceChange, isPositive ? styles.profitText : styles.lossText]}>
                ₹{Math.abs(priceChange).toFixed(2)} ({Math.abs(priceChangePercent).toFixed(2)}%)
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </TouchableOpacity>
        </View>

        {/* Price Chart */}
        {safePriceHistory.length > 0 && (
          <LineChart
            data={chartData}
            width={screenWidth - 48}
            height={200}
            chartConfig={{
              backgroundColor: '#1C1C1E',
              backgroundGradientFrom: '#1C1C1E',
              backgroundGradientTo: '#1C1C1E',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(255, 215, 0, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(142, 142, 147, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '0',
              },
            }}
            bezier
            style={styles.chart}
            withInnerLines={false}
            withOuterLines={false}
            withVerticalLabels={true}
            withHorizontalLabels={false}
          />
        )}

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {periods.map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                selectedPeriod === period && styles.periodButtonActive,
              ]}
              onPress={() => handlePeriodChange(period)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === period && styles.periodButtonTextActive,
                ]}
              >
                {period}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard}>
            <Icon name="trending-up" size={24} color="#34C759" />
            <Text style={styles.actionText}>Buy Gold</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <Icon name="trending-down" size={24} color="#FF3B30" />
            <Text style={styles.actionText}>Sell Gold</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <Icon name="swap-horizontal" size={24} color="#FFD700" />
            <Text style={styles.actionText}>SIP</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <Icon name="gift" size={24} color="#AF52DE" />
            <Text style={styles.actionText}>Gift Gold</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1C1C1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  portfolioCard: {
    margin: 20,
    marginTop: 10,
    padding: 24,
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  portfolioLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  portfolioValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  portfolioStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#2C2C2E',
  },
  portfolioStat: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 4,
  },
  profitText: {
    color: '#34C759',
  },
  lossText: {
    color: '#FF3B30',
  },
  priceCard: {
    margin: 20,
    marginTop: 0,
    padding: 20,
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  priceLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  priceValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  priceChangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  priceChange: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    marginRight: 6,
  },
  liveText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  periodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  periodButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: '#FFD700',
  },
  periodButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
  },
  periodButtonTextActive: {
    color: '#000000',
  },
  quickActions: {
    margin: 20,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  actionText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 8,
    fontWeight: '600',
  },
});
