// src/theme/theme.js

// 1. CORE BRAND TOKENS (Never change, regardless of light/dark mode)
export const tokens = {
  brand: {
    primaryGold: "#C9952A",      // V3 JSM Gold
    hoverGold: "#B58422",        // Slightly darker gold for hover states
    crimsonRed: "#B01C1C",       // V3 Deep Crimson
    hoverCrimson: "#8F1515",     // Darker crimson for hover states
  },
  typography: {
    fontPrimary: "'DM Sans', sans-serif",
    fontSerif: "'Cormorant Garamond', serif",
  }
};

// 2. LIGHT MODE PALETTE
export const lightTheme = {
  name: "light",
  colors: {
    background: {
      main: "#FDFDFD",           // Crisp paper white
      paper: "#FFFFFF",          // Pure white for cards
      elevated: "#F8FAFC",       // Slight contrast for modals/dropdowns
    },
    text: {
      primary: "#1A1A1A",        // Sharp off-black
      secondary: "#555555",      // Professional grey
    },
    border: {
      glass: "rgba(176, 28, 28, 0.15)", // Very subtle crimson tint for borders
    }
  }
};

// 3. DARK MODE PALETTE (The V3 Premium Look)
export const darkTheme = {
  name: "dark",
  colors: {
    background: {
      main: "#060608",           // Deep Matte Charcoal (The signature V3 background)
      paper: "#0D0D10",          // Slightly elevated for cards
      elevated: "#111116",       // Highest elevation (navbars, stats bars)
    },
    text: {
      primary: "#F0EDE8",        // Creamy White (Prevents eye strain)
      secondary: "#A19D98",      // Muted Silver/Grey
    },
    border: {
      glass: "rgba(255, 255, 255, 0.08)", // Crisp, barely-there white lines
    }
  }
};

// 4. THE INJECTOR FUNCTION
// This function maps the JS objects above into standard CSS variables.
export const applyThemeToRoot = (theme) => {
  const root = document.documentElement;

  // Backgrounds
  root.style.setProperty('--bg-main', theme.colors.background.main);
  root.style.setProperty('--card-bg', theme.colors.background.paper);
  root.style.setProperty('--bg-elevated', theme.colors.background.elevated);

  // Text
  root.style.setProperty('--text-main', theme.colors.text.primary);
  root.style.setProperty('--text-sub', theme.colors.text.secondary);

  // Borders
  root.style.setProperty('--glass-border', theme.colors.border.glass);

  // Brand Accents (Consistent across both themes)
  root.style.setProperty('--accent-primary', tokens.brand.primaryGold);
  root.style.setProperty('--accent-hover', tokens.brand.hoverGold);
  root.style.setProperty('--accent-red', tokens.brand.crimsonRed);
  root.style.setProperty('--accent-red-hover', tokens.brand.hoverCrimson);

  // Fonts
  root.style.setProperty('--ff-sans', tokens.typography.fontPrimary);
  root.style.setProperty('--ff-display', tokens.typography.fontSerif);
};