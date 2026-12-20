"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

type MonitoringState = {
  waterLevel: number;
  setWaterLevel: (level: number) => void;
  bannerDismissed: boolean;
  setBannerDismissed: (dismissed: boolean) => void;
  floatingAlertDismissed: boolean;
  setFloatingAlertDismissed: (dismissed: boolean) => void;
  warningAlertDismissed: boolean;
  setWarningAlertDismissed: (dismissed: boolean) => void;
  alertTriggered: boolean;
};

const MonitoringContext = createContext<MonitoringState | null>(null);

const STORAGE_KEY = "monitoring-state";

// Default values - used for both server and initial client render
const DEFAULT_STATE = {
  waterLevel: 1.2,
  bannerDismissed: false,
  floatingAlertDismissed: false,
  warningAlertDismissed: false,
};

export function MonitoringProvider({ children }: { children: ReactNode }) {
  // AuthGuard mounts protected routes only after the client snapshot is ready.
  const [initial] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const saved = JSON.parse(stored);
        return {
          waterLevel: typeof saved.waterLevel === "number" ? saved.waterLevel : DEFAULT_STATE.waterLevel,
          bannerDismissed: saved.bannerDismissed === true,
          floatingAlertDismissed: saved.waterLevel <= 2.5 && saved.floatingAlertDismissed === true,
          warningAlertDismissed: saved.warningAlertDismissed === true,
        };
      }
    } catch (error) {
      console.error("Failed to load monitoring state from localStorage:", error);
    }
    return DEFAULT_STATE;
  });
  const [waterLevel, updateWaterLevel] = useState<number>(initial.waterLevel);
  const [bannerDismissed, setBannerDismissed] = useState(initial.bannerDismissed);
  const [floatingAlertDismissed, updateDismissal] = useState<boolean>(initial.floatingAlertDismissed);
  const [warningAlertDismissed, setWarningAlertDismissed] = useState(initial.warningAlertDismissed);
  const alertTriggered = waterLevel > 2.5;

  const setWaterLevel = useCallback((level: number) => {
    updateWaterLevel(level);
    if (level > 2.5) updateDismissal(false);
  }, []);
  const setFloatingAlertDismissed = useCallback((dismissed: boolean) => {
    updateDismissal(!alertTriggered && dismissed);
  }, [alertTriggered]);

  useEffect(() => {
    try {
      // If water level is critical, don't persist the dismissal state
      // This ensures the alert can show again
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          waterLevel,
          bannerDismissed,
          floatingAlertDismissed: alertTriggered ? false : floatingAlertDismissed,
          warningAlertDismissed,
        })
      );
    } catch (error) {
      console.error("Failed to save monitoring state to localStorage:", error);
    }
  }, [waterLevel, bannerDismissed, floatingAlertDismissed, warningAlertDismissed, alertTriggered]);

  return (
    <MonitoringContext.Provider
      value={{
        waterLevel,
        setWaterLevel,
        bannerDismissed,
        setBannerDismissed,
        floatingAlertDismissed: alertTriggered ? false : floatingAlertDismissed,
        setFloatingAlertDismissed,
        warningAlertDismissed,
        setWarningAlertDismissed,
        alertTriggered,
      }}
    >
      {children}
    </MonitoringContext.Provider>
  );
}

export function useMonitoring() {
  const context = useContext(MonitoringContext);
  if (!context) {
    throw new Error("useMonitoring must be used within a MonitoringProvider");
  }
  return context;
}
