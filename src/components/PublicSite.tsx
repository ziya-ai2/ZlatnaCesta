import React, { useRef, useState } from 'react';
import { Menu, Settings2, X } from 'lucide-react';
import { Lang, SiteConfig } from '../types/site';
import { onlyDigits, tr } from '../utils/helpers';
import { SectionRenderer } from './SectionRenderer';

interface Props {
  config: SiteConfig;
  lang: Lang;
  onToggleLang: () => void;
  onOpenAdmin?: () => void;
  isPreview?: boolean;
}

export const PublicSite: React.FC<Props> = ({
  config,
  lang,
  onToggleLang,
  onOpenAdmin,
  isPreview = false,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<string | undefined>(undefined);
  const siteRef = useRef<HTMLDivElement>(null);

  const navSections = config.sections.filter((s) => s.enabled && s.showInNav);

  const cssVars = {
    '--zc-primary': config.theme.primary,
    '--zc-accent': config.theme.accent,
    '--zc-ink': config.theme.ink,
    '--zc-bg': config.theme.background,
    '--zc-surface': config.theme.surface,
    '--zc-head-font': `"${config.theme.headingFont}", "Barlow Condensed", sans-serif`,
    '--zc-body-font': `"${config.theme.bodyFont}", system-ui, sans-serif`,
    '--zc-head-style': config.theme.headingItalic ? 'italic' : 'normal',
    '--zc-radius':
      config.theme.radius === 'sharp'
        ? '2px'
        : config.theme.radius === 'pill'
        ? '22px'
        : '12px',
    '--zc-btn-radius':
      config.theme.buttonStyle === 'pill'
        ? '999px'
        : config.theme.radius === 'sharp'
        ? '2px'
        : '10px',
    '--zc-band-pad':
      config.theme.sectionSpacing === 'compact'
        ? 'clamp(40px, 5vw, 68px)'
        : config.theme.sectionSpacing === 'spacious'
        ? 'clamp(84px, 11vw, 136px)'
        : 'clamp(64px, 8vw, 104px)',
    '--zc-base-size':
      config.theme.scale === 'compact'
        ? '15.5px'
        : config.theme.scale === 'large'
        ? '18.5px'
        : '17px',
  } as React.CSSProperties;

  return (
    <div
      ref={siteRef}
      className="zc-site"
      style={cssVars}
      data-card-style={config.theme.cardStyle}
      data-btn-style={config.theme.buttonStyle}
      data-header-style={config.theme.headerStyle}
    >
      <header className="zc-header">
        <div className="zc-header-in">
          <a className="zc-mark" href="#top">
            {config.settings.logo ? (
              <img src={config.settings.logo} alt={config.settings.brandName} />
            ) : (
              <>
                {config.settings.brandName} <span>{config.settings.brandAccent}</span>
              </>
            )}
          </a>

          <nav className="zc-nav" aria-label="Main navigation">
            {navSections.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {tr(s.navLabel, lang)}
              </a>
            ))}
          </nav>

          <div className="zc-header-actions">
            <button
              type="button"
              className="zc-lang-btn"
              onClick={onToggleLang}
              aria-label={lang === 'sr' ? 'Switch to English' : 'Prebaci na srpski'}
            >
              {lang === 'sr' ? 'EN' : 'SR'}
            </button>

            {!isPreview && onOpenAdmin && (
              <button
                type="button"
                className="zc-admin-link"
                onClick={onOpenAdmin}
                title="Open Admin Studio"
              >
                <Settings2 size={15} />
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              className="zc-mobile-toggle"
              aria-label="Toggle menu"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        <div className={`zc-mobile-drawer ${mobileOpen ? 'open' : ''}`}>
          {navSections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={() => setMobileOpen(false)}
            >
              {tr(s.navLabel, lang)}
            </a>
          ))}
        </div>
      </header>

      <main id="top">
        {config.sections.map((section) => (
          <SectionRenderer
            key={section.id}
            section={section}
            config={config}
            lang={lang}
            selectedJobName={selectedJob}
            onSelectJob={(name) => setSelectedJob(name)}
          />
        ))}
      </main>

      <footer className="zc-footer">
        <div className="zc-footer-in">
          <a className="zc-mark" href="#top">
            {config.settings.logo ? (
              <img src={config.settings.logo} alt={config.settings.brandName} />
            ) : (
              <>
                {config.settings.brandName} <span>{config.settings.brandAccent}</span>
              </>
            )}
          </a>
          <a href={`tel:+${onlyDigits(config.settings.phone)}`}>
            {config.settings.phone}
          </a>
          {config.settings.instagram && (
            <a
              href={config.settings.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
          )}
          {config.settings.website && (
            <a
              href={config.settings.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              {config.settings.website.replace(/^https?:\/\/(www\.)?|\/$/g, '')}
            </a>
          )}
          <p className="zc-footer-note">{tr(config.settings.footerNote, lang)}</p>
        </div>
      </footer>
    </div>
  );
};
