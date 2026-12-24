import { useEffect, useState } from 'react';
import { AdminStudio } from './components/AdminStudio';
import { PublicSite } from './components/PublicSite';
import { Lang, SiteConfig } from './types/site';
import { loadSiteConfig } from './utils/storage';

function getRouteIsAdmin(): boolean {
  return (
    window.location.pathname.startsWith('/admin') ||
    window.location.hash.startsWith('#/admin')
  );
}

export function App() {
  const [config, setConfig] = useState<SiteConfig>(() => loadSiteConfig());
  const [lang, setLang] = useState<Lang>('en');
  const [isAdmin, setIsAdmin] = useState<boolean>(() => getRouteIsAdmin());

  useEffect(() => {
    document.title = config.settings.title || 'Zlatna Cesta';
  }, [config.settings.title]);

  useEffect(() => {
    const onPop = () => setIsAdmin(getRouteIsAdmin());
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'zc_site_config_v2') {
        setConfig(loadSiteConfig());
      }
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdmin(true);
  };

  const exitAdmin = () => {
    window.history.pushState({}, '', '/');
    setIsAdmin(false);
  };

  if (isAdmin) {
    return (
      <AdminStudio
        config={config}
        onUpdateLive={(next) => setConfig(next)}
        onExitAdmin={exitAdmin}
      />
    );
  }

  return (
    <PublicSite
      config={config}
      lang={lang}
      onToggleLang={() => setLang((l) => (l === 'en' ? 'sr' : 'en'))}
      onOpenAdmin={openAdmin}
    />
  );
}

export default App;
