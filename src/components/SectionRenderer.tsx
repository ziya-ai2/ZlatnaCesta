import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileCheck2,
  MessageCircle,
  Phone,
  Play,
  Quote,
  Sparkles,
  Users,
} from 'lucide-react';
import { Lang, SiteConfig, SiteSection } from '../types/site';
import { extractInstagramCode, onlyDigits, tr } from '../utils/helpers';
import { ScooterIllustration } from './ScooterIllustration';

interface Props {
  section: SiteSection;
  config: SiteConfig;
  lang: Lang;
  selectedJobName?: string;
  onSelectJob?: (jobName: string) => void;
}

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  Users: <Users size={22} />,
  FileCheck2: <FileCheck2 size={22} />,
  Building2: <Building2 size={22} />,
  Sparkles: <Sparkles size={22} />,
};

export const SectionRenderer: React.FC<Props> = ({
  section,
  config,
  lang,
  selectedJobName,
  onSelectJob,
}) => {
  const [playingReels, setPlayingReels] = useState<Record<string, boolean>>({});
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [generatedMsg, setGeneratedMsg] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const reelsRef = useRef<HTMLUListElement>(null);

  if (!section.enabled) return null;

  const themeClass = `zc-theme-${section.theme || 'default'}`;

  // Collect active jobs from any services_jobs section for dynamic job dropdowns
  const activeJobs = config.sections
    .filter((s) => s.enabled && s.type === 'services_jobs' && s.servicesJobs)
    .flatMap((s) => s.servicesJobs!.jobs.filter((j) => j.show));

  if (section.type === 'hero' && section.hero) {
    const h = section.hero;
    return (
      <section
        id={section.id}
        className={`zc-hero ${h.showIllustration ? '' : 'no-art'}`}
      >
        {h.showIllustration && <ScooterIllustration />}
        <div className="zc-hero-in">
          {section.badge && tr(section.badge, lang) && (
            <div className="zc-badge">
              <Sparkles size={14} />
              <span>{tr(section.badge, lang)}</span>
            </div>
          )}
          <h1>{tr(section.title, lang)}</h1>
          {section.subtitle && <p>{tr(section.subtitle, lang)}</p>}
          <div className="zc-cta">
            <a className="zc-btn" href={`tel:+${onlyDigits(config.settings.phone)}`}>
              <Phone size={18} />
              <span>
                {tr(h.primaryCtaText, lang)} {config.settings.phone}
              </span>
            </a>
            {tr(h.secondaryCtaText, lang) && (
              <a className="zc-btn alt" href={h.secondaryCtaHref || '#work'}>
                {tr(h.secondaryCtaText, lang)}
              </a>
            )}
          </div>
          {h.highlights?.length > 0 && (
            <ul className="zc-highlights">
              {h.highlights.map((item, idx) => (
                <li key={idx}>
                  <Check size={14} />
                  <span>{tr(item, lang)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    );
  }

  if (section.type === 'stats' && section.stats) {
    return (
      <section id={section.id} className={`zc-band ${themeClass}`}>
        <div className="zc-in">
          {tr(section.title, lang) && <h2>{tr(section.title, lang)}</h2>}
          {section.subtitle && tr(section.subtitle, lang) && (
            <p style={{ marginTop: 12, opacity: 0.85 }}>{tr(section.subtitle, lang)}</p>
          )}
          <div className="zc-stats-grid">
            {section.stats.items.map((st) => (
              <div key={st.id} className="zc-card">
                <div className="zc-stat-val">{st.value}</div>
                <div className="zc-stat-lbl">{tr(st.label, lang)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'services_jobs' && section.servicesJobs) {
    const sj = section.servicesJobs;
    const visibleJobs = sj.jobs.filter((j) => j.show);
    return (
      <section id={section.id} className={`zc-band ${themeClass}`}>
        <div className="zc-in">
          <h2>{tr(section.title, lang)}</h2>
          <div className="zc-svc-grid">
            {sj.services.map((srv) => (
              <div key={srv.id} className="zc-card">
                <div className="zc-svc-icon">
                  {SERVICE_ICONS[srv.icon] || <Sparkles size={22} />}
                </div>
                <h3>{tr(srv.title, lang)}</h3>
                <p>{tr(srv.description, lang)}</p>
              </div>
            ))}
          </div>

          <div className="zc-jobs-wrap">
            <div>
              <h2>{tr(sj.jobsTitle, lang)}</h2>
              <p style={{ marginTop: 14 }}>{tr(sj.jobsSubtitle, lang)}</p>
            </div>
            <ul className="zc-jobs-list">
              {visibleJobs.map((job) => {
                const name = tr(job.name, lang);
                return (
                  <li key={job.id}>
                    <div>
                      <div className="zc-job-name">{name}</div>
                      {job.tag && tr(job.tag, lang) && (
                        <span className="zc-job-tag">{tr(job.tag, lang)}</span>
                      )}
                    </div>
                    <a
                      className="zc-btn"
                      href="#apply"
                      onClick={() => onSelectJob?.(name)}
                    >
                      {lang === 'sr' ? 'Prijavi se' : 'Apply'}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'reels' && section.reels) {
    const visibleReels = section.reels.reels.filter(
      (r) => r.show && extractInstagramCode(r.url)
    );
    if (visibleReels.length === 0) return null;

    const scrollReels = (dir: number) => {
      reelsRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
    };

    return (
      <section id={section.id} className={`zc-band ${themeClass}`}>
        <div className="zc-in">
          <div className="zc-rhead">
            <div>
              <h2>{tr(section.title, lang)}</h2>
              {section.subtitle && (
                <p style={{ marginTop: 12 }}>{tr(section.subtitle, lang)}</p>
              )}
            </div>
            <div className="zc-rnav">
              <button
                className="zc-btn alt"
                type="button"
                aria-label="Previous reels"
                onClick={() => scrollReels(-1)}
              >
                <ArrowLeft size={20} />
              </button>
              <button
                className="zc-btn alt"
                type="button"
                aria-label="Next reels"
                onClick={() => scrollReels(1)}
              >
                <ArrowRight size={20} />
              </button>
            </div>
          </div>

          <ul ref={reelsRef} className="zc-reels-track" aria-label="Instagram reels">
            {visibleReels.map((r) => {
              const code = extractInstagramCode(r.url)!;
              const isPlaying = Boolean(playingReels[r.id]);
              return (
                <li key={r.id}>
                  <div className={`zc-reel ${r.cover ? 'has-pic' : ''}`}>
                    {isPlaying ? (
                      <iframe
                        src={`https://www.instagram.com/reel/${code}/embed/`}
                        title={tr(r.title, lang)}
                        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                      />
                    ) : (
                      <>
                        {r.cover && <img src={r.cover} alt="" loading="lazy" />}
                        <button
                          type="button"
                          className="zc-reel-btn"
                          onClick={() =>
                            setPlayingReels((prev) => ({ ...prev, [r.id]: true }))
                          }
                        >
                          {r.views && (
                            <>
                              <span className="zc-reel-views">{r.views}</span>
                              <span style={{ fontWeight: 600 }}>
                                {lang === 'sr' ? 'pregleda' : 'views'}
                              </span>
                            </>
                          )}
                          <span className="zc-reel-play">
                            <Play size={28} fill="currentColor" />
                          </span>
                          <span className="zc-reel-title">{tr(r.title, lang)}</span>
                        </button>
                      </>
                    )}
                  </div>
                  <a
                    className="zc-reel-ext"
                    href={`https://www.instagram.com/reel/${code}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{lang === 'sr' ? 'Otvori na Instagramu' : 'Open on Instagram'}</span>
                    <ExternalLink size={14} />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    );
  }

  if (section.type === 'benefits' && section.benefits) {
    return (
      <section id={section.id} className={`zc-band ${themeClass}`}>
        <div className="zc-in">
          <h2>{tr(section.title, lang)}</h2>
          <ul className="zc-benefits-list">
            {section.benefits.items.map((item) => (
              <li key={item.id}>
                <h3>{tr(item.title, lang)}</h3>
                <p>{tr(item.description, lang)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  if (section.type === 'steps_faq' && section.stepsFaq) {
    const sf = section.stepsFaq;
    return (
      <section id={section.id} className={`zc-band ${themeClass}`}>
        <div className="zc-in">
          <h2>{tr(section.title, lang)}</h2>
          <ol className="zc-steps">
            {sf.steps.map((step) => (
              <li key={step.id}>
                <h3>{tr(step.title, lang)}</h3>
                <p>{tr(step.description, lang)}</p>
              </li>
            ))}
          </ol>

          {sf.faqs.length > 0 && (
            <div className="zc-ask">
              <h2>{tr(sf.faqTitle, lang)}</h2>
              <div>
                {sf.faqs.map((f, idx) => (
                  <details key={f.id} className="zc-faq-item" open={idx === 0}>
                    <summary>
                      <span>{tr(f.q, lang)}</span>
                      <ChevronDown size={18} />
                    </summary>
                    <p>{tr(f.a, lang)}</p>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  if (section.type === 'testimonials' && section.testimonials) {
    return (
      <section id={section.id} className={`zc-band ${themeClass}`}>
        <div className="zc-in">
          <h2>{tr(section.title, lang)}</h2>
          {section.subtitle && tr(section.subtitle, lang) && (
            <p style={{ marginTop: 12 }}>{tr(section.subtitle, lang)}</p>
          )}
          <div className="zc-cards-grid zc-cards-cols-3">
            {section.testimonials.items.map((t) => (
              <div key={t.id} className="zc-card">
                <Quote size={24} style={{ opacity: 0.4, marginBottom: 12 }} />
                <p style={{ fontSize: 16, marginBottom: 18 }}>"{tr(t.quote, lang)}"</p>
                <div style={{ fontWeight: 700 }}>{t.author}</div>
                <div style={{ fontSize: 13, opacity: 0.75 }}>{tr(t.role, lang)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'custom_cards' && section.customCards) {
    const cols = section.customCards.columns || 3;
    return (
      <section id={section.id} className={`zc-band ${themeClass}`}>
        <div className="zc-in">
          <h2>{tr(section.title, lang)}</h2>
          {section.subtitle && tr(section.subtitle, lang) && (
            <p style={{ marginTop: 12 }}>{tr(section.subtitle, lang)}</p>
          )}
          <div className={`zc-cards-grid zc-cards-cols-${cols}`}>
            {section.customCards.items.map((card) => (
              <div key={card.id} className="zc-card">
                {card.badge && tr(card.badge, lang) && (
                  <span className="zc-job-tag" style={{ marginBottom: 10 }}>
                    {tr(card.badge, lang)}
                  </span>
                )}
                <h3 style={{ fontSize: 28, marginBottom: 8 }}>{tr(card.title, lang)}</h3>
                <p>{tr(card.description, lang)}</p>
                {card.linkText && tr(card.linkText, lang) && card.linkUrl && (
                  <a
                    href={card.linkUrl}
                    className="zc-btn alt"
                    style={{ marginTop: 16, minHeight: 42, padding: '8px 16px' }}
                  >
                    {tr(card.linkText, lang)}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'custom_banner' && section.customBanner) {
    const b = section.customBanner;
    return (
      <section id={section.id} className={`zc-band ${themeClass}`}>
        <div
          className="zc-in"
          style={{
            textAlign: b.align === 'center' ? 'center' : 'left',
            display: 'flex',
            flexDirection: 'column',
            alignItems: b.align === 'center' ? 'center' : 'flex-start',
            gap: 16,
          }}
        >
          <h2>{tr(section.title, lang)}</h2>
          <p>{tr(b.body, lang)}</p>
          {tr(b.ctaText, lang) && (
            <a className="zc-btn" href={b.ctaHref || '#apply'}>
              {tr(b.ctaText, lang)}
            </a>
          )}
        </div>
      </section>
    );
  }

  if (section.type === 'apply_form' && section.applyForm) {
    const af = section.applyForm;

    const getFieldValue = (fieldKey: string, defaultVal: string) => {
      if (fieldKey === 'job' && selectedJobName && formValues[fieldKey] === undefined) {
        return selectedJobName;
      }
      return formValues[fieldKey] ?? defaultVal;
    };

    const handleFormSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const lines: string[] = [
        lang === 'sr'
          ? `Zdravo ${config.settings.brandName} ${config.settings.brandAccent}, šaljem prijavu:`
          : `Hello ${config.settings.brandName} ${config.settings.brandAccent}, here are my details:`,
      ];
      af.fields.forEach((f) => {
        const lbl = tr(f.label, lang);
        let defaultOpt = '';
        if (f.type === 'select') {
          if (f.useJobsList && activeJobs.length > 0) {
            defaultOpt = tr(activeJobs[0].name, lang);
          } else if (f.options && f.options.length > 0) {
            defaultOpt = tr(f.options[0].label, lang);
          }
        }
        const val = getFieldValue(f.key, defaultOpt).trim();
        if (val) lines.push(`${lbl}: ${val}`);
      });
      setGeneratedMsg(lines.join('\n'));
      setCopied(false);
    };

    const waHref = `https://wa.me/${onlyDigits(config.settings.whatsapp)}?text=${encodeURIComponent(
      generatedMsg
    )}`;

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(generatedMsg);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    };

    return (
      <section id={section.id} className={`zc-band ${themeClass}`}>
        <div className="zc-in zc-apply-grid">
          <div>
            <h2>{tr(section.title, lang)}</h2>
            <a
              className="zc-big-phone"
              href={`tel:+${onlyDigits(config.settings.phone)}`}
            >
              {config.settings.phone}
            </a>
            {section.subtitle && <p>{tr(section.subtitle, lang)}</p>}
          </div>

          <form className="zc-form-card" onSubmit={handleFormSubmit}>
            {af.fields.map((field) => {
              const labelText = tr(field.label, lang);
              const placeholderText = tr(field.placeholder, lang);
              const isFull = field.width === 'full' || field.type === 'textarea';

              if (field.type === 'select') {
                const jobOpts = field.useJobsList
                  ? activeJobs.map((j) => tr(j.name, lang))
                  : [];
                const extraOpts = (field.options || []).map((o) => tr(o.label, lang));
                const allOpts = [...jobOpts, ...extraOpts];
                const currentVal = getFieldValue(field.key, allOpts[0] || '');

                return (
                  <label
                    key={field.id}
                    className={`zc-field ${isFull ? 'full' : ''}`}
                  >
                    <span>{labelText}</span>
                    <select
                      required={field.required}
                      value={currentVal}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                    >
                      {allOpts.map((opt, idx) => (
                        <option key={idx} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              }

              if (field.type === 'textarea') {
                return (
                  <label key={field.id} className="zc-field full">
                    <span>{labelText}</span>
                    <textarea
                      required={field.required}
                      placeholder={placeholderText}
                      value={getFieldValue(field.key, '')}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                    />
                  </label>
                );
              }

              return (
                <label
                  key={field.id}
                  className={`zc-field ${isFull ? 'full' : ''}`}
                >
                  <span>{labelText}</span>
                  <input
                    type={field.type}
                    required={field.required}
                    placeholder={placeholderText}
                    value={getFieldValue(field.key, '')}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                  />
                </label>
              );
            })}

            <button className="zc-btn zc-field full" type="submit">
              {tr(af.submitText, lang)}
            </button>

            {generatedMsg && (
              <div className="zc-field full" style={{ marginTop: 8 }}>
                <span>{tr(af.messageLabel, lang)}</span>
                <textarea
                  rows={5}
                  value={generatedMsg}
                  onChange={(e) => setGeneratedMsg(e.target.value)}
                />
                <div className="zc-cta" style={{ marginTop: 8 }}>
                  <a
                    className="zc-btn"
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={18} />
                    <span>{tr(af.whatsappButtonText, lang)}</span>
                  </a>
                  <button className="zc-btn alt" type="button" onClick={handleCopy}>
                    <Copy size={18} />
                    <span>
                      {copied
                        ? lang === 'sr'
                          ? 'Kopirano!'
                          : 'Copied!'
                        : tr(af.copyButtonText, lang)}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </section>
    );
  }

  return null;
};
