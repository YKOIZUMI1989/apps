import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';

interface DirectionalPadProps {
  onUp: () => void;
  onDown: () => void;
  onLeft: () => void;
  onRight: () => void;
  onOk: () => void;
  disabled?: boolean;
}

export function DirectionalPad({
  onUp, onDown, onLeft, onRight, onOk, disabled = false,
}: DirectionalPadProps) {
  const NavBtn = ({ label, onPress, style }: { label: string; onPress: () => void; style?: object }) => (
    <TouchableOpacity
      activeOpacity={0.6}
      onPress={onPress}
      disabled={disabled}
      style={[styles.navBtn, style, disabled && styles.disabled]}
    >
      <Text style={styles.navLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Up */}
      <View style={styles.topRow}>
        <NavBtn label="▲" onPress={onUp} />
      </View>
      {/* Middle row: Left + OK + Right */}
      <View style={styles.middleRow}>
        <NavBtn label="◀" onPress={onLeft} />
        <TouchableOpacity
          activeOpacity={0.6}
          onPress={onOk}
          disabled={disabled}
          style={[styles.okBtn, disabled && styles.disabled]}
        >
          <Text style={styles.okLabel}>OK</Text>
        </TouchableOpacity>
        <NavBtn label="▶" onPress={onRight} />
      </View>
      {/* Down */}
      <View style={styles.bottomRow}>
        <NavBtn label="▼" onPress={onDown} />
      </View>
    </View>
  );
}

const NAV_SIZE = 52;
const OK_SIZE = 64;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#111128',
    borderRadius: 80,
    padding: 12,
    width: NAV_SIZE * 3 + 32,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  topRow: { marginBottom: 4 },
  middleRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bottomRow: { marginTop: 4 },
  navBtn: {
    width: NAV_SIZE,
    height: NAV_SIZE,
    borderRadius: NAV_SIZE / 2,
    backgroundColor: '#1e3a5f',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  navLabel: {
    color: '#7eb8f7',
    fontSize: 18,
    fontWeight: '700',
  },
  okBtn: {
    width: OK_SIZE,
    height: OK_SIZE,
    borderRadius: OK_SIZE / 2,
    backgroundColor: '#0d3b6e',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    elevation: 4,
    shadowColor: '#3399ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#1a5fa0',
  },
  okLabel: {
    color: '#60aaff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  disabled: { opacity: 0.3 },
});
