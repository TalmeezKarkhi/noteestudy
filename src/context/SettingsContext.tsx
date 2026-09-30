import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_SETTINGS, type UserSettings } from "@/types";

interface SettingsContextValue {
  settings: UserSettings;
  updateSettings: (updates: Partial<UserSettings>) => Promise<{ error: string | null }>;
  saving: boolean;
  saveState: "idle" | "saving" | "saved" | "error";
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

function mergeSettings(raw: unknown): UserSettings {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_SETTINGS };
  const obj = raw as Record<string, unknown>;
  return {
    dark_mode: typeof obj.dark_mode === "boolean" ? obj.dark_mode : DEFAULT_SETTINGS.dark_mode,
    larger_text: typeof obj.larger_text === "boolean" ? obj.larger_text : DEFAULT_SETTINGS.larger_text,
    notifications: typeof obj.notifications === "boolean" ? obj.notifications : DEFAULT_SETTINGS.notifications,
    language: typeof obj.language === "string" ? obj.language : DEFAULT_SETTINGS.language,
  };
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth();
  const [settings, setSettings] = useState<UserSettings>({ ...DEFAULT_SETTINGS });
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveTimer, setSaveTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  // Load settings from profile
  useEffect(() => {
    if (profile?.settings) {
      setSettings(mergeSettings(profile.settings));
    } else {
      setSettings({ ...DEFAULT_SETTINGS });
    }
  }, [profile]);

  // Apply dark mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.dark_mode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [settings.dark_mode]);

  // Apply larger text class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.larger_text) {
      root.classList.add("larger-text");
    } else {
      root.classList.remove("larger-text");
    }
  }, [settings.larger_text]);

  const updateSettings = useCallback(
    async (updates: Partial<UserSettings>) => {
      if (!user) return { error: "Not authenticated" };

      const newSettings = { ...settings, ...updates };
      setSettings(newSettings);
      setSaving(true);
      setSaveState("saving");

      if (saveTimer) clearTimeout(saveTimer);

      const { error } = await supabase
        .from("profiles")
        .update({ settings: newSettings })
        .eq("id", user.id);

      setSaving(false);

      if (error) {
        console.error("Settings save error:", error.message);
        setSaveState("error");
        // Revert on error
        setSettings(settings);
        const timer = setTimeout(() => setSaveState("idle"), 3000);
        setSaveTimer(timer);
        return { error: error.message };
      }

      setSaveState("saved");
      const timer = setTimeout(() => setSaveState("idle"), 2500);
      setSaveTimer(timer);
      return { error: null };
    },
    [user, settings, saveTimer]
  );

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, saving, saveState }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
