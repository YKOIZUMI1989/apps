import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  GestureResponderEvent,
} from 'react-native';

interface RemoteButtonProps {
  label: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'power' | 'nav' | 'number' | 'action';
  disabled?: boolean;
}

export function RemoteButton({
  label,
  onPress,
  style,
  textStyle,
  size = 'md',
  variant = 'default',
  disabled = false,
}: RemoteButtonProps) {
  const handlePress = useCallback((e: GestureResponderEvent) => {
    e.preventDefault();
    if (!disabled) onPress();
  }, [onPress, disabled]);

  return (
    <TouchableOpacity
      activeOpacity={0.6}
      onPress={handlePress}
      disabled={disabled}
      style={[
        styles.base,
        styles[size],
        styles[variant],
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.label, styles[`${size}Text`], styles[`${variant}Text`], textStyle]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  label: {
    fontWeight: '600',
    textAlign: 'center',
  },

  // Sizes
  sm: { width: 48, height: 48, borderRadius: 24 },
  md: { width: 64, height: 48, borderRadius: 12 },
  lg: { width: 80, height: 56, borderRadius: 14 },
  smText: { fontSize: 14 },
  mdText: { fontSize: 13 },
  lgText: { fontSize: 15 },

  // Variants
  default: { backgroundColor: '#2a2a3e' },
  defaultText: { color: '#e0e0ff' },

  power: { backgroundColor: '#c0392b' },
  powerText: { color: '#ffffff' },

  nav: { backgroundColor: '#1e3a5f', width: 56, height: 56, borderRadius: 28 },
  navText: { color: '#7eb8f7', fontSize: 20 },

  number: { backgroundColor: '#1a1a2e', width: 56, height: 48 },
  numberText: { color: '#aaaacc' },

  action: { backgroundColor: '#0d3b6e' },
  actionText: { color: '#60aaff' },

  disabled: { opacity: 0.3 },
});
