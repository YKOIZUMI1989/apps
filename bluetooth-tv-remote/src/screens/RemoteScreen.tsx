import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { bleService } from '../services/BleService';
import { RemoteButton } from '../components/RemoteButton';
import { DirectionalPad } from '../components/DirectionalPad';

interface RemoteScreenProps {
  deviceName: string;
  onDisconnect: () => void;
  sendCommand: (action: () => Promise<void>) => void;
  error: string | null;
}

export function RemoteScreen({
  deviceName,
  onDisconnect,
  sendCommand,
  error,
}: RemoteScreenProps) {
  const cmd = useCallback(
    (action: () => Promise<void>) => () => sendCommand(action),
    [sendCommand]
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.connected}>接続済み</Text>
          <Text style={styles.deviceName} numberOfLines={1}>{deviceName}</Text>
        </View>
        <TouchableOpacity style={styles.disconnectBtn} onPress={onDisconnect}>
          <Text style={styles.disconnectText}>切断</Text>
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorBar}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.remote} showsVerticalScrollIndicator={false}>
        {/* Power + Input */}
        <View style={styles.row}>
          <RemoteButton label="⏻" variant="power" size="lg" onPress={cmd(() => bleService.sendPower())} />
          <RemoteButton label="🔇" variant="default" size="lg" onPress={cmd(() => bleService.sendMute())} />
          <RemoteButton label="☰ Menu" variant="action" size="lg" onPress={cmd(() => bleService.sendMenu())} />
        </View>

        <View style={styles.divider} />

        {/* Volume + Channel */}
        <View style={styles.vcRow}>
          <View style={styles.vcGroup}>
            <Text style={styles.vcLabel}>音量</Text>
            <RemoteButton label="▲" variant="default" onPress={cmd(() => bleService.sendVolumeUp())} />
            <View style={styles.vcSpacer} />
            <RemoteButton label="▼" variant="default" onPress={cmd(() => bleService.sendVolumeDown())} />
          </View>

          <DirectionalPad
            onUp={cmd(() => bleService.sendUp())}
            onDown={cmd(() => bleService.sendDown())}
            onLeft={cmd(() => bleService.sendLeft())}
            onRight={cmd(() => bleService.sendRight())}
            onOk={cmd(() => bleService.sendEnter())}
          />

          <View style={styles.vcGroup}>
            <Text style={styles.vcLabel}>CH</Text>
            <RemoteButton label="▲" variant="default" onPress={cmd(() => bleService.sendChannelUp())} />
            <View style={styles.vcSpacer} />
            <RemoteButton label="▼" variant="default" onPress={cmd(() => bleService.sendChannelDown())} />
          </View>
        </View>

        <View style={styles.divider} />

        {/* Home / Back / Info */}
        <View style={styles.row}>
          <RemoteButton label="🏠 Home" variant="action" onPress={cmd(() => bleService.sendHome())} />
          <RemoteButton label="← Back" variant="default" onPress={cmd(() => bleService.sendBack())} />
        </View>

        <View style={styles.divider} />

        {/* Media Controls */}
        <View style={styles.mediaRow}>
          <RemoteButton label="⏮" variant="default" size="sm" onPress={cmd(() => bleService.sendPrevious())} />
          <RemoteButton label="⏪" variant="default" size="sm" onPress={cmd(() => bleService.sendRewind())} />
          <RemoteButton label="⏯" variant="action" size="md" onPress={cmd(() => bleService.sendPlayPause())} />
          <RemoteButton label="⏩" variant="default" size="sm" onPress={cmd(() => bleService.sendFastForward())} />
          <RemoteButton label="⏭" variant="default" size="sm" onPress={cmd(() => bleService.sendNext())} />
        </View>

        <View style={styles.divider} />

        {/* Number Pad */}
        <View style={styles.numpad}>
          {([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).map(n => (
            <RemoteButton
              key={n}
              label={String(n)}
              variant="number"
              size="md"
              onPress={cmd(() => bleService.sendNumber(n))}
            />
          ))}
          <RemoteButton label="*" variant="number" size="md" onPress={() => {}} />
          <RemoteButton label="0" variant="number" size="md" onPress={cmd(() => bleService.sendNumber(0))} />
          <RemoteButton label="#" variant="number" size="md" onPress={() => {}} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a30',
  },
  connected: { color: '#44cc88', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  deviceName: { color: '#e0e0ff', fontSize: 16, fontWeight: '700', maxWidth: 220 },
  disconnectBtn: {
    backgroundColor: '#3a1515',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cc3333',
  },
  disconnectText: { color: '#ff6666', fontSize: 13, fontWeight: '600' },

  errorBar: {
    backgroundColor: '#3a1515',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#cc3333',
  },
  errorText: { color: '#ff6666', fontSize: 12 },

  remote: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    alignItems: 'center',
    gap: 16,
  },

  row: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },

  vcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  vcGroup: { alignItems: 'center', gap: 8 },
  vcLabel: { color: '#5566aa', fontSize: 11, fontWeight: '600', letterSpacing: 1 },
  vcSpacer: { height: 8 },

  mediaRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  numpad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    maxWidth: 220,
  },

  divider: {
    height: 1,
    backgroundColor: '#1a1a2e',
    width: '100%',
    marginVertical: 4,
  },
});
