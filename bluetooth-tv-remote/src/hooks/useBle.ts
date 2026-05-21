import { useState, useCallback, useRef } from 'react';
import { Device } from 'react-native-ble-plx';
import { bleService, ConnectionState } from '../services/BleService';

export function useBle() {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [devices, setDevices] = useState<Device[]>([]);
  const [connectedDeviceName, setConnectedDeviceName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startScan = useCallback(async () => {
    setError(null);
    setDevices([]);
    setConnectionState('scanning');

    try {
      const granted = await bleService.requestPermissions();
      if (!granted) {
        setError('Bluetooth権限が拒否されました。設定から許可してください。');
        setConnectionState('error');
        return;
      }
      await bleService.waitForBleReady();
    } catch (e: any) {
      setError(e.message);
      setConnectionState('error');
      return;
    }

    bleService.startScan(
      (device) => {
        setDevices(prev => {
          if (prev.some(d => d.id === device.id)) return prev;
          return [...prev, device];
        });
      },
      (err) => {
        setError(err.message);
        setConnectionState('error');
      }
    );

    scanTimeoutRef.current = setTimeout(() => {
      bleService.stopScan();
      setConnectionState('disconnected');
    }, 15000);
  }, []);

  const stopScan = useCallback(() => {
    if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    bleService.stopScan();
    setConnectionState('disconnected');
  }, []);

  const connect = useCallback(async (device: Device) => {
    setConnectionState('connecting');
    setError(null);
    try {
      await bleService.connect(device);
      setConnectedDeviceName(device.name ?? device.id);
      setConnectionState('connected');
      bleService.onDisconnect(() => {
        setConnectionState('disconnected');
        setConnectedDeviceName(null);
      });
    } catch (e: any) {
      setError(`接続失敗: ${e.message}`);
      setConnectionState('error');
    }
  }, []);

  const disconnect = useCallback(async () => {
    await bleService.disconnect();
    setConnectionState('disconnected');
    setConnectedDeviceName(null);
  }, []);

  const sendCommand = useCallback(async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (e: any) {
      setError(`コマンド送信失敗: ${e.message}`);
    }
  }, []);

  return {
    connectionState,
    devices,
    connectedDeviceName,
    error,
    startScan,
    stopScan,
    connect,
    disconnect,
    sendCommand,
  };
}
