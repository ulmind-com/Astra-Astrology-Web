"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { useProfile, PROFILE_KEY } from "@/hooks/use-profile";
import { userApi } from "@/lib/api";
import { session } from "@/lib/session";
import type { AstrologyLanguage, UserProfile } from "@/types";

export const LANGUAGE_STORAGE_KEY = "divinlink_preferred_language";
export const LEGACY_STORAGE_KEY = "astra_preferred_language";
export const PENDING_LANGUAGE_STORAGE_KEY = "divinlink_pending_language";

export interface LanguageOption {
  code: AstrologyLanguage;
  nameEn: string;
  nameNative: string;
  taglineEn: string;
  taglineNative: string;
  badge: string;
  flagSymbol: string;
}

export const AVAILABLE_LANGUAGES: LanguageOption[] = [
  {
    code: "en",
    nameEn: "English",
    nameNative: "English",
    taglineEn: "All features, charts & calculations in English",
    taglineNative: "Comprehensive reports & analysis in English",
    badge: "ENG",
    flagSymbol: "🌐",
  },
  {
    code: "bn",
    nameEn: "Bengali",
    nameNative: "বাংলা",
    taglineEn: "Vedic charts, reports & predictions in Bengali",
    taglineNative: "সমস্ত ফিচার ও জ্যোতিষ বিশ্লেষণ সম্পূর্ণ বাংলায়",
    badge: "বাংলা",
    flagSymbol: "🇧🇩",
  },
  {
    code: "hi",
    nameEn: "Hindi",
    nameNative: "हिन्दी",
    taglineEn: "Vedic Kundli, Panchang & Shastra in Hindi",
    taglineNative: "सभी फीचर्स एवं विश्लेषण पूर्णतः हिंदी में",
    badge: "हिन्दी",
    flagSymbol: "🇮🇳",
  },
];

interface LanguageContextValue {
  language: AstrologyLanguage;
  setLanguage: (lang: AstrologyLanguage, options?: { silent?: boolean }) => Promise<void>;
  isLoaded: boolean;
  availableLanguages: LanguageOption[];
  currentLanguageOption: LanguageOption;
}

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

function isValidLanguage(val: unknown): val is AstrologyLanguage {
  return val === "en" || val === "bn" || val === "hi";
}

function persistLocalLanguage(lang: AstrologyLanguage) {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    localStorage.setItem(LEGACY_STORAGE_KEY, lang);
  } catch {
    /* storage unavailable */
  }
}

function syncHtmlLang(lang: AstrologyLanguage) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lang;
  }
}

