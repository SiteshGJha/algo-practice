import React, { useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SduiRenderer } from './engine/SduiRenderer';
import { STOCKS_LIST_SCHEMA, AUTH_SCHEMA, COMPARE_STOCKS_SCHEMA } from './engine/mockServerSchemas';
import { notificationService } from './services/notificationService';

export default function App() {
  const [activeTab, setActiveTab] = useState<'stocks' | 'compare' | 'auth'>('stocks');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter STOCKS_LIST_SCHEMA dynamically based on mobile search input
  const getFilteredStocksSchema = () => {
    if (!searchQuery.trim()) return STOCKS_LIST_SCHEMA;

    const copy = JSON.parse(JSON.stringify(STOCKS_LIST_SCHEMA));
    const gridNode = copy.root.children.find((c: any) => c.id === 'stocks-grid');
    if (gridNode && gridNode.children) {
      gridNode.children = gridNode.children.filter((child: any) => {
        const symbol = child.props?.symbol || '';
        const company = child.props?.company || '';
        return (
          symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          company.toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
    }
    return copy;
  };

  const handleSimulatePush = () => {
    notificationService.triggerPushNotification(
      'Push Notification Received 🔔',
      'Fed rate decision announced: Market rallying +2.4%'
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* Mobile Header Bar */}
      <View style={styles.topBar}>
        <Text style={styles.logoText}>📱 FinPortal SDUI</Text>
        <TouchableOpacity onPress={handleSimulatePush} style={styles.pushBtn}>
          <Text style={styles.pushBtnText}>Test Push 🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Navigation Tabs */}
      <View style={styles.navRow}>
        <TouchableOpacity
          onPress={() => setActiveTab('stocks')}
          style={[styles.navTab, activeTab === 'stocks' && styles.navTabActive]}
        >
          <Text style={[styles.navText, activeTab === 'stocks' && styles.navTextActive]}>Stocks</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('compare')}
          style={[styles.navTab, activeTab === 'compare' && styles.navTabActive]}
        >
          <Text style={[styles.navText, activeTab === 'compare' && styles.navTextActive]}>Compare</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('auth')}
          style={[styles.navTab, activeTab === 'auth' && styles.navTabActive]}
        >
          <Text style={[styles.navText, activeTab === 'auth' && styles.navTextActive]}>Auth</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content Area */}
      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent}>
        {activeTab === 'stocks' && (
          <View>
            <View style={styles.searchBoxContainer}>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="🔍 Search stocks (e.g. AAPL, NVDA)..."
                placeholderTextColor="#64748b"
                style={styles.searchInput}
              />
            </View>
            <SduiRenderer node={getFilteredStocksSchema().root} />
          </View>
        )}

        {activeTab === 'compare' && <SduiRenderer node={COMPARE_STOCKS_SCHEMA.root} />}

        {activeTab === 'auth' && <SduiRenderer node={AUTH_SCHEMA.root} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  logoText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  pushBtn: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  pushBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  navRow: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  navTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  navTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  navText: {
    color: '#94a3b8',
    fontSize: 13,
  },
  navTextActive: {
    color: '#3b82f6',
    fontWeight: 'bold',
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  searchBoxContainer: {
    padding: 16,
    paddingBottom: 0,
  },
  searchInput: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 12,
    color: '#ffffff',
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
});
