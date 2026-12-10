"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  FavoriteEntityType,
  FavoriteRecord,
  LiturgicalColorKey,
} from "@/types/veritas";
import type { AvatarRecord } from "@/config/avatars";

export interface UserPreferencesState {
  displayName: string;
  avatarCode: string;
  customAvatarDataUrl: string | null;
  themeMode: "light" | "dark" | "auto";
  liturgicalAdaptation: boolean;
  liturgicalColorOverride: LiturgicalColorKey | null;
  fontScale: "small" | "normal" | "large" | "xlarge";
  reducedMotion: boolean;
  timezone: string;
  storeReadingHistory: boolean;
}

export interface ReadingProgressRecord {
  docCode: string;
  title: string;
  currentPage: number;
  totalPages: number | null;
  bookmarks: number[];
  lastReadAt: string;
}

export interface CatechismPlanProgress {
  planId: string;
  startDate: string;
  completedDays: number[];
  isPaused: boolean;
}

export interface CustomStudyPath {
  id: string;
  title: string;
  description: string;
  level: "Iniciante" | "Intermediário" | "Avançado";
  steps: Array<{
    id: string;
    title: string;
    kind: "subject" | "document" | "catechism" | "custom";
    refCode?: string;
    completed: boolean;
  }>;
  createdAt: string;
}

export interface FormationHistoryItem {
  dateIso: string;
  visitedAt: string;
}

interface PersistedState {
  preferences: UserPreferencesState;
  favorites: FavoriteRecord[];
  completedKeys: string[]; // ex.: "curiosity:CUR-001", "study:STU-001", "subject:KNOW-DOC-001"
  readingProgress: Record<string, ReadingProgressRecord>;
  catechismPlans: Record<string, CatechismPlanProgress>;
  novenaDays: Record<string, number[]>;
  customPaths: CustomStudyPath[];
  formationHistory: FormationHistoryItem[];
}

const STORAGE_KEY = "veritas_personal_state_v1";

const DEFAULT_PREFS: UserPreferencesState = {
  displayName: "Peregrino",
  avatarCode: "AVT-01",
  customAvatarDataUrl: null,
  themeMode: "light",
  liturgicalAdaptation: true,
  liturgicalColorOverride: null,
  fontScale: "normal",
  reducedMotion: false,
  timezone: "America/Fortaleza",
  storeReadingHistory: true,
};

const DEFAULT_STATE: PersistedState = {
  preferences: DEFAULT_PREFS,
  favorites: [],
  completedKeys: [],
  readingProgress: {},
  catechismPlans: {},
  novenaDays: {},
  customPaths: [],
  formationHistory: [],
};

interface VeritasContextValue {
  hydrated: boolean;
  supabaseConfigured: boolean;
  focusMode: boolean;
  setFocusMode: (active: boolean) => void;
  authUser: {
    id: string;
    email: string;
    displayName: string;
    role: "member" | "editor" | "admin";
    avatarCode: string;
    customAvatarUrl: string | null;
  } | null;
  avatarCatalog: AvatarRecord[];
  setProfileAvatar: (avatarCode: string, customAvatarUrl: string | null) => void;
  liveLiturgicalColor: LiturgicalColorKey;
  effectiveLiturgicalColor: LiturgicalColorKey;
  resolvedTheme: "light" | "dark";
  preferences: UserPreferencesState;
  favorites: FavoriteRecord[];
  completedKeys: string[];
  readingProgress: Record<string, ReadingProgressRecord>;
  catechismPlans: Record<string, CatechismPlanProgress>;
  novenaDays: Record<string, number[]>;
  customPaths: CustomStudyPath[];
  formationHistory: FormationHistoryItem[];
  updatePreferences: (patch: Partial<UserPreferencesState>) => void;
  toggleFavorite: (item: Omit<FavoriteRecord, "savedAt">) => void;
  isFavorite: (entityType: FavoriteEntityType, entityCode: string) => boolean;
  toggleCompleted: (key: string) => void;
  isCompleted: (key: string) => boolean;
  saveReadingProgress: (
    docCode: string,
    title: string,
    currentPage: number,
    totalPages: number | null,
    bookmarks?: number[]
  ) => void;
  toggleCatechismDay: (planId: string, day: number) => void;
  configureCatechismPlan: (
    planId: string,
    patch: Partial<Omit<CatechismPlanProgress, "planId">>
  ) => void;
  toggleNovenaDay: (novenaId: string, day: number) => void;
  addCustomPath: (path: Omit<CustomStudyPath, "id" | "createdAt">) => void;
  toggleCustomPathStep: (pathId: string, stepId: string) => void;
  deleteCustomPath: (pathId: string) => void;
  recordFormationVisit: (dateIso: string) => void;
  clearReadingHistory: () => void;
  exportPersonalDataJson: () => string;
}

