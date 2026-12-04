"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { localToday, type Profile } from "@/lib/migration";
import { parseProfile } from "@/lib/profile-guard";
import {
  STORAGE_KEY,
  migrateLegacyProfile,
  persistCheckProfile,
} from "@/lib/profile-storage";
import { resetStateRelativeAnswers, restoreProfile } from "@/lib/state-answers";
import { occupationIndex } from "../data/occupation-index";

type Args = {
  profile: Profile;
  setProfile: Dispatch<SetStateAction<Profile>>;
  save: boolean;
  setSave: (save: boolean) => void;
  sampleRun: boolean;
  setAsOf: (asOf: string) => void;
};

/**
 * Browser-only state (local date, opt-in saved profile, ?occupation=) is read
 * after hydration so the statically exported HTML matches the first render;
 * then the profile is saved locally only while the reader has opted in.
 */
export function useCheckStorage(args: Args) {
  const { profile, setProfile, save, setSave, sampleRun, setAsOf } = args;
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setAsOf(localToday());
    try {
      migrateLegacyProfile(localStorage);
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        const restored =
          parsed && typeof parsed === "object"
            ? parseProfile(restoreProfile(parsed as Record<string, unknown>))
            : null;
        if (restored) {
          setProfile(restored);
          setSave(true);
        }
      }
    } catch {
      /* A blocked store never prevents the free check. */
    }
    const code = new URLSearchParams(window.location.search).get("occupation");
    if (code && occupationIndex.some((o) => o.code === code))
      // A saved profile's work answers were about its own occupation.
      setProfile((p) =>
        resetStateRelativeAnswers(p, { ...p, occupation: code }),
      );
    // eslint-disable-next-line react-hooks/set-state-in-effect -- post-hydration sync with browser storage
    setLoaded(true);
  }, [setAsOf, setProfile, setSave]);
  useEffect(() => {
    if (!loaded) return;
    try {
      persistCheckProfile(localStorage, profile, save, sampleRun);
    } catch {
      /* Optional local saving may be unavailable. */
    }
  }, [profile, save, loaded, sampleRun]);
}