function showLanguageToast(newLang: AstrologyLanguage, syncedAccount: boolean) {
  const langLabel =
    newLang === "bn"
      ? syncedAccount
        ? "বাংলা (Bengali)"
        : "বাংলা"
      : newLang === "hi"
      ? syncedAccount
        ? "हिन्दी (Hindi)"
        : "हिन्दी"
      : "English";

  if (syncedAccount) {
    toast.success(
      newLang === "bn"
        ? `পছন্দের ভাষা ${langLabel} হিসেবে সংরক্ষিত হয়েছে`
        : newLang === "hi"
        ? `प्राथमिक भाषा ${langLabel} के रूप में सहेजी गई`
        : `Preferred language set to ${langLabel}`,
    );
    return;
  }

  toast.success(
    newLang === "bn"
      ? `ভাষা পরিবর্তন করা হয়েছে: ${langLabel}`
      : newLang === "hi"
      ? `भाषा बदलकर ${langLabel} कर दी गई है`
      : `Language switched to ${langLabel}`,
  );
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { isSignedIn } = useAuth();
  const { data: profile, isFetchedAfterMount } = useProfile({ enabled: isSignedIn });

  const [language, setLanguageState] = React.useState<AstrologyLanguage>("en");
  const [isLoaded, setIsLoaded] = React.useState(false);
  const isSyncingRef = React.useRef(false);
  const latestDesiredLangRef = React.useRef<AstrologyLanguage | null>(null);

  // 1. Initial hydration from localStorage (honour any pending unsynced switch first)
  React.useEffect(() => {
    let initialLang: AstrologyLanguage = "en";
    try {
      const pending = localStorage.getItem(PENDING_LANGUAGE_STORAGE_KEY);
      const stored =
        (isValidLanguage(pending) ? pending : null) ||
        localStorage.getItem(LANGUAGE_STORAGE_KEY) ||
        localStorage.getItem(LEGACY_STORAGE_KEY);
      initialLang = isValidLanguage(stored) ? stored : "en";
      syncHtmlLang(initialLang);
    } catch {
      // Storage unavailable or disabled
    }
    queueMicrotask(() => {
      setLanguageState(initialLang);
      setIsLoaded(true);
    });
  }, []);

  // 2. Synchronize with backend profile once an actual server fetch has completed
  React.useEffect(() => {
    if (!isSignedIn || !isFetchedAfterMount || !profile?.language || !isValidLanguage(profile.language)) {
      return;
    }

    let pending: string | null = null;
    try {
      pending = localStorage.getItem(PENDING_LANGUAGE_STORAGE_KEY);
    } catch {}

    if (isValidLanguage(pending)) {
      if (pending === profile.language) {
        try {
          localStorage.removeItem(PENDING_LANGUAGE_STORAGE_KEY);
        } catch {}
      } else {
        // User switched language right before reloading; keep their choice and flush to backend
        persistLocalLanguage(pending);
        syncHtmlLang(pending);
        const pendingLang = pending;
        queueMicrotask(() => {
          setLanguageState(pendingLang);
        });
        if (!isSyncingRef.current && latestDesiredLangRef.current !== pendingLang) {
          latestDesiredLangRef.current = pendingLang;
          isSyncingRef.current = true;
          void userApi
            .updateProfile({ language: pendingLang })
            .then((updated) => {
              if (latestDesiredLangRef.current === pendingLang) {
                try {
                  localStorage.removeItem(PENDING_LANGUAGE_STORAGE_KEY);
                } catch {}
                queryClient.setQueryData(PROFILE_KEY, updated);
                if (session.user) {
                  session.saveUser({ ...session.user, language: updated.language });
                }
              }
            })
            .catch(() => undefined)
            .finally(() => {
              isSyncingRef.current = false;
            });
        }
        return;
      }
    }

    if (isSyncingRef.current) return;

    const serverLang = profile.language;
    persistLocalLanguage(serverLang);
    syncHtmlLang(serverLang);
    if (session.user && session.user.language !== serverLang) {
      session.saveUser({ ...session.user, language: serverLang });
    }
    queueMicrotask(() => {
      setLanguageState(serverLang);
    });
  }, [isSignedIn, isFetchedAfterMount, profile?.language, queryClient]);

  // 3. Cross-tab & window event synchronization
  React.useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if ((e.key === LANGUAGE_STORAGE_KEY || e.key === LEGACY_STORAGE_KEY) && isValidLanguage(e.newValue)) {
        setLanguageState(e.newValue);
        syncHtmlLang(e.newValue);
      }
    };

    const handleCustomChange = (e: Event) => {
      const customEvent = e as CustomEvent<AstrologyLanguage>;
      if (customEvent.detail && isValidLanguage(customEvent.detail)) {
        setLanguageState(customEvent.detail);
        syncHtmlLang(customEvent.detail);
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("divinlink_language_changed", handleCustomChange);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("divinlink_language_changed", handleCustomChange);
    };
  }, []);

  const setLanguage = React.useCallback(
    async (newLang: AstrologyLanguage, options?: { silent?: boolean }) => {
      if (!isValidLanguage(newLang)) return;

      latestDesiredLangRef.current = newLang;

      // Update local state immediately for instant responsive UI
      setLanguageState(newLang);
      persistLocalLanguage(newLang);
      syncHtmlLang(newLang);

      // Keep cached session user & React Query profile aligned so reloads never revert
      if (session.user) {
        session.saveUser({ ...session.user, language: newLang });
      }
      queryClient.setQueryData<UserProfile | undefined>(PROFILE_KEY, (prev) =>
        prev ? { ...prev, language: newLang } : prev,
      );

      // Broadcast to other components & tabs
      try {
        window.dispatchEvent(
          new CustomEvent<AstrologyLanguage>("divinlink_language_changed", {
            detail: newLang,
          }),
        );
      } catch {}

      const authenticated = isSignedIn || session.isSignedIn;
      if (authenticated) {
        try {
          localStorage.setItem(PENDING_LANGUAGE_STORAGE_KEY, newLang);
        } catch {}

        if (isSyncingRef.current) {
          // Active flush loop will send latestDesiredLangRef.current next
          return;
        }

        isSyncingRef.current = true;
        try {
          let syncedProfile: UserProfile | null = null;
          let sentLang: AstrologyLanguage | null = null;
          while (latestDesiredLangRef.current && latestDesiredLangRef.current !== sentLang) {
            const langToSend: AstrologyLanguage = latestDesiredLangRef.current;
            sentLang = langToSend;
            syncedProfile = await userApi.updateProfile({ language: langToSend });
          }

          if (syncedProfile && sentLang && latestDesiredLangRef.current === sentLang) {
            try {
              localStorage.removeItem(PENDING_LANGUAGE_STORAGE_KEY);
            } catch {}
            queryClient.setQueryData(PROFILE_KEY, syncedProfile);
            if (session.user) {
              session.saveUser({ ...session.user, language: syncedProfile.language });
            }
          }

          if (!options?.silent) {
            showLanguageToast(latestDesiredLangRef.current || newLang, true);
          }
        } catch (err) {
          console.error("Failed to update profile language preference:", err);
        } finally {
          isSyncingRef.current = false;
        }
      } else if (!options?.silent) {
        showLanguageToast(newLang, false);
      }
    },
    [isSignedIn, queryClient],
  );

  const currentLanguageOption = React.useMemo(() => {
    return (
      AVAILABLE_LANGUAGES.find((opt) => opt.code === language) ||
      AVAILABLE_LANGUAGES[0]
    );
  }, [language]);

  const value = React.useMemo(
    () => ({
      language,
      setLanguage,
      isLoaded,
      availableLanguages: AVAILABLE_LANGUAGES,
      currentLanguageOption,
    }),
    [language, setLanguage, isLoaded, currentLanguageOption],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = React.useContext(LanguageContext);
  if (!context) {
    return {
      language: "en" as AstrologyLanguage,
      setLanguage: async () => {},
      isLoaded: true,
      availableLanguages: AVAILABLE_LANGUAGES,
      currentLanguageOption: AVAILABLE_LANGUAGES[0],
    };
  }
  return context;
}
