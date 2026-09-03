import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SduiNode } from '../engine/types';
import { notificationService } from '../services/notificationService';
import { sendEmailWithTemplate } from '../services/emailService';

interface Props {
  node: SduiNode;
}

export const SduiStockCard: React.FC<Props> = ({ node }) => {
  const { symbol, company, price, changePercent, marketCap } = node.props || {};
  const isPositive = (changePercent || 0) >= 0;

  const handlePress = async () => {
    if (node.action) {
      if (node.action.type === 'TRIGGER_PUSH_NOTIFICATION') {
        notificationService.triggerPushNotification(
          node.action.payload?.title || 'Stock Alert',
          node.action.payload?.body || `${symbol} is moving!`
        );
      } else if (node.action.type === 'SEND_EMAIL') {
        const res = await sendEmailWithTemplate({
          toEmail: 'investor@finportal.com',
          templateName: 'STOCK_SUMMARY_TEMPLATE',
          stocks: [{ symbol, price, change: `${changePercent}%` }],
        });
        notificationService.sendInAppNotification('Email Sent 📧', res.message, 'SUCCESS');
      }
    } else {
      notificationService.sendInAppNotification(
        'Stock Selected',
        `Viewing deep metrics for ${symbol}`,
        'INFO'
      );
    }
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8} style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.symbolBadge}>{symbol}</Text>
          <Text style={styles.companyText}>{company}</Text>
        </View>
        <View style={styles.priceColumn}>
          <Text style={styles.priceText}>${price?.toFixed(2)}</Text>
          <Text style={[styles.changeText, { color: isPositive ? '#10b981' : '#ef4444' }]}>
            {isPositive ? '+' : ''}{changePercent}%
          </Text>
        </View>
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.capText}>Cap: {marketCap}</Text>
        <Text style={styles.actionPromptText}>
          {node.action ? `Action: ${node.action.type}` : 'Tap for Details'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  symbolBadge: {
    color: '#3b82f6',
    fontWeight: 'bold',
    fontSize: 16,
  },
  companyText: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  priceColumn: {
    alignItems: 'flex-end',
  },
  priceText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  changeText: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 2,
  },
  footerRow: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  capText: {
    color: '#64748b',
    fontSize: 11,
  },
  actionPromptText: {
    color: '#3b82f6',
    fontSize: 11,
    fontWeight: '500',
  },
});
