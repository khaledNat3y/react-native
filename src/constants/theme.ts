/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#241D12',
    background: '#FBF6EA',
    backgroundElement: '#F3EAD8',
    backgroundSelected: '#EADFC8',
    surface: '#FFFFFF',
    border: '#E8DCC6',
    textSecondary: '#7C6A51',
    accent: '#D9A441',
    accentStrong: '#8A6508',
    accentText: '#241A05',
    accentSoft: 'rgba(217, 164, 65, 0.18)',
    accentGradientStart: '#F5D06A',
    accentGradientEnd: '#D9A441',
    success: '#2E7D4F',
    danger: '#B42318',
    dangerSoft: 'rgba(180, 35, 24, 0.08)',
  },
  dark: {
    text: '#F7F1E5',
    background: '#0F0D09',
    backgroundElement: '#1E1A13',
    backgroundSelected: '#2A241A',
    surface: '#181510',
    border: '#2F281D',
    textSecondary: '#B5A78E',
    accent: '#E8B94D',
    accentStrong: '#F0C966',
    accentText: '#241A05',
    accentSoft: 'rgba(232, 185, 77, 0.14)',
    accentGradientStart: '#F0C966',
    accentGradientEnd: '#C9951F',
    success: '#71D19F',
    danger: '#FF7A6B',
    dangerSoft: 'rgba(255, 122, 107, 0.12)',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
