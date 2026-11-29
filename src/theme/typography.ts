import { Platform, TextStyle } from 'react-native';

const fontFamily = Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' });

function style(size: number, weight: TextStyle['fontWeight'], lineHeight: number): TextStyle {
  return { fontFamily, fontSize: size, fontWeight: weight, lineHeight };
}

export const typography = {
  largeTitle: style(34, '700', 41),
  title1: style(28, '700', 34),
  title2: style(22, '700', 28),
  headline: style(17, '600', 22),
  body: style(17, '400', 23),
  subhead: style(15, '400', 20),
  footnote: style(13, '400', 18),
  caption: style(12, '500', 16),
};
