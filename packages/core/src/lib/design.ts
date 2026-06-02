export type DesignPalette = {
  bg: string;
  text: string;
  accent: string;
};

export type DesignFonts = {
  display: string;
  body: string;
};

export type DesignTypeScale = {
  hero: number;
  body: number;
};

export type DesignSystem = {
  palette: DesignPalette;
  fonts: DesignFonts;
  typeScale: DesignTypeScale;
  radius: number;
};

export function designToCssVars(d: DesignSystem): Record<string, string> {
  return {
    '--or-bg': d.palette.bg,
    '--or-text': d.palette.text,
    '--or-accent': d.palette.accent,
    '--or-font-display': d.fonts.display,
    '--or-font-body': d.fonts.body,
    '--or-size-hero': `${d.typeScale.hero}px`,
    '--or-size-body': `${d.typeScale.body}px`,
    '--or-radius': `${d.radius}px`,
  };
}

export function cssVarsToString(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
}

export const defaultDesign: DesignSystem = {
  palette: {
    bg: '#ffffff',
    text: '#171717',
    accent: '#000000',
  },
  fonts: {
    display: 'Georgia, "Times New Roman", serif',
    body: '-apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif',
  },
  typeScale: {
    hero: 32,
    body: 11,
  },
  radius: 4,
};
