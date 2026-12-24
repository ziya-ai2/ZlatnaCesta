import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  History,
  Layout,
  Lock,
  LogOut,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { THEME_PRESETS } from '../data/defaultSite';
import {
  FormField,
  FormFieldType,
  Lang,
  LocalizedText,
  SectionTheme,
  SectionType,
  SiteConfig,
  SiteSection,
  SiteSnapshot,
  ThemeConfig,
} from '../types/site';
import { uid } from '../utils/helpers';
import { createSectionFromTemplate, SECTION_TEMPLATES } from '../utils/sectionTemplates';
import {
  hasCustomAdminPassword,
  isAdminAuthenticated,
  loadSnapshots,
  logoutAdmin,
  resetSiteConfig,
  saveSiteConfig,
  setAdminPassword,
  verifyAdminPassword,
} from '../utils/storage';
import { PublicSite } from './PublicSite';

interface Props {
  config: SiteConfig;
  onUpdateLive: (next: SiteConfig) => void;
  onExitAdmin: () => void;
}

type AdminTab = 'sections' | 'fields' | 'uiux' | 'publish';

export const AdminStudio: React.FC<Props> = ({ config, onUpdateLive, onExitAdmin }) => {
  const [authed, setAuthed] = useState(isAdminAuthenticated);
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [draft, setDraft] = useState<SiteConfig>(() => structuredClone(config));
  const [tab, setTab] = useState<AdminTab>('sections');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    config.sections[0]?.id || ''
  );
  const [showAddModal, setShowAddModal] = useState(false);
  const [previewLang, setPreviewLang] = useState<Lang>('en');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [snapshots, setSnapshots] = useState<SiteSnapshot[]>(() => loadSnapshots());
  const [newPass, setNewPass] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyAdminPassword(passInput);
    if (ok) {
      setAuthed(true);
      setAuthError('');
    } else {
      setAuthError('Incorrect passcode.');
    }
  };

  if (!authed) {
    return (
      <div className="adm-login-wrap">
        <form className="adm-login-card" onSubmit={handleLogin}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={22} color="#ffbf1f" />
            <h2 style={{ margin: 0, fontSize: 20 }}>Zlatna Cesta Admin Studio</h2>
          </div>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: 13 }}>
            {hasCustomAdminPassword()
              ? 'Enter your admin passcode to manage sections, fields, and UI/UX.'
              : 'First-time access: enter default passcode "zlatna2026" (you can change it inside).'}
          </p>
          <div className="adm-input-group">
            <label>Passcode</label>
            <input
              type="password"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder="Enter passcode..."
              autoFocus
              required
            />
          </div>
          {authError && (
            <div style={{ color: '#fca5a5', fontSize: 13, fontWeight: 600 }}>{authError}</div>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="adm-btn primary" style={{ flex: 1, justifyContent: 'center' }}>
              Sign In
            </button>
            <button type="button" className="adm-btn" onClick={onExitAdmin}>
              Back to Site
            </button>
          </div>
        </form>
      </div>
    );
  }

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handlePublish = () => {
    const saved = saveSiteConfig(draft, `Published (${draft.sections.length} sections)`);
    setDraft(saved);
    onUpdateLive(saved);
    setSnapshots(loadSnapshots());
    notify('Published live!');
  };

  const selectedSection = draft.sections.find((s) => s.id === selectedSectionId);

  const updateSection = (id: string, updater: (s: SiteSection) => SiteSection) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? updater(s) : s)),
    }));
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draft.sections.length) return;
    setDraft((prev) => {
      const next = [...prev.sections];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, sections: next };
    });
  };

  const duplicateSection = (section: SiteSection) => {
    const copy: SiteSection = {
      ...structuredClone(section),
      id: uid(section.type),
      title: {
        en: `${section.title.en} (Copy)`,
        sr: `${section.title.sr} (Kopija)`,
      },
    };
    setDraft((prev) => ({ ...prev, sections: [...prev.sections, copy] }));
    setSelectedSectionId(copy.id);
    notify('Section duplicated');
  };

  const deleteSection = (id: string) => {
    setDraft((prev) => {
      const next = prev.sections.filter((s) => s.id !== id);
      if (selectedSectionId === id) {
        setSelectedSectionId(next[0]?.id || '');
      }
      return { ...prev, sections: next };
    });
  };

  const addSection = (type: SectionType) => {
    const created = createSectionFromTemplate(type);
    setDraft((prev) => ({ ...prev, sections: [...prev.sections, created] }));
    setSelectedSectionId(created.id);
    setShowAddModal(false);
    notify('Section added');
  };

  const updateTheme = (patch: Partial<ThemeConfig>) => {
    setDraft((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...patch },
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1500000) {
      notify('Logo must be under 1.5 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({
          ...prev,
          settings: { ...prev.settings, logo: reader.result as string },
        }));
        notify('Logo loaded');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zlatna-cesta-content.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteConfig;
        if (parsed && Array.isArray(parsed.sections)) {
          setDraft(parsed);
          notify('Imported JSON into draft');
        } else {
          notify('Invalid JSON format');
        }
      } catch {
        notify('Could not parse JSON');
      }
    };
    reader.readAsText(file);
  };

  // Find first apply_form section for the Fields tab
  const formSection = draft.sections.find((s) => s.type === 'apply_form' && s.applyForm);

  const updateFormFields = (updater: (fields: FormField[]) => FormField[]) => {
    if (!formSection) return;
    updateSection(formSection.id, (sec) => ({
      ...sec,
      applyForm: sec.applyForm
        ? { ...sec.applyForm, fields: updater(sec.applyForm.fields) }
        : undefined,
    }));
  };

  return (
    <div className="adm-shell">
      <header className="adm-topbar">
        <div className="adm-brand">
          <button type="button" className="adm-btn" onClick={onExitAdmin}>
            <ArrowLeft size={15} />
            <span>Site</span>
          </button>
          <span>Zlatna Cesta</span>
          <span className="adm-brand-badge">Admin Studio</span>
        </div>

        <nav className="adm-tabs">
          <button
            type="button"
            className={`adm-tab ${tab === 'sections' ? 'active' : ''}`}
            onClick={() => setTab('sections')}
          >
            <Layout size={15} />
            <span>Sections</span>
          </button>
          <button
            type="button"
            className={`adm-tab ${tab === 'fields' ? 'active' : ''}`}
            onClick={() => setTab('fields')}
          >
            <FileText size={15} />
            <span>Fields &amp; Info</span>
          </button>
          <button
            type="button"
            className={`adm-tab ${tab === 'uiux' ? 'active' : ''}`}
            onClick={() => setTab('uiux')}
          >
            <Palette size={15} />
            <span>UI / UX</span>
          </button>
          <button
            type="button"
            className={`adm-tab ${tab === 'publish' ? 'active' : ''}`}
            onClick={() => setTab('publish')}
          >
            <History size={15} />
            <span>Publish &amp; Backup</span>
          </button>
        </nav>

        <div className="adm-actions">
          {statusMsg && (
            <span style={{ color: '#4ade80', fontWeight: 600, fontSize: 13 }}>
              <Check size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {statusMsg}
            </span>
          )}
          <button type="button" className="adm-btn gold" onClick={handlePublish}>
            <Save size={15} />
            <span>Publish Live</span>
          </button>
          <button
            type="button"
            className="adm-btn"
            title="Sign out"
            onClick={() => {
              logoutAdmin();
              setAuthed(false);
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <div className="adm-workspace">
        <aside className="adm-sidebar">
          {tab === 'sections' && (
            <>
              <div className="adm-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3>Page Sections ({draft.sections.length})</h3>
                  <button
                    type="button"
                    className="adm-btn primary"
                    style={{ padding: '5px 10px', fontSize: 12 }}
                    onClick={() => setShowAddModal((v) => !v)}
                  >
                    <Plus size={14} />
                    <span>Add Section</span>
                  </button>
                </div>

                {showAddModal && (
                  <div className="adm-subitem" style={{ borderColor: '#19a7f0' }}>
                    <div style={{ fontWeight: 700, fontSize: 12, color: '#38bdf8' }}>
                      Choose Section Type
                    </div>
                    {SECTION_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.type}
                        type="button"
                        className="adm-btn"
                        style={{ justifyContent: 'space-between', textAlign: 'left' }}
                        onClick={() => addSection(tpl.type)}
                      >
                        <div>
                          <div style={{ fontWeight: 700 }}>{tpl.label}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8' }}>{tpl.description}</div>
                        </div>
                        <Plus size={15} />
                      </button>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {draft.sections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className={`adm-section-row ${
                        sec.id === selectedSectionId ? 'selected' : ''
                      } ${!sec.enabled ? 'disabled' : ''}`}
                      onClick={() => setSelectedSectionId(sec.id)}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {sec.title.en || sec.type}
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>
                          {sec.type} • {sec.theme}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        title={sec.enabled ? 'Hide section' : 'Show section'}
                        onClick={(e) => {
                          e.stopPropagation();
                          updateSection(sec.id, (s) => ({ ...s, enabled: !s.enabled }));
                        }}
                      >
                        {sec.enabled ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        title="Move up"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(idx, -1);
                        }}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        title="Move down"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(idx, 1);
                        }}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        title="Duplicate"
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateSection(sec);
                        }}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        title="Delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSection(sec.id);
                        }}
                      >
                        <Trash2 size={14} color="#f87171" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {selectedSection && (
                <SectionEditor
                  section={selectedSection}
                  onChange={(next) => updateSection(selectedSection.id, () => next)}
                />
              )}
            </>
          )}

          {tab === 'fields' && (
            <>
              <div className="adm-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3>Application Form Fields</h3>
                  {formSection && (
                    <button
                      type="button"
                      className="adm-btn primary"
                      style={{ padding: '5px 10px', fontSize: 12 }}
                      onClick={() =>
                        updateFormFields((fields) => [
                          ...fields,
                          {
                            id: uid('fld'),
                            key: `field_${fields.length + 1}`,
                            type: 'text',
                            label: { en: 'New Field', sr: 'Novo polje' },
                            placeholder: { en: 'Enter value...', sr: 'Unesite...' },
                            required: false,
                            width: 'half',
                          },
                        ])
                      }
                    >
                      <Plus size={14} />
                      <span>Add Field</span>
                    </button>
                  )}
                </div>

                {!formSection ? (
                  <p style={{ color: '#94a3b8', fontSize: 13 }}>
                    No Application Form section found. Add one in the Sections tab.
                  </p>
                ) : (
                  formSection.applyForm!.fields.map((fld, idx) => (
                    <div key={fld.id} className="adm-subitem">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: 12, color: '#38bdf8' }}>
                          {fld.label.en} ({fld.type})
                        </strong>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            type="button"
                            className="adm-icon-btn"
                            onClick={() =>
                              updateFormFields((fields) => {
                                if (idx === 0) return fields;
                                const copy = [...fields];
                                [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                return copy;
                              })
                            }
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            className="adm-icon-btn"
                            onClick={() =>
                              updateFormFields((fields) => fields.filter((f) => f.id !== fld.id))
                            }
                          >
                            <Trash2 size={13} color="#f87171" />
                          </button>
                        </div>
                      </div>

                      <div className="adm-row-2">
                        <div className="adm-input-group">
                          <label>Label (EN)</label>
                          <input
                            value={fld.label.en}
                            onChange={(e) =>
                              updateFormFields((fields) =>
                                fields.map((f) =>
                                  f.id === fld.id
                                    ? { ...f, label: { ...f.label, en: e.target.value } }
                                    : f
                                )
                              )
                            }
                          />
                        </div>
                        <div className="adm-input-group">
                          <label>Label (SR)</label>
                          <input
                            value={fld.label.sr}
                            onChange={(e) =>
                              updateFormFields((fields) =>
                                fields.map((f) =>
                                  f.id === fld.id
                                    ? { ...f, label: { ...f.label, sr: e.target.value } }
                                    : f
                                )
                              )
                            }
                          />
                        </div>
                      </div>

                      <div className="adm-row-2">
                        <div className="adm-input-group">
                          <label>Field Type</label>
                          <select
                            value={fld.type}
                            onChange={(e) =>
                              updateFormFields((fields) =>
                                fields.map((f) =>
                                  f.id === fld.id
                                    ? { ...f, type: e.target.value as FormFieldType }
                                    : f
                                )
                              )
                            }
                          >
                            <option value="text">Text</option>
                            <option value="tel">Phone</option>
                            <option value="email">Email</option>
                            <option value="number">Number</option>
                            <option value="select">Dropdown (Select)</option>
                            <option value="textarea">Long Text (Textarea)</option>
                          </select>
                        </div>
                        <div className="adm-input-group">
                          <label>Width</label>
                          <select
                            value={fld.width}
                            onChange={(e) =>
                              updateFormFields((fields) =>
                                fields.map((f) =>
                                  f.id === fld.id
                                    ? { ...f, width: e.target.value as 'half' | 'full' }
                                    : f
                                )
                              )
                            }
                          >
                            <option value="half">Half (1/2)</option>
                            <option value="full">Full Row</option>
                          </select>
                        </div>
                      </div>

                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                        <input
                          type="checkbox"
                          checked={fld.required}
                          onChange={(e) =>
                            updateFormFields((fields) =>
                              fields.map((f) =>
                                f.id === fld.id ? { ...f, required: e.target.checked } : f
                              )
                            )
                          }
                        />
                        <span>Required field</span>
                      </label>

                      {fld.type === 'select' && (
                        <div className="adm-input-group">
                          <label>Options (comma-separated EN)</label>
                          <input
                            value={(fld.options || []).map((o) => o.label.en).join(', ')}
                            onChange={(e) => {
                              const opts = e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean)
                                .map((val, i) => ({
                                  id: `opt-${i}`,
                                  label: { en: val, sr: val },
                                }));
                              updateFormFields((fields) =>
                                fields.map((f) =>
                                  f.id === fld.id ? { ...f, options: opts } : f
                                )
                              );
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="adm-panel">
                <h3>Brand &amp; Contact Settings</h3>
                <div className="adm-row-2">
                  <div className="adm-input-group">
                    <label>Brand Name</label>
                    <input
                      value={draft.settings.brandName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          settings: { ...p.settings, brandName: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="adm-input-group">
                    <label>Brand Accent</label>
                    <input
                      value={draft.settings.brandAccent}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          settings: { ...p.settings, brandAccent: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="adm-row-2">
                  <div className="adm-input-group">
                    <label>Phone</label>
                    <input
                      value={draft.settings.phone}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          settings: { ...p.settings, phone: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="adm-input-group">
                    <label>WhatsApp</label>
                    <input
                      value={draft.settings.whatsapp}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          settings: { ...p.settings, whatsapp: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="adm-input-group">
                  <label>Instagram URL</label>
                  <input
                    value={draft.settings.instagram}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        settings: { ...p.settings, instagram: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="adm-input-group">
                  <label>Logo Image (Upload or Clear)</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <label className="adm-btn" style={{ flex: 1, justifyContent: 'center' }}>
                      <Upload size={14} />
                      <span>Upload Logo</span>
                      <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                    </label>
                    {draft.settings.logo && (
                      <button
                        type="button"
                        className="adm-btn danger"
                        onClick={() =>
                          setDraft((p) => ({ ...p, settings: { ...p.settings, logo: '' } }))
                        }
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'uiux' && (
            <>
              <div className="adm-panel">
                <h3>1-Click Theme Presets</h3>
                <div className="adm-preset-grid">
                  {Object.entries(THEME_PRESETS).map(([key, preset]) => (
                    <button
                      key={key}
                      type="button"
                      className={`adm-preset-btn ${
                        draft.theme.presetName === key ? 'active' : ''
                      }`}
                      onClick={() => updateTheme(preset)}
                    >
                      <strong style={{ fontSize: 12 }}>{preset.name}</strong>
                      <div className="adm-swatches">
                        <span className="adm-swatch" style={{ background: preset.primary }} />
                        <span className="adm-swatch" style={{ background: preset.accent }} />
                        <span className="adm-swatch" style={{ background: preset.ink }} />
                        <span className="adm-swatch" style={{ background: preset.background }} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="adm-panel">
                <h3>Colors</h3>
                <div className="adm-row-2">
                  <div className="adm-input-group">
                    <label>Primary (Sky)</label>
                    <input
                      type="color"
                      value={draft.theme.primary}
                      onChange={(e) => updateTheme({ primary: e.target.value, presetName: 'custom' })}
                    />
                  </div>
                  <div className="adm-input-group">
                    <label>Accent (Gold)</label>
                    <input
                      type="color"
                      value={draft.theme.accent}
                      onChange={(e) => updateTheme({ accent: e.target.value, presetName: 'custom' })}
                    />
                  </div>
                  <div className="adm-input-group">
                    <label>Dark / Ink</label>
                    <input
                      type="color"
                      value={draft.theme.ink}
                      onChange={(e) => updateTheme({ ink: e.target.value, presetName: 'custom' })}
                    />
                  </div>
                  <div className="adm-input-group">
                    <label>Background</label>
                    <input
                      type="color"
                      value={draft.theme.background}
                      onChange={(e) =>
                        updateTheme({ background: e.target.value, presetName: 'custom' })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="adm-panel">
                <h3>Typography &amp; Layout</h3>
                <div className="adm-row-2">
                  <div className="adm-input-group">
                    <label>Heading Font</label>
                    <select
                      value={draft.theme.headingFont}
                      onChange={(e) =>
                        updateTheme({
                          headingFont: e.target.value as ThemeConfig['headingFont'],
                        })
                      }
                    >
                      <option value="Barlow Condensed">Barlow Condensed</option>
                      <option value="Space Grotesk">Space Grotesk</option>
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                      <option value="Inter">Inter</option>
                    </select>
                  </div>
                  <div className="adm-input-group">
                    <label>Body Font</label>
                    <select
                      value={draft.theme.bodyFont}
                      onChange={(e) =>
                        updateTheme({ bodyFont: e.target.value as ThemeConfig['bodyFont'] })
                      }
                    >
                      <option value="Barlow">Barlow</option>
                      <option value="Inter">Inter</option>
                      <option value="DM Sans">DM Sans</option>
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                    </select>
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={draft.theme.headingItalic}
                    onChange={(e) => updateTheme({ headingItalic: e.target.checked })}
                  />
                  <span>Italic Display Headings</span>
                </label>

                <div className="adm-row-2">
                  <div className="adm-input-group">
                    <label>Corner Radius</label>
                    <select
                      value={draft.theme.radius}
                      onChange={(e) =>
                        updateTheme({ radius: e.target.value as ThemeConfig['radius'] })
                      }
                    >
                      <option value="sharp">Sharp (2px)</option>
                      <option value="modern">Modern (12px)</option>
                      <option value="pill">Rounded (22px)</option>
                    </select>
                  </div>
                  <div className="adm-input-group">
                    <label>Button Style</label>
                    <select
                      value={draft.theme.buttonStyle}
                      onChange={(e) =>
                        updateTheme({ buttonStyle: e.target.value as ThemeConfig['buttonStyle'] })
                      }
                    >
                      <option value="solid">Solid</option>
                      <option value="outline">Outline</option>
                      <option value="pill">Pill</option>
                    </select>
                  </div>
                  <div className="adm-input-group">
                    <label>Card Style</label>
                    <select
                      value={draft.theme.cardStyle}
                      onChange={(e) =>
                        updateTheme({ cardStyle: e.target.value as ThemeConfig['cardStyle'] })
                      }
                    >
                      <option value="flat">Flat</option>
                      <option value="bordered">Bordered</option>
                      <option value="elevated">Elevated Shadow</option>
                    </select>
                  </div>
                  <div className="adm-input-group">
                    <label>Header Style</label>
                    <select
                      value={draft.theme.headerStyle}
                      onChange={(e) =>
                        updateTheme({ headerStyle: e.target.value as ThemeConfig['headerStyle'] })
                      }
                    >
                      <option value="dark">Solid Dark</option>
                      <option value="light">Solid Light</option>
                      <option value="glass">Glassmorphic</option>
                    </select>
                  </div>
                  <div className="adm-input-group">
                    <label>Section Spacing</label>
                    <select
                      value={draft.theme.sectionSpacing}
                      onChange={(e) =>
                        updateTheme({
                          sectionSpacing: e.target.value as ThemeConfig['sectionSpacing'],
                        })
                      }
                    >
                      <option value="compact">Compact</option>
                      <option value="comfortable">Comfortable</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </div>
                  <div className="adm-input-group">
                    <label>Text Scale</label>
                    <select
                      value={draft.theme.scale}
                      onChange={(e) =>
                        updateTheme({ scale: e.target.value as ThemeConfig['scale'] })
                      }
                    >
                      <option value="compact">Compact</option>
                      <option value="normal">Normal</option>
                      <option value="large">Large</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'publish' && (
            <>
              <div className="adm-panel">
                <h3>Backup &amp; Portability</h3>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="adm-btn" onClick={handleExportJson}>
                    <Download size={14} />
                    <span>Export JSON</span>
                  </button>
                  <label className="adm-btn">
                    <Upload size={14} />
                    <span>Import JSON</span>
                    <input type="file" accept="application/json" hidden onChange={handleImportJson} />
                  </label>
                  <button
                    type="button"
                    className="adm-btn danger"
                    onClick={() => {
                      const fresh = resetSiteConfig();
                      setDraft(fresh);
                      onUpdateLive(fresh);
                      notify('Reset to default');
                    }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset Default</span>
                  </button>
                </div>
              </div>

              <div className="adm-panel">
                <h3>Admin Security</h3>
                <div className="adm-input-group">
                  <label>Set New Passcode</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="password"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="Min 6 characters..."
                    />
                    <button
                      type="button"
                      className="adm-btn primary"
                      onClick={async () => {
                        if (newPass.length < 6) {
                          notify('Use at least 6 characters');
                          return;
                        }
                        await setAdminPassword(newPass);
                        setNewPass('');
                        notify('Passcode updated');
                      }}
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>

              <div className="adm-panel">
                <h3>Version Snapshots ({snapshots.length})</h3>
                {snapshots.length === 0 ? (
                  <p style={{ color: '#94a3b8', fontSize: 12 }}>
                    Snapshots are created automatically when you click Publish Live.
                  </p>
                ) : (
                  snapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="adm-subitem"
                      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 12 }}>{snap.label}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>
                          {new Date(snap.timestamp).toLocaleString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="adm-btn"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => {
                          setDraft(structuredClone(snap.config));
                          notify('Restored snapshot to draft');
                        }}
                      >
                        Restore
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </aside>

        <section className="adm-preview-pane">
          <div className="adm-preview-bar">
            <span style={{ fontWeight: 600, color: '#94a3b8', fontSize: 13 }}>
              Live Preview (Instant)
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`adm-btn ${previewLang === 'en' ? 'primary' : ''}`}
                onClick={() => setPreviewLang('en')}
              >
                EN
              </button>
              <button
                type="button"
                className={`adm-btn ${previewLang === 'sr' ? 'primary' : ''}`}
                onClick={() => setPreviewLang('sr')}
              >
                SR
              </button>
              <button
                type="button"
                className={`adm-btn ${previewDevice === 'desktop' ? 'primary' : ''}`}
                onClick={() => setPreviewDevice('desktop')}
                title="Desktop preview"
              >
                <Monitor size={15} />
              </button>
              <button
                type="button"
                className={`adm-btn ${previewDevice === 'mobile' ? 'primary' : ''}`}
                onClick={() => setPreviewDevice('mobile')}
                title="Mobile preview"
              >
                <Smartphone size={15} />
              </button>
            </div>
          </div>

          <div className="adm-preview-frame-wrap">
            <div className={`adm-preview-canvas ${previewDevice}`}>
              <PublicSite
                config={draft}
                lang={previewLang}
                onToggleLang={() => setPreviewLang((l) => (l === 'en' ? 'sr' : 'en'))}
                isPreview
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

interface SectionEditorProps {
  section: SiteSection;
  onChange: (next: SiteSection) => void;
}

const SectionEditor: React.FC<SectionEditorProps> = ({ section, onChange }) => {
  const setLoc = (
    current: LocalizedText | undefined,
    lang: Lang,
    value: string
  ): LocalizedText => ({
    en: lang === 'en' ? value : current?.en || '',
    sr: lang === 'sr' ? value : current?.sr || '',
  });

  return (
    <div className="adm-panel">
      <h3>Edit Section: {section.type}</h3>

      <div className="adm-row-2">
        <div className="adm-input-group">
          <label>Title (EN)</label>
          <input
            value={section.title.en}
            onChange={(e) => onChange({ ...section, title: setLoc(section.title, 'en', e.target.value) })}
          />
        </div>
        <div className="adm-input-group">
          <label>Title (SR)</label>
          <input
            value={section.title.sr}
            onChange={(e) => onChange({ ...section, title: setLoc(section.title, 'sr', e.target.value) })}
          />
        </div>
      </div>

      {section.subtitle !== undefined && (
        <div className="adm-row-2">
          <div className="adm-input-group">
            <label>Subtitle (EN)</label>
            <textarea
              value={section.subtitle.en}
              onChange={(e) =>
                onChange({ ...section, subtitle: setLoc(section.subtitle, 'en', e.target.value) })
              }
            />
          </div>
          <div className="adm-input-group">
            <label>Subtitle (SR)</label>
            <textarea
              value={section.subtitle.sr}
              onChange={(e) =>
                onChange({ ...section, subtitle: setLoc(section.subtitle, 'sr', e.target.value) })
              }
            />
          </div>
        </div>
      )}

      <div className="adm-row-2">
        <div className="adm-input-group">
          <label>Background Theme</label>
          <select
            value={section.theme}
            onChange={(e) => onChange({ ...section, theme: e.target.value as SectionTheme })}
          >
            <option value="default">Default (Light)</option>
            <option value="soft">Soft Surface</option>
            <option value="gold">Accent Gold</option>
            <option value="sky">Primary Sky</option>
            <option value="ink">Dark Ink</option>
          </select>
        </div>
        <div className="adm-input-group">
          <label>Header Nav Link</label>
          <select
            value={section.showInNav ? 'yes' : 'no'}
            onChange={(e) => onChange({ ...section, showInNav: e.target.value === 'yes' })}
          >
            <option value="no">Hidden from Nav</option>
            <option value="yes">Show in Nav</option>
          </select>
        </div>
      </div>

      {section.showInNav && (
        <div className="adm-row-2">
          <div className="adm-input-group">
            <label>Nav Label (EN)</label>
            <input
              value={section.navLabel.en}
              onChange={(e) =>
                onChange({ ...section, navLabel: setLoc(section.navLabel, 'en', e.target.value) })
              }
            />
          </div>
          <div className="adm-input-group">
            <label>Nav Label (SR)</label>
            <input
              value={section.navLabel.sr}
              onChange={(e) =>
                onChange({ ...section, navLabel: setLoc(section.navLabel, 'sr', e.target.value) })
              }
            />
          </div>
        </div>
      )}

      {section.type === 'services_jobs' && section.servicesJobs && (
        <div className="adm-subitem">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 12 }}>Jobs List</strong>
            <button
              type="button"
              className="adm-btn"
              style={{ padding: '4px 8px', fontSize: 11 }}
              onClick={() =>
                onChange({
                  ...section,
                  servicesJobs: {
                    ...section.servicesJobs!,
                    jobs: [
                      ...section.servicesJobs!.jobs,
                      { id: uid('job'), name: { en: 'New Job', sr: 'Novi posao' }, show: true },
                    ],
                  },
                })
              }
            >
              <Plus size={12} /> Add Job
            </button>
          </div>
          {section.servicesJobs.jobs.map((job) => (
            <div key={job.id} className="adm-row-2" style={{ alignItems: 'center' }}>
              <input
                value={job.name.en}
                placeholder="EN"
                onChange={(e) =>
                  onChange({
                    ...section,
                    servicesJobs: {
                      ...section.servicesJobs!,
                      jobs: section.servicesJobs!.jobs.map((j) =>
                        j.id === job.id ? { ...j, name: { ...j.name, en: e.target.value } } : j
                      ),
                    },
                  })
                }
              />
              <div style={{ display: 'flex', gap: 4 }}>
                <input
                  value={job.name.sr}
                  placeholder="SR"
                  onChange={(e) =>
                    onChange({
                      ...section,
                      servicesJobs: {
                        ...section.servicesJobs!,
                        jobs: section.servicesJobs!.jobs.map((j) =>
                          j.id === job.id ? { ...j, name: { ...j.name, sr: e.target.value } } : j
                        ),
                      },
                    })
                  }
                />
                <button
                  type="button"
                  className="adm-icon-btn"
                  onClick={() =>
                    onChange({
                      ...section,
                      servicesJobs: {
                        ...section.servicesJobs!,
                        jobs: section.servicesJobs!.jobs.filter((j) => j.id !== job.id),
                      },
                    })
                  }
                >
                  <Trash2 size={13} color="#f87171" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {section.type === 'custom_cards' && section.customCards && (
        <div className="adm-subitem">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 12 }}>Cards ({section.customCards.items.length})</strong>
            <button
              type="button"
              className="adm-btn"
              style={{ padding: '4px 8px', fontSize: 11 }}
              onClick={() =>
                onChange({
                  ...section,
                  customCards: {
                    ...section.customCards!,
                    items: [
                      ...section.customCards!.items,
                      {
                        id: uid('crd'),
                        title: { en: 'New Card', sr: 'Nova kartica' },
                        description: { en: 'Card description', sr: 'Opis kartice' },
                      },
                    ],
                  },
                })
              }
            >
              <Plus size={12} /> Add Card
            </button>
          </div>
          {section.customCards.items.map((c) => (
            <div key={c.id} className="adm-subitem">
              <div className="adm-row-2">
                <input
                  value={c.title.en}
                  placeholder="Title EN"
                  onChange={(e) =>
                    onChange({
                      ...section,
                      customCards: {
                        ...section.customCards!,
                        items: section.customCards!.items.map((x) =>
                          x.id === c.id ? { ...x, title: { ...x.title, en: e.target.value } } : x
                        ),
                      },
                    })
                  }
                />
                <input
                  value={c.title.sr}
                  placeholder="Title SR"
                  onChange={(e) =>
                    onChange({
                      ...section,
                      customCards: {
                        ...section.customCards!,
                        items: section.customCards!.items.map((x) =>
                          x.id === c.id ? { ...x, title: { ...x.title, sr: e.target.value } } : x
                        ),
                      },
                    })
                  }
                />
              </div>
              <textarea
                value={c.description.en}
                placeholder="Description EN"
                onChange={(e) =>
                  onChange({
                    ...section,
                    customCards: {
                      ...section.customCards!,
                      items: section.customCards!.items.map((x) =>
                        x.id === c.id
                          ? { ...x, description: { ...x.description, en: e.target.value } }
                          : x
                      ),
                    },
                  })
                }
              />
            </div>
          ))}
        </div>
      )}

      {section.type === 'custom_banner' && section.customBanner && (
        <div className="adm-subitem">
          <div className="adm-input-group">
            <label>Banner Body (EN)</label>
            <textarea
              value={section.customBanner.body.en}
              onChange={(e) =>
                onChange({
                  ...section,
                  customBanner: {
                    ...section.customBanner!,
                    body: { ...section.customBanner!.body, en: e.target.value },
                  },
                })
              }
            />
          </div>
          <div className="adm-row-2">
            <div className="adm-input-group">
              <label>CTA Text (EN)</label>
              <input
                value={section.customBanner.ctaText.en}
                onChange={(e) =>
                  onChange({
                    ...section,
                    customBanner: {
                      ...section.customBanner!,
                      ctaText: { ...section.customBanner!.ctaText, en: e.target.value },
                    },
                  })
                }
              />
            </div>
            <div className="adm-input-group">
              <label>CTA Link</label>
              <input
                value={section.customBanner.ctaHref}
                onChange={(e) =>
                  onChange({
                    ...section,
                    customBanner: { ...section.customBanner!, ctaHref: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
