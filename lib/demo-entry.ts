"use client";

// Signs this browser into the local demo as a sample actor or casting director.
// Only meaningful on a build without a backend (DEMO_MODE).

import { seedDemo } from "@/lib/demo-seed";
import { useStore } from "@/lib/store";

export const DEMO_SITE_URL = "https://castit-demo.vercel.app/demo";

const DEMO_ACTOR = {
  name: "נועה לוי",
  email: "demo@castit.app",
  username: "noa.levi",
  avatarSeed: "noa-levi",
  birthYear: 1997,
  bio: "שחקנית, בוגרת ניסן נתיב. תיאטרון, טלוויזיה ופרסומות.",
  typecast: {
    gender: "Female", heightCm: 168, weightKg: 58, ageRangeMin: 24, ageRangeMax: 32,
    skinTone: "Medium", eyeColor: "Brown", hairColor: "Dark Brown", hairLength: "Long",
    languages: ["Hebrew", "English"], skills: ["Singing", "Dance"],
    genres: ["Drama", "Comedy"], location: "Tel Aviv", experienceLevel: "Established",
  },
};

const DEMO_CASTER = {
  name: "דנה כהן",
  email: "demo-pro@castit.app",
  username: "dana.casting",
  avatarSeed: "dana-cohen",
  studio: "Dana Cohen Casting",
  specialization: ["Film", "TV", "Commercial"] as ("Film" | "TV" | "Commercial")[],
  yearsActive: 12,
};

export type DemoSide = "Talent" | "Casting Pro";

export function enterDemo(side: DemoSide) {
  seedDemo();
  const st = useStore.getState();
  st.setProfile({
    ...(side === "Talent" ? DEMO_ACTOR : DEMO_CASTER),
    typecast: DEMO_ACTOR.typecast,
    role: side,
  });
  st.signIn();
  if (!st.onboarded) st.completeOnboarding();
  // Skip the first-run tour so the demo opens straight on the app.
  try { localStorage.setItem("castit_onboarding_done_v1", "1"); } catch {}
}

