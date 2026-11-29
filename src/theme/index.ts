import { useColorScheme } from 'react-native';
import { darkColors, lightColors } from './colors';
import { typography } from './typography';

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };

export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 };

export function useTheme() {
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? darkColors : lightColors;
  return { colors, typography, spacing, radius, scheme: scheme ?? 'light' };
}

export { typography, spacing as themeSpacing };
