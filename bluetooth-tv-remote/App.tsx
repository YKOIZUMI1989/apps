import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import { useBle } from './src/hooks/useBle';
import { ScanScreen } from './src/screens/ScanScreen';
import { RemoteScreen } from './src/screens/RemoteScreen';

export default function App() {
  const {
    connectionState,
    devices,
    connectedDeviceName,
    error,
    startScan,
    stopScan,
    connect,
    disconnect,
    sendCommand,
  } = useBle();

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" backgroundColor="#0f0f1a" />
      {connectionState === 'connected' && connectedDeviceName ? (
        <RemoteScreen
          deviceName={connectedDeviceName}
          onDisconnect={disconnect}
          sendCommand={sendCommand}
          error={error}
        />
      ) : (
        <ScanScreen
          devices={devices}
          connectionState={connectionState}
          error={error}
          onStartScan={startScan}
          onStopScan={stopScan}
          onConnect={connect}
        />
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f0f1a' },
});
