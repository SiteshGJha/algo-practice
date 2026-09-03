import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SduiNode } from './types';
import { SduiStockCard } from '../components/SduiStockCard';
import { SduiStockCompare } from '../components/SduiStockCompare';
import { SduiAuthForm } from '../components/SduiAuthForm';
import { SduiBannerNotification } from '../components/SduiBannerNotification';

interface Props {
  node: SduiNode;
}

export const SduiRenderer: React.FC<Props> = ({ node }) => {
  if (!node) return null;

  switch (node.type) {
    case 'container':
      return (
        <View style={[styles.container, node.style]}>
          {node.children?.map((child) => (
            <SduiRenderer key={child.id} node={child} />
          ))}
        </View>
      );

    case 'header':
      return (
        <View style={styles.headerBox}>
          <Text style={styles.headerTitle}>{node.props?.title}</Text>
          {node.props?.subtitle && (
            <Text style={styles.headerSubtitle}>{node.props.subtitle}</Text>
          )}
        </View>
      );

    case 'stock_card':
      return <SduiStockCard node={node} />;

    case 'stock_compare':
      return <SduiStockCompare />;

    case 'auth_form':
      return <SduiAuthForm />;

    case 'notification_banner':
      return <SduiBannerNotification />;

    case 'text':
      return <Text style={[styles.defaultText, node.style]}>{node.props?.text}</Text>;

    default:
      return (
        <View style={styles.unknownNode}>
          <Text style={styles.unknownText}>Unknown SDUI Node Type: {node.type}</Text>
        </View>
      );
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBox: {
    marginBottom: 16,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 4,
  },
  defaultText: {
    color: '#e2e8f0',
    fontSize: 14,
  },
  unknownNode: {
    padding: 12,
    backgroundColor: '#331010',
    borderRadius: 6,
    marginVertical: 4,
  },
  unknownText: {
    color: '#ff8888',
    fontSize: 12,
  },
});
