import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Device } from 'react-native-ble-plx';
import { ConnectionState } from '../services/BleService';

interface ScanScreenProps {
  devices: Device[];
  connectionState: ConnectionState;
  error: string | null;
  onStartScan: () => void;
  onStopScan: () => void;
  onConnect: (device: Device) => void;
}

export function ScanScreen({
  devices,
  connectionState,
  error,
  onStartScan,
  onStopScan,
  onConnect,
}: ScanScreenProps) {
  const isScanning = connectionState === 'scanning';
  const isConnecting = connectionState === 'connecting';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📡 Bluetooth TV Remote</Text>
        <Text style={styles.subtitle}>テレビを選択して接続</Text>
      </View>

      <View style={styles.scanRow}>
        <TouchableOpacity
          style={[styles.scanButton, isScanning && styles.scanButtonActive]}
          onPress={isScanning ? onStopScan : onStartScan}
          disabled={isConnecting}
        >
          {isScanning ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : null}
          <Text style={styles.scanButtonText}>
            {isScanning ? 'スキャン中... (停止)' : 'スキャン開始'}
          </Text>
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      ) : null}

      {isConnecting ? (
        <View style={styles.connectingBox}>
          <ActivityIndicator color="#60aaff" />
          <Text style={styles.connectingText}>接続中...</Text>
        </View>
      ) : null}

      <FlatList
        data={devices}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              {isScanning ? 'デバイスを探しています...' : 'スキャンボタンを押してデバイスを検索'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.deviceItem}
            onPress={() => onConnect(item)}
            disabled={isConnecting}
            activeOpacity={0.7}
          >
            <View style={styles.deviceIcon}>
              <Text style={styles.deviceIconText}>📺</Text>
            </View>
            <View style={styles.deviceInfo}>
              <Text style={styles.deviceName}>{item.name ?? '不明なデバイス'}</Text>
              <Text style={styles.deviceId}>{item.id}</Text>
              {item.rssi !== null && item.rssi !== undefined ? (
                <Text style={styles.deviceRssi}>信号強度: {item.rssi} dBm</Text>
              ) : null}
            </View>
            <Text style={styles.connectArrow}>›</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', color: '#e0e0ff', letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: '#6666aa', marginTop: 4 },

  scanRow: { paddingHorizontal: 24, marginBottom: 16 },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0d3b6e',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1a5fa0',
  },
  scanButtonActive: { backgroundColor: '#1a3050', borderColor: '#2266aa' },
  scanButtonText: { color: '#60aaff', fontSize: 16, fontWeight: '700' },

  errorBox: {
    marginHorizontal: 24,
    backgroundColor: '#3a1515',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#cc3333',
  },
  errorText: { color: '#ff6666', fontSize: 13 },

  connectingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 24,
    marginBottom: 12,
    backgroundColor: '#0d2040',
    borderRadius: 10,
    padding: 12,
  },
  connectingText: { color: '#60aaff', fontSize: 14 },

  list: { paddingHorizontal: 24, paddingBottom: 32 },
  emptyBox: { paddingVertical: 60, alignItems: 'center' },
  emptyText: { color: '#444466', fontSize: 14, textAlign: 'center' },

  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2a2a44',
  },
  deviceIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0d3b6e',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  deviceIconText: { fontSize: 22 },
  deviceInfo: { flex: 1 },
  deviceName: { color: '#e0e0ff', fontSize: 15, fontWeight: '700' },
  deviceId: { color: '#444466', fontSize: 11, marginTop: 2 },
  deviceRssi: { color: '#5566aa', fontSize: 11, marginTop: 1 },
  connectArrow: { color: '#3366aa', fontSize: 24, fontWeight: '300' },
});
