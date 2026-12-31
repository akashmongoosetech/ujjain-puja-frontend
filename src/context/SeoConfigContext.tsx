import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { seoApi } from '../services/seoApi';
import type { PageSeoOverride, SeoSettings } from '../types/seo';
import { normalizeRoutePath } from '../utils/seoRules';

interface SeoConfigContextValue {
  settings: SeoSettings | null;
  getPageOverride: (pathname: string) => PageSeoOverride | undefined;
  refreshSettings: () => Promise<void>;
}

const SeoConfigContext = createContext<SeoConfigContextValue>({
  settings: null,
  getPageOverride: () => undefined,
  refreshSettings: async () => undefined,
});

export function SeoConfigProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SeoSettings | null>(null);

  const loadSettings = useCallback(async () => {
    if (!seoApi.isEnabled()) return;
    try {
      const res = await seoApi.getPublicConfig();
      if (res.data) {
        setSettings(res.data);
      }
    } catch {
      // Fail gracefully to built-in per-page metadata when backend is unreachable
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const getPageOverride = useCallback(
    (pathname: string) => {
      if (!settings?.pageOverrides?.length) return undefined;
      const target = normalizeRoutePath(pathname);
      return settings.pageOverrides.find((ov) => normalizeRoutePath(ov.path) === target);
    },
    [settings]
  );

  return (
    <SeoConfigContext.Provider value={{ settings, getPageOverride, refreshSettings: loadSettings }}>
      {children}
    </SeoConfigContext.Provider>
  );
}

export function useSeoConfig() {
  return useContext(SeoConfigContext);
}
