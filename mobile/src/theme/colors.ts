export const colors = {
  // Brand Dark Bronze Theme Colors
  background: '#120B05',       // Obsidian/Darkest Bronze background
  surface: '#1D120A',          // Deep Cocoa/Card surface
  surfaceElevated: '#281A10',  // Slightly lighter brown for nested cards/headers
  border: '#2E1E12',           // Muted bronze border
  borderActive: '#543621',     // Active bronze border
  
  // Accents
  primary: '#C99B6A',          // Gold Accent (highlights, primary icons/text)
  secondary: '#A78D78',        // Warm Taupe (secondary elements, headers)
  muted: '#6E473B',            // Dark Rust (borders, icons, inactive buttons)
  softText: '#BEB5A9',         // Warm Gray (subtitles, secondary text)
  cream: '#E1D4C2',            // Warm Cream (main text, primary titles)
  white: '#FFFFFF',
  
  // Status Colors (themed to match bronze palette)
  success: '#5A7A5A',          // Muted Sage Green
  successBg: 'rgba(90, 122, 90, 0.15)',
  warning: '#7A6040',          // Muted Amber-Brown
  warningBg: 'rgba(122, 96, 64, 0.15)',
  danger: '#7A3A30',           // Deep Rust Red
  dangerBg: 'rgba(122, 58, 48, 0.15)',
  info: '#4A6070',             // Muted Slate Blue
  infoBg: 'rgba(74, 96, 112, 0.15)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 10.0,
    elevation: 12,
  },
};
