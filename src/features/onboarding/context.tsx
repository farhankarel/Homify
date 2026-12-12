"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { DEFAULT_AREAS } from "./data";

export type Child = { id: string; name: string; dob: string; age: number | null; gender: string; school: string; schedule: string };
export type ReceiptItem = { id: string; name: string; qty: string; price: string };
export type SetupState = {
  household: { id: string; name: string; code: string; mode: "created" | "joined" } | null;
  saved: boolean; // onboarding already written to the database
  size: number | null;
  kids: Child[];
  areas: string[];
  inventory: { mode: "none" | "receipt" | "manual"; receipt: ReceiptItem[]; manual: string[] };
};

const initial: SetupState = {
  household: null, saved: false, size: 4, kids: [], areas: DEFAULT_AREAS,
  inventory: { mode: "none", receipt: [], manual: [] },
};

type Ctx = { state: SetupState; update: (patch: Partial<SetupState>) => void };
const OnboardingCtx = createContext<Ctx | null>(null);

/**
 * In-memory wizard state. It is written to Supabase when the user finishes (see done-step).
 */
export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SetupState>(initial);
  const update = useCallback((patch: Partial<SetupState>) => setState((s) => ({ ...s, ...patch })), []);
  const value = useMemo(() => ({ state, update }), [state, update]);
  return <OnboardingCtx.Provider value={value}>{children}</OnboardingCtx.Provider>;
}

export function useOnboarding() {
  const c = useContext(OnboardingCtx);
  if (!c) throw new Error("useOnboarding must be used inside OnboardingProvider");
  return c;
}

export const TOTAL_STEPS = 6;
