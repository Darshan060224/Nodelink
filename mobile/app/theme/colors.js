/**
 * NodeLink Color Palette
 * A modern, vibrant color system with dark and light themes
 */

const palette = {
  // Primary colors
  teal: {
    50: '#E0F7F6',
    100: '#B3EBE9',
    200: '#80DEDB',
    300: '#4DD0CD',
    400: '#26C6C2',
    500: '#00BCB7', // Primary accent color
    600: '#00ABA7',
    700: '#009693',
    800: '#008280',
    900: '#006160',
  },

  // Secondary colors
  magenta: {
    50: '#FCE4EC',
    100: '#F8BBD0',
    200: '#F48FB1',
    300: '#F06292',
    400: '#EC407A',
    500: '#E91E63', // Secondary accent color
    600: '#D81B60',
    700: '#C2185B',
    800: '#AD1457',
    900: '#880E4F',
  },

  // Neutrals
  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },

  // Status colors
  success: {
    light: '#81C784',
    main: '#4CAF50',
    dark: '#388E3C',
  },
  warning: {
    light: '#FFB74D',
    main: '#FF9800',
    dark: '#F57C00',
  },
  error: {
    light: '#E57373',
    main: '#F44336',
    dark: '#D32F2F',
  },
  info: {
    light: '#64B5F6',
    main: '#2196F3',
    dark: '#1976D2',
  },
};

const darkTheme = {
  mode: 'dark',
  background: {
    primary: '#121212',
    secondary: '#1E1E1E',
    card: '#2C2C2C',
    elevated: '#383838',
    input: '#383838',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#B0B0B0',
    disabled: '#6E6E6E',
    hint: '#9E9E9E',
    link: palette.teal[300],
  },
  accent: {
    primary: palette.teal[500],
    secondary: palette.magenta[500],
  },
  border: {
    light: 'rgba(255, 255, 255, 0.1)',
    medium: 'rgba(255, 255, 255, 0.15)',
    strong: 'rgba(255, 255, 255, 0.25)',
  },
  status: {
    online: palette.success.main,
    away: palette.warning.main,
    busy: palette.error.main,
    offline: palette.gray[500],
  },
  shadow: {
    color: 'rgba(0, 0, 0, 0.5)',
  },
};

const lightTheme = {
  mode: 'light',
  background: {
    primary: '#FFFFFF',
    secondary: '#F5F5F5',
    card: '#FFFFFF',
    elevated: '#FFFFFF',
    input: '#F5F5F5',
  },
  text: {
    primary: '#212121',
    secondary: '#757575',
    disabled: '#BDBDBD',
    hint: '#9E9E9E',
    link: palette.teal[700],
  },
  accent: {
    primary: palette.teal[600],
    secondary: palette.magenta[600],
  },
  border: {
    light: 'rgba(0, 0, 0, 0.05)',
    medium: 'rgba(0, 0, 0, 0.1)',
    strong: 'rgba(0, 0, 0, 0.2)',
  },
  status: {
    online: palette.success.main,
    away: palette.warning.main,
    busy: palette.error.main,
    offline: palette.gray[500],
  },
  shadow: {
    color: 'rgba(0, 0, 0, 0.15)',
  },
};

export { palette, darkTheme, lightTheme };
