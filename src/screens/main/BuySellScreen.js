import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useGold } from '../../context/GoldContext';

export default function BuySellScreen() {
  const { goldPrice, portfolio, buyGold, sellGold, fetchGoldPrice } = useGold();
  
  const [mode, setMode] = useState('buy'); // 'buy' or 'sell'
  const [inputMode, setInputMode] = useState('amount'); // 'amount' or 'grams'
  const [amount, setAmount] = useState('');
  const [grams, setGrams] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGoldPrice();
  }, []);

  useEffect(() => {
    if (inputMode === 'amount' && amount) {
      const calculatedGrams = (parseFloat(amount) / (goldPrice?.price || 0)).toFixed(4);
      setGrams(calculatedGrams);
    } else if (inputMode === 'grams' && grams) {
      const calculatedAmount = (parseFloat(grams) * (goldPrice?.price || 0)).toFixed(2);
      setAmount(calculatedAmount);
    }
  }, [amount, grams, inputMode, goldPrice]);

  const handleAmountChange = (value) => {
    setInputMode('amount');
    setAmount(value);
  };

  const handleGramsChange = (value) => {
    setInputMode('grams');
    setGrams(value);
  };

  const handleQuickAmount = (value) => {
    setInputMode('amount');
    setAmount(value.toString());
  };

  const handleTransaction = async () => {
    if (!amount || !grams || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (mode === 'sell' && parseFloat(grams) > portfolio.totalGold) {
      Alert.alert('Error', 'Insufficient gold balance');
      return;
    }

    Alert.alert(
      `Confirm ${mode === 'buy' ? 'Purchase' : 'Sale'}`,
      `${mode === 'buy' ? 'Buy' : 'Sell'} ${grams}g of gold for ₹${parseFloat(amount).toLocaleString('en-IN')}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setLoading(true);
            const result = mode === 'buy' 
              ? await buyGold(parseFloat(grams), parseFloat(amount))
              : await sellGold(parseFloat(grams), parseFloat(amount));
            setLoading(false);

            if (result.success) {
              Alert.alert(
                'Success',
                `Successfully ${mode === 'buy' ? 'purchased' : 'sold'} ${grams}g of gold`,
                [{ text: 'OK', onPress: () => {
                  setAmount('');
                  setGrams('');
                }}]
              );
            } else {
              Alert.alert('Error', result.error);
            }
          },
        },
      ]
    );
  };

  const quickAmounts = [500, 1000, 2000, 5000];

  return (
    <ScrollView style={styles.container}>
      {/* Mode Selector */}
      <View style={styles.modeSelector}>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'buy' && styles.modeButtonActive]}
          onPress={() => setMode('buy')}
        >
          <Icon 
            name="trending-up" 
            size={20} 
            color={mode === 'buy' ? '#000000' : '#8E8E93'} 
          />
          <Text style={[styles.modeButtonText, mode === 'buy' && styles.modeButtonTextActive]}>
            Buy Gold
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'sell' && styles.modeButtonActive]}
          onPress={() => setMode('sell')}
        >
          <Icon 
            name="trending-down" 
            size={20} 
            color={mode === 'sell' ? '#000000' : '#8E8E93'} 
          />
          <Text style={[styles.modeButtonText, mode === 'sell' && styles.modeButtonTextActive]}>
            Sell Gold
          </Text>
        </TouchableOpacity>
      </View>

      {/* Current Price Card */}
      <View style={styles.priceCard}>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Current Gold Price</Text>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
        <Text style={styles.priceValue}>
          ₹{goldPrice?.price?.toLocaleString('en-IN') || '0'}/g
        </Text>
      </View>

      {/* Available Balance (for sell mode) */}
      {mode === 'sell' && (
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Gold</Text>
          <Text style={styles.balanceValue}>{portfolio.totalGold?.toFixed(4) || '0'} g</Text>
          <Text style={styles.balanceSubtext}>
            ≈ ₹{(portfolio.totalGold * (goldPrice?.price || 0)).toLocaleString('en-IN')}
          </Text>
        </View>
      )}

      {/* Input Section */}
      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>Enter Amount</Text>
        <View style={styles.inputContainer}>
          <Text style={styles.inputPrefix}>₹</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={handleAmountChange}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor="#8E8E93"
          />
        </View>

        <View style={styles.quickAmountContainer}>
          {quickAmounts.map((quickAmount) => (
            <TouchableOpacity
              key={quickAmount}
              style={styles.quickAmountButton}
              onPress={() => handleQuickAmount(quickAmount)}
            >
              <Text style={styles.quickAmountText}>₹{quickAmount}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.inputLabel}>Grams of Gold</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={grams}
            onChangeText={handleGramsChange}
            keyboardType="decimal-pad"
            placeholder="0.0000"
            placeholderTextColor="#8E8E93"
          />
          <Text style={styles.inputSuffix}>g</Text>
        </View>
      </View>

      {/* Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Gold Amount</Text>
          <Text style={styles.summaryValue}>{grams || '0'} g</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Price per gram</Text>
          <Text style={styles.summaryValue}>
            ₹{goldPrice?.price?.toLocaleString('en-IN') || '0'}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Transaction Fee</Text>
          <Text style={styles.summaryValue}>₹0</Text>
        </View>
        <View style={[styles.summaryRow, styles.summaryTotal]}>
          <Text style={styles.summaryTotalLabel}>Total Amount</Text>
          <Text style={styles.summaryTotalValue}>
            ₹{amount ? parseFloat(amount).toLocaleString('en-IN') : '0'}
          </Text>
        </View>
      </View>

      {/* Action Button */}
      <TouchableOpacity
        style={[
          styles.actionButton,
          mode === 'sell' && styles.actionButtonSell,
          loading && styles.actionButtonDisabled,
        ]}
        onPress={handleTransaction}
        disabled={loading || !amount || !grams}
      >
        {loading ? (
          <ActivityIndicator color="#000000" />
        ) : (
          <Text style={styles.actionButtonText}>
            {mode === 'buy' ? 'Buy Now' : 'Sell Now'}
          </Text>
        )}
      </TouchableOpacity>

      {/* Info Text */}
      <Text style={styles.infoText}>
        {mode === 'buy' 
          ? 'You can start investing from as low as ₹100'
          : 'Funds will be credited to your bank account within 24 hours'}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    padding: 20,
  },
  modeSelector: {
    flexDirection: 'row',
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  modeButtonActive: {
    backgroundColor: '#FFD700',
  },
  modeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
    marginLeft: 8,
  },
  modeButtonTextActive: {
    color: '#000000',
  },
  priceCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  liveDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    marginRight: 4,
  },
  liveText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  priceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  balanceCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  balanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  balanceSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
  },
  inputSection: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 60,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  inputPrefix: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  inputSuffix: {
    fontSize: 16,
    color: '#8E8E93',
    marginLeft: 8,
  },
  quickAmountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  quickAmountButton: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  summaryCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  summaryTotal: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2C2C2E',
    marginBottom: 0,
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  summaryTotalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  actionButton: {
    backgroundColor: '#34C759',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  actionButtonSell: {
    backgroundColor: '#FF3B30',
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  infoText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 20,
  },
});
