import { BleManager, Device, Characteristic, State } from 'react-native-ble-plx';
import { Platform, PermissionsAndroid } from 'react-native';
import {
  HID_SERVICE_UUID,
  HID_REPORT_CHAR_UUID,
  HID_KEY,
  HID_KEYBOARD,
  HID_KEY_RELEASE_CONSUMER,
  HID_KEY_RELEASE_KEYBOARD,
} from '../constants/tvCommands';

export type ConnectionState = 'disconnected' | 'scanning' | 'connecting' | 'connected' | 'error';

export type ReportType = 'consumer' | 'keyboard';

interface HidCharacteristic {
  characteristic: Characteristic;
  reportType: ReportType;
}

class BleService {
  private manager: BleManager;
  private connectedDevice: Device | null = null;
  private hidCharacteristics: HidCharacteristic[] = [];

  constructor() {
    this.manager = new BleManager();
  }

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const apiLevel = parseInt(Platform.Version as string, 10);
      if (apiLevel >= 31) {
        const results = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);
        return Object.values(results).every(r => r === PermissionsAndroid.RESULTS.GRANTED);
      } else {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        return result === PermissionsAndroid.RESULTS.GRANTED;
      }
    }
    return true;
  }

  waitForBleReady(): Promise<void> {
    return new Promise((resolve, reject) => {
      const sub = this.manager.onStateChange((state) => {
        if (state === State.PoweredOn) {
          sub.remove();
          resolve();
        } else if (state === State.PoweredOff || state === State.Unauthorized) {
          sub.remove();
          reject(new Error('Bluetoothが無効です。設定から有効にしてください。'));
        }
      }, true);
    });
  }

  startScan(onDevice: (device: Device) => void, onError: (error: Error) => void): void {
    this.manager.startDeviceScan(
      null,
      { allowDuplicates: false },
      (error, device) => {
        if (error) {
          onError(error);
          return;
        }
        if (device && device.name) {
          onDevice(device);
        }
      }
    );
  }

  stopScan(): void {
    this.manager.stopDeviceScan();
  }

  async connect(device: Device): Promise<void> {
    this.stopScan();
    const connected = await device.connect({ timeout: 10000 });
    await connected.discoverAllServicesAndCharacteristics();
    this.connectedDevice = connected;
    await this.discoverHidCharacteristics();
  }

  private async discoverHidCharacteristics(): Promise<void> {
    if (!this.connectedDevice) return;

    this.hidCharacteristics = [];

    try {
      const services = await this.connectedDevice.services();
      for (const service of services) {
        const isHidService = service.uuid.toLowerCase().includes(HID_SERVICE_UUID);
        if (!isHidService) continue;

        const chars = await service.characteristics();
        for (const char of chars) {
          if (!char.uuid.toLowerCase().includes(HID_REPORT_CHAR_UUID)) continue;
          if (!char.isWritableWithResponse && !char.isWritableWithoutResponse) continue;

          // Try to read the Report Reference descriptor to determine report type
          // Default: treat first as consumer, second as keyboard
          const reportType: ReportType =
            this.hidCharacteristics.length === 0 ? 'consumer' : 'keyboard';
          this.hidCharacteristics.push({ characteristic: char, reportType });
        }
      }
    } catch {
      // Some TVs don't expose standard HID — command sending will fall back gracefully
    }
  }

  private bytesToBase64(bytes: number[]): string {
    const uint8 = new Uint8Array(bytes);
    let binary = '';
    uint8.forEach(b => { binary += String.fromCharCode(b); });
    return btoa(binary);
  }

  private async writeBytes(characteristic: Characteristic, bytes: number[]): Promise<void> {
    const b64 = this.bytesToBase64(bytes);
    if (characteristic.isWritableWithResponse) {
      await characteristic.writeWithResponse(b64);
    } else {
      await characteristic.writeWithoutResponse(b64);
    }
  }

  private getCharacteristic(type: ReportType): Characteristic | null {
    const entry = this.hidCharacteristics.find(c => c.reportType === type);
    if (entry) return entry.characteristic;
    // Fall back to first available
    return this.hidCharacteristics[0]?.characteristic ?? null;
  }

  async sendConsumerKey(keyBytes: number[]): Promise<void> {
    const char = this.getCharacteristic('consumer');
    if (!char) throw new Error('HID Reportキャラクタリスティックが見つかりません');
    await this.writeBytes(char, keyBytes);
    await new Promise(r => setTimeout(r, 80));
    await this.writeBytes(char, HID_KEY_RELEASE_CONSUMER);
  }

  async sendKeyboardKey(keyBytes: number[]): Promise<void> {
    const char = this.getCharacteristic('keyboard');
    if (!char) throw new Error('HID Reportキャラクタリスティックが見つかりません');
    await this.writeBytes(char, keyBytes);
    await new Promise(r => setTimeout(r, 80));
    await this.writeBytes(char, HID_KEY_RELEASE_KEYBOARD);
  }

  async sendPower(): Promise<void> { await this.sendConsumerKey(HID_KEY.POWER); }
  async sendVolumeUp(): Promise<void> { await this.sendConsumerKey(HID_KEY.VOLUME_UP); }
  async sendVolumeDown(): Promise<void> { await this.sendConsumerKey(HID_KEY.VOLUME_DOWN); }
  async sendMute(): Promise<void> { await this.sendConsumerKey(HID_KEY.MUTE); }
  async sendChannelUp(): Promise<void> { await this.sendConsumerKey(HID_KEY.CHANNEL_UP); }
  async sendChannelDown(): Promise<void> { await this.sendConsumerKey(HID_KEY.CHANNEL_DOWN); }
  async sendHome(): Promise<void> { await this.sendConsumerKey(HID_KEY.HOME); }
  async sendBack(): Promise<void> { await this.sendConsumerKey(HID_KEY.BACK); }
  async sendMenu(): Promise<void> { await this.sendConsumerKey(HID_KEY.MENU); }
  async sendPlayPause(): Promise<void> { await this.sendConsumerKey(HID_KEY.PLAY_PAUSE); }
  async sendFastForward(): Promise<void> { await this.sendConsumerKey(HID_KEY.FAST_FORWARD); }
  async sendRewind(): Promise<void> { await this.sendConsumerKey(HID_KEY.REWIND); }
  async sendStop(): Promise<void> { await this.sendConsumerKey(HID_KEY.STOP); }
  async sendNext(): Promise<void> { await this.sendConsumerKey(HID_KEY.NEXT); }
  async sendPrevious(): Promise<void> { await this.sendConsumerKey(HID_KEY.PREVIOUS); }

  async sendUp(): Promise<void> { await this.sendKeyboardKey(HID_KEYBOARD.UP); }
  async sendDown(): Promise<void> { await this.sendKeyboardKey(HID_KEYBOARD.DOWN); }
  async sendLeft(): Promise<void> { await this.sendKeyboardKey(HID_KEYBOARD.LEFT); }
  async sendRight(): Promise<void> { await this.sendKeyboardKey(HID_KEYBOARD.RIGHT); }
  async sendEnter(): Promise<void> { await this.sendKeyboardKey(HID_KEYBOARD.ENTER); }

  async sendNumber(n: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9): Promise<void> {
    const keyMap = {
      0: HID_KEYBOARD.NUM_0, 1: HID_KEYBOARD.NUM_1, 2: HID_KEYBOARD.NUM_2,
      3: HID_KEYBOARD.NUM_3, 4: HID_KEYBOARD.NUM_4, 5: HID_KEYBOARD.NUM_5,
      6: HID_KEYBOARD.NUM_6, 7: HID_KEYBOARD.NUM_7, 8: HID_KEYBOARD.NUM_8,
      9: HID_KEYBOARD.NUM_9,
    };
    await this.sendKeyboardKey(keyMap[n]);
  }

  async disconnect(): Promise<void> {
    if (this.connectedDevice) {
      await this.connectedDevice.cancelConnection();
      this.connectedDevice = null;
      this.hidCharacteristics = [];
    }
  }

  isConnected(): boolean {
    return this.connectedDevice !== null;
  }

  getConnectedDeviceName(): string | null {
    return this.connectedDevice?.name ?? null;
  }

  onDisconnect(callback: () => void): void {
    if (!this.connectedDevice) return;
    this.manager.onDeviceDisconnected(this.connectedDevice.id, () => {
      this.connectedDevice = null;
      this.hidCharacteristics = [];
      callback();
    });
  }

  destroy(): void {
    this.manager.destroy();
  }
}

export const bleService = new BleService();
