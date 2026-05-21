# Bluetooth TV Remote

Bluetooth Low Energy (BLE) を使ってスマートテレビを操作するReact Nativeアプリです。

## 対応テレビ

- Xiaomi Mi TV シリーズ
- BLE HID（Human Interface Device）対応のスマートテレビ全般

## 機能

- BLEデバイスのスキャン・接続
- 電源 / ミュート / メニュー
- 音量・チャンネル操作
- 十字キー（上下左右）+ OK
- ホーム / 戻る
- 再生・一時停止・早送り・巻き戻し・停止
- 数字キー（0〜9）

## セットアップ

### 必要環境

- Node.js 18以上
- React Native 開発環境（Android Studio / Xcode）
- Expo CLI

### インストール

```bash
npm install
```

### ビルド（カスタム Dev ビルドが必要）

BLEにはネイティブモジュール（`react-native-ble-plx`）を使用するため、
**Expo Go では動作しません**。Expo Dev Client でビルドする必要があります。

```bash
# Android
npx expo run:android

# iOS
npx expo run:ios
```

### 権限

#### Android (API 31以上)
- `BLUETOOTH_SCAN`
- `BLUETOOTH_CONNECT`
- `ACCESS_FINE_LOCATION`

#### Android (API 30以下)
- `ACCESS_FINE_LOCATION`

#### iOS
- Bluetooth使用許可（`NSBluetoothAlwaysUsageDescription`）

## アーキテクチャ

```
src/
├── constants/tvCommands.ts   # HID キーコード定義
├── services/BleService.ts    # BLE接続・コマンド送信
├── hooks/useBle.ts           # Reactフック（状態管理）
├── screens/
│   ├── ScanScreen.tsx        # デバイス一覧・接続画面
│   └── RemoteScreen.tsx      # リモコン操作画面
└── components/
    ├── RemoteButton.tsx      # ボタンコンポーネント
    └── DirectionalPad.tsx    # 十字キーコンポーネント
```

## BLE プロトコル

HID over GATT プロファイルを使用します：

| Service UUID | `0x1812` (HID Service) |
|---|---|
| Characteristic | `0x2A4D` (HID Report) |
| Consumer Control | 2バイト リトルエンディアン |
| Keyboard | 8バイト（modifier + reserved + key1〜6） |

## 注意事項

- テレビ側でBluetooth（BLE）リモコンのペアリングモードに入れる必要があります
- ペアリングは通常、テレビの設定メニューから「Bluetoothリモコンを追加」などで行います
- 機種によってHIDレポートの構造が異なる場合があります
