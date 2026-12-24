import { Lang, LocalizedText, ThemeConfig } from '../types/site';

export function tr(text: LocalizedText | undefined, lang: Lang): string {
  if (!text) return '';
  return text[lang] || text.en || text.sr || '';
}

export function onlyDigits(value: string): string {
  return String(value || '').replace(/\D/g, '');
}

export function extractInstagramCode(url: string): string | null {
  const match = /^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(?:reels?|p)\/([\w-]+)/.exec(
    (url || '').trim()
  );
  return match ? match[1] : null;
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}

export function applyThemeCssVars(theme: ThemeConfig, target: HTMLElement = document.documentElement): void {
  const radiusMap = {
    sharp: '2px',
    modern: '12px',
    pill: '22px',
  };
  const btnRadiusMap = {
    solid: radiusMap[theme.radius],
    outline: radiusMap[theme.radius],
    pill: '999px',
  };
  const spacingMap = {
    compact: 'clamp(40px, 5vw, 68px)',
    comfortable: 'clamp(64px, 8vw, 104px)',
    spacious: 'clamp(84px, 11vw, 136px)',
  };
  const scaleMap = {
    compact: '15.5px',
    normal: '17px',
    large: '18.5px',
  };

  target.style.setProperty('--zc-primary', theme.primary);
  target.style.setProperty('--zc-accent', theme.accent);
  target.style.setProperty('--zc-ink', theme.ink);
  target.style.setProperty('--zc-bg', theme.background);
  target.style.setProperty('--zc-surface', theme.surface);
  target.style.setProperty('--zc-head-font', `"${theme.headingFont}", "Barlow Condensed", sans-serif`);
  target.style.setProperty('--zc-body-font', `"${theme.bodyFont}", system-ui, sans-serif`);
  target.style.setProperty('--zc-head-style', theme.headingItalic ? 'italic' : 'normal');
  target.style.setProperty('--zc-radius', radiusMap[theme.radius]);
  target.style.setProperty('--zc-btn-radius', btnRadiusMap[theme.buttonStyle]);
  target.style.setProperty('--zc-band-pad', spacingMap[theme.sectionSpacing]);
  target.style.setProperty('--zc-base-size', scaleMap[theme.scale]);
}
