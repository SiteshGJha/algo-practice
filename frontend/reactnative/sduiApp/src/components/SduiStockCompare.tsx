import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { sendEmailWithTemplate } from '../services/emailService';
import { notificationService } from '../services/notificationService';

interface StockMetric {
  symbol: string;
  name: string;
  price: number;
  peRatio: number;
  marketCap: string;
  dividend: string;
}

const COMPARISON_DATA: StockMetric[] = [
  { symbol: 'AAPL', name: 'Apple', price: 185.4, peRatio: 28.5, marketCap: '$2.85T', dividend: '0.52%' },
  { symbol: 'NVDA', name: 'NVIDIA', price: 721.33, peRatio: 58.2, marketCap: '$1.78T', dividend: '0.08%' },
  { symbol: 'MSFT', name: 'Microsoft', price: 404.87, peRatio: 34.1, marketCap: '$3.01T', dividend: '0.74%' },
];

export const SduiStockCompare: React.FC = () => {
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>(['AAPL', 'NVDA']);

  const toggleSelect = (sym: string) => {
    setSelectedSymbols((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleEmailComparison = async () => {
    const activeStocks = COMPARISON_DATA.filter((s) => selectedSymbols.includes(s.symbol));
    const res = await sendEmailWithTemplate({
      toEmail: 'investor@finportal.com',
      templateName: 'STOCK_SUMMARY_TEMPLATE',
      stocks: activeStocks.map((s) => ({ symbol: s.symbol, price: s.price, change: `P/E: ${s.peRatio}` })),
    });
    notificationService.sendInAppNotification('Email Comparison Sent 📧', res.message, 'SUCCESS');
  };

  const activeData = COMPARISON_DATA.filter((s) => selectedSymbols.includes(s.symbol));

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Select Stocks to Compare:</Text>
      <View style={styles.chipRow}>
        {COMPARISON_DATA.map((s) => {
          const isSelected = selectedSymbols.includes(s.symbol);
          return (
            <TouchableOpacity
              key={s.symbol}
              onPress={() => toggleSelect(s.symbol)}
              style={[styles.chip, isSelected && styles.chipSelected]}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {s.symbol} {isSelected ? '✓' : ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView horizontal style={styles.tableScroll}>
        <View>
          <View style={styles.tableRowHeader}>
            <Text style={[styles.cell, styles.headerCell, { width: 100 }]}>Metric</Text>
            {activeData.map((s) => (
              <Text key={s.symbol} style={[styles.cell, styles.headerCell, { width: 110 }]}>
                {s.symbol}
              </Text>
            ))}
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.cell, styles.labelCell, { width: 100 }]}>Price</Text>
            {activeData.map((s) => (
              <Text key={s.symbol} style={[styles.cell, { width: 110 }]}>
                ${s.price}
              </Text>
            ))}
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.cell, styles.labelCell, { width: 100 }]}>P/E Ratio</Text>
            {activeData.map((s) => (
              <Text key={s.symbol} style={[styles.cell, { width: 110 }]}>
                {s.peRatio}
              </Text>
            ))}
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.cell, styles.labelCell, { width: 100 }]}>Market Cap</Text>
            {activeData.map((s) => (
              <Text key={s.symbol} style={[styles.cell, { width: 110 }]}>
                {s.marketCap}
              </Text>
            ))}
          </View>

          <View style={styles.tableRow}>
            <Text style={[styles.cell, styles.labelCell, { width: 100 }]}>Dividend</Text>
            {activeData.map((s) => (
              <Text key={s.symbol} style={[styles.cell, { width: 110 }]}>
                {s.dividend}
              </Text>
            ))}
          </View>
        </View>
      </ScrollView>

      <TouchableOpacity onPress={handleEmailComparison} style={styles.emailBtn}>
        <Text style={styles.emailBtnText}>📧 Dispatch Comparison via Template Email</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginTop: 12,
  },
  sectionTitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#3b82f6',
  },
  chipText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  chipTextSelected: {
    color: '#ffffff',
  },
  tableScroll: {
    marginVertical: 8,
  },
  tableRowHeader: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  cell: {
    color: '#ffffff',
    fontSize: 12,
    paddingHorizontal: 8,
  },
  headerCell: {
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  labelCell: {
    color: '#94a3b8',
    fontWeight: '500',
  },
  emailBtn: {
    marginTop: 16,
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  emailBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
