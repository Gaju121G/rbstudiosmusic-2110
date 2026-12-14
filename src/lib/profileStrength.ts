// Profile Strength — artist/label ka profile kitna complete hai (0-100%).
// Real profile data (user_profiles row) se calculate hota hai. Dono dashboards
// aur card isko use karte hain.

export type ProfileLike = Record<string, unknown> | null | undefined;

export interface ProfileCheck {
  label: string;
  ok: boolean;
}

export interface ProfileStrengthResult {
  pct: number;
  done: number;
  total: number;
  checks: ProfileCheck[];
  missing: string[];
}

const nonEmpty = (v: unknown): string => String(v ?? '').trim();

/** Profile kitna complete hai — har item barabar weight (total 5 items) */
export function profileStrength(p: ProfileLike, kind: 'artist' | 'label' = 'artist'): ProfileStrengthResult {
  const src = (p || {}) as Record<string, unknown>;
  const name =
    kind === 'label'
      ? nonEmpty(src.label_name ?? src.display_name ?? src.artist_name)
      : nonEmpty(src.display_name ?? src.artist_name ?? src.label_name);
  const checks: ProfileCheck[] = [
    { label: 'Naam', ok: name.length > 0 },
    { label: 'Phone number', ok: nonEmpty(src.phone).replace(/\D/g, '').length >= 10 },
    { label: 'Profile photo', ok: nonEmpty(src.profile_image).length > 0 },
    { label: 'Genre', ok: nonEmpty(src.genre).length > 0 },
    { label: 'Bio (20+ characters)', ok: nonEmpty(src.bio).length >= 20 },
  ];
  const done = checks.filter((c) => c.ok).length;
  return {
    pct: Math.round((done / checks.length) * 100),
    done,
    total: checks.length,
    checks,
    missing: checks.filter((c) => !c.ok).map((c) => c.label),
  };
}
