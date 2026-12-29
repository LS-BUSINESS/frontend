'use client';

import { createTheme, alpha } from '@mui/material/styles';

export const ACCENT = '#ff6d33';
export const CHARCOAL = '#191a1f';

const softShadow = '0 1px 2px rgba(16,24,40,0.04), 0 4px 16px rgba(16,24,40,0.06)';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: ACCENT, dark: '#e5531a', light: '#ff8a5c', contrastText: '#ffffff' },
    secondary: { main: CHARCOAL, contrastText: '#ffffff' },
    success: { main: '#16a34a' },
    warning: { main: '#f59e0b' },
    error: { main: '#dc2626' },
    background: { default: '#ffffff', paper: '#ffffff' },
    text: { primary: '#191a1f', secondary: '#6b7280' },
    divider: '#ececf0',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'var(--font-inter), var(--font-kantumruy), system-ui, -apple-system, "Segoe UI", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontWeight: 700, letterSpacing: '-0.01em' },
    h4: { fontWeight: 700, letterSpacing: '-0.01em' },
    h5: { fontWeight: 650 },
    h6: { fontWeight: 650 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: '#ffffff', WebkitFontSmoothing: 'antialiased' },
        '.mono': { fontFamily: 'var(--font-mono), ui-monospace, monospace' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, paddingInline: 18 },
        sizeLarge: { paddingBlock: 12, fontSize: '1rem' },
        outlined: { borderColor: '#e4e4e9' },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { borderRadius: 16, border: '1px solid #ececf0', boxShadow: softShadow },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: { borderRadius: 16 },
        elevation1: { boxShadow: softShadow },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 1.5 },
        },
        notchedOutline: { borderColor: '#e4e4e9' },
      },
    },
    MuiInputLabel: {
      // Khmer vowels and subscripts are taller than the label's line box; only cut long labels sideways.
      styleOverrides: { root: { overflow: 'clip visible' } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600, borderRadius: 8 } },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { backgroundColor: CHARCOAL, fontSize: 12 } },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          '&.Mui-selected': {
            backgroundColor: CHARCOAL,
            color: '#fff',
            '&:hover': { backgroundColor: alpha(CHARCOAL, 0.9) },
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: { root: { boxShadow: 'none' } },
    },
    MuiTableCell: {
      styleOverrides: { head: { fontWeight: 650, color: '#6b7280', fontSize: 13 } },
    },
  },
});

export default theme;