const VeritasContext = createContext<VeritasContextValue | null>(null);

export function VeritasProvider({
  children,
  initialLiturgicalColor,
  supabaseConfigured,
  initialAuthUser,
  avatarCatalog,
}: {
  children: React.ReactNode;
  initialLiturgicalColor: LiturgicalColorKey;
  supabaseConfigured: boolean;
  initialAuthUser: VeritasContextValue["authUser"];
  avatarCatalog: AvatarRecord[];
}) {
  const [state, setState] = useState<PersistedState>(() => ({
    ...DEFAULT_STATE,
    preferences: {
      ...DEFAULT_PREFS,
      displayName: initialAuthUser?.displayName || DEFAULT_PREFS.displayName,
    },
  }));
  const [hydrated, setHydrated] = useState(false);
  const [accountAvatar, setAccountAvatar] = useState<{
    userId: string;
    avatarCode: string;
    customAvatarDataUrl: string | null;
  } | null>(null);
  const [systemDark, setSystemDark] = useState(false);
  // Estado estritamente efêmero em memória (nunca persistido) para o Modo de Concentração
  const [focusMode, setFocusMode] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          preferences: {
            ...prev.preferences,
            ...(parsed.preferences ?? {}),
            displayName:
              initialAuthUser?.displayName ||
              parsed.preferences?.displayName ||
              prev.preferences.displayName,
          },
        }));
      }
    } catch {
      // Ignora storage corrompido
    }
    setHydrated(true);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [initialAuthUser?.displayName]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Quota excedida ou modo privado
    }
  }, [state, hydrated]);

  const resolvedTheme: "light" | "dark" =
    state.preferences.themeMode === "auto"
      ? systemDark
        ? "dark"
        : "light"
      : state.preferences.themeMode;

  const effectiveLiturgicalColor: LiturgicalColorKey =
    state.preferences.liturgicalColorOverride ?? initialLiturgicalColor;

  // Aplica tokens no elemento raiz <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", resolvedTheme);
    root.setAttribute(
      "data-liturgical-adapt",
      state.preferences.liturgicalAdaptation ? "true" : "false"
    );
    root.setAttribute("data-liturgical-color", effectiveLiturgicalColor);
    root.setAttribute("data-font-scale", state.preferences.fontScale);
    root.setAttribute(
      "data-reduced-motion",
      state.preferences.reducedMotion ? "true" : "false"
    );
  }, [
    resolvedTheme,
    state.preferences.liturgicalAdaptation,
    effectiveLiturgicalColor,
    state.preferences.fontScale,
    state.preferences.reducedMotion,
  ]);

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferencesState>) => {
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch },
      }));
    },
    []
  );

  const userId = initialAuthUser?.id;
  const setProfileAvatar = useCallback((avatarCode: string, customAvatarDataUrl: string | null) => {
    if (userId) {
      setAccountAvatar({ userId, avatarCode, customAvatarDataUrl });
    } else {
      updatePreferences({ avatarCode, customAvatarDataUrl });
    }
  }, [userId, updatePreferences]);

  const visiblePreferences = useMemo(() => {
    if (!initialAuthUser) return state.preferences;
    const localChoice = accountAvatar?.userId === initialAuthUser.id ? accountAvatar : null;
    return {
      ...state.preferences,
      avatarCode: localChoice?.avatarCode ?? initialAuthUser.avatarCode,
      customAvatarDataUrl: localChoice ? localChoice.customAvatarDataUrl : initialAuthUser.customAvatarUrl,
    };
  }, [accountAvatar, initialAuthUser, state.preferences]);

  const toggleFavorite = useCallback(
    (item: Omit<FavoriteRecord, "savedAt">) => {
      setState((prev) => {
        const exists = prev.favorites.some(
          (f) =>
            f.entityType === item.entityType && f.entityCode === item.entityCode
        );
        if (exists) {
          return {
            ...prev,
            favorites: prev.favorites.filter(
              (f) =>
                !(
                  f.entityType === item.entityType &&
                  f.entityCode === item.entityCode
                )
            ),
          };
        }
        return {
          ...prev,
          favorites: [
            { ...item, savedAt: new Date().toISOString() },
            ...prev.favorites,
          ],
        };
      });
    },
    []
  );

  const isFavorite = useCallback(
    (entityType: FavoriteEntityType, entityCode: string) =>
      state.favorites.some(
        (f) => f.entityType === entityType && f.entityCode === entityCode
      ),
    [state.favorites]
  );

  const toggleCompleted = useCallback((key: string) => {
    setState((prev) => {
      const has = prev.completedKeys.includes(key);
      return {
        ...prev,
        completedKeys: has
          ? prev.completedKeys.filter((k) => k !== key)
          : [...prev.completedKeys, key],
      };
    });
  }, []);

  const isCompleted = useCallback(
    (key: string) => state.completedKeys.includes(key),
    [state.completedKeys]
  );

  const saveReadingProgress = useCallback(
    (
      docCode: string,
      title: string,
      currentPage: number,
      totalPages: number | null,
      bookmarks?: number[]
    ) => {
      setState((prev) => {
        if (!prev.preferences.storeReadingHistory) return prev;
        const existing = prev.readingProgress[docCode];
        return {
          ...prev,
          readingProgress: {
            ...prev.readingProgress,
            [docCode]: {
              docCode,
              title,
              currentPage,
              totalPages,
              bookmarks: bookmarks ?? existing?.bookmarks ?? [],
              lastReadAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  const toggleCatechismDay = useCallback((planId: string, day: number) => {
    setState((prev) => {
      const existing = prev.catechismPlans[planId] ?? {
        planId,
        startDate: new Date().toISOString().slice(0, 10),
        completedDays: [],
        isPaused: false,
      };
      const has = existing.completedDays.includes(day);
      const nextDays = has
        ? existing.completedDays.filter((d) => d !== day)
        : [...existing.completedDays, day].sort((a, b) => a - b);
      return {
        ...prev,
        catechismPlans: {
          ...prev.catechismPlans,
          [planId]: { ...existing, completedDays: nextDays },
        },
      };
    });
  }, []);

  const configureCatechismPlan = useCallback(
    (
      planId: string,
      patch: Partial<Omit<CatechismPlanProgress, "planId">>
    ) => {
      setState((prev) => {
        const existing = prev.catechismPlans[planId] ?? {
          planId,
          startDate: new Date().toISOString().slice(0, 10),
          completedDays: [],
          isPaused: false,
        };
        return {
          ...prev,
          catechismPlans: {
            ...prev.catechismPlans,
            [planId]: { ...existing, ...patch },
          },
        };
      });
    },
    []
  );

  const toggleNovenaDay = useCallback((novenaId: string, day: number) => {
    setState((prev) => {
      const existing = prev.novenaDays[novenaId] ?? [];
      const has = existing.includes(day);
      const next = has
        ? existing.filter((d) => d !== day)
        : [...existing, day].sort((a, b) => a - b);
      return {
        ...prev,
        novenaDays: { ...prev.novenaDays, [novenaId]: next },
      };
    });
  }, []);

  const addCustomPath = useCallback(
    (path: Omit<CustomStudyPath, "id" | "createdAt">) => {
      setState((prev) => ({
        ...prev,
        customPaths: [
          {
            ...path,
            id: `USR-PATH-${Date.now()}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.customPaths,
        ],
      }));
    },
    []
  );

  const toggleCustomPathStep = useCallback((pathId: string, stepId: string) => {
    setState((prev) => ({
      ...prev,
      customPaths: prev.customPaths.map((p) =>
        p.id !== pathId
          ? p
          : {
              ...p,
              steps: p.steps.map((s) =>
                s.id === stepId ? { ...s, completed: !s.completed } : s
              ),
            }
      ),
    }));
  }, []);

  const deleteCustomPath = useCallback((pathId: string) => {
    setState((prev) => ({
      ...prev,
      customPaths: prev.customPaths.filter((p) => p.id !== pathId),
    }));
  }, []);

  const recordFormationVisit = useCallback((dateIso: string) => {
    setState((prev) => {
      if (!prev.preferences.storeReadingHistory) return prev;
      const filtered = prev.formationHistory.filter(
        (h) => h.dateIso !== dateIso
      );
      return {
        ...prev,
        formationHistory: [
          { dateIso, visitedAt: new Date().toISOString() },
          ...filtered,
        ].slice(0, 90),
      };
    });
  }, []);

  const clearReadingHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      readingProgress: {},
      formationHistory: [],
    }));
  }, []);

  const exportPersonalDataJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        platform: "Veritas",
        privacyNote:
          "Respostas do Exame de Consciência nunca são armazenadas nem incluídas nesta exportação.",
        ...state,
      },
      null,
      2
    );
  }, [state]);

  const value = useMemo<VeritasContextValue>(
    () => ({
      hydrated,
      supabaseConfigured,
      focusMode,
      setFocusMode,
      authUser: initialAuthUser,
      avatarCatalog,
      setProfileAvatar,
      liveLiturgicalColor: initialLiturgicalColor,
      effectiveLiturgicalColor,
      resolvedTheme,
      preferences: visiblePreferences,
      favorites: state.favorites,
      completedKeys: state.completedKeys,
      readingProgress: state.readingProgress,
      catechismPlans: state.catechismPlans,
      novenaDays: state.novenaDays,
      customPaths: state.customPaths,
      formationHistory: state.formationHistory,
      updatePreferences,
      toggleFavorite,
      isFavorite,
      toggleCompleted,
      isCompleted,
      saveReadingProgress,
      toggleCatechismDay,
      configureCatechismPlan,
      toggleNovenaDay,
      addCustomPath,
      toggleCustomPathStep,
      deleteCustomPath,
      recordFormationVisit,
      clearReadingHistory,
      exportPersonalDataJson,
    }),
    [
      hydrated,
      supabaseConfigured,
      focusMode,
      initialAuthUser,
      avatarCatalog,
      setProfileAvatar,
      visiblePreferences,
      initialLiturgicalColor,
      effectiveLiturgicalColor,
      resolvedTheme,
      state,
      updatePreferences,
      toggleFavorite,
      isFavorite,
      toggleCompleted,
      isCompleted,
      saveReadingProgress,
      toggleCatechismDay,
      configureCatechismPlan,
      toggleNovenaDay,
      addCustomPath,
      toggleCustomPathStep,
      deleteCustomPath,
      recordFormationVisit,
      clearReadingHistory,
      exportPersonalDataJson,
    ]
  );

  return (
    <VeritasContext.Provider value={value}>{children}</VeritasContext.Provider>
  );
}

export function useVeritas(): VeritasContextValue {
  const ctx = useContext(VeritasContext);
  if (!ctx) {
    throw new Error("useVeritas deve ser usado dentro de VeritasProvider.");
  }
  return ctx;
}
