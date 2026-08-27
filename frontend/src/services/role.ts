/** Role selection persisted locally — registration/auth comes in a later phase. */

export type Role = "farmer" | "driver";

const ROLE_KEY = "unnati_role";

export function getRole(): Role | null {
  try {
    const value = window.localStorage.getItem(ROLE_KEY);
    return value === "farmer" || value === "driver" ? value : null;
  } catch {
    return null;
  }
}

export function setRole(role: Role): void {
  try {
    window.localStorage.setItem(ROLE_KEY, role);
  } catch {
    /* storage unavailable — role simply won't persist */
  }
}

export function clearRole(): void {
  try {
    window.localStorage.removeItem(ROLE_KEY);
  } catch {
    /* ignore */
  }
}
