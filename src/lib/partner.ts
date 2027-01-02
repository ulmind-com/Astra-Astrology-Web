/**
 * Who may open what under /partner. The server checks every request by role as well;
 * this only decides which screen to show.
 */
export type PartnerRole = "astrologer" | "purohit";

export const PARTNER_LOGIN = "/partner/login";

export const PARTNER_HOME: Record<PartnerRole, string> = {
  astrologer: "/partner/profile",
  purohit: "/partner/purohit",
};

const PARTNER_PATHS: Record<PartnerRole, readonly string[]> = {
  astrologer: [
    "/partner/profile",
    "/partner/appointments",
    "/partner/earnings",
    "/partner/reviews",
    "/partner/security",
  ],
  purohit: ["/partner/purohit", "/partner/earnings", "/partner/security"],
};

export function isPartnerRole(role: string | null | undefined): role is PartnerRole {
  return role === "astrologer" || role === "purohit";
}

/** True for a listed page and anything below it; "/partner/profile-x" is not "/partner/profile". */
export function canOpenPartnerPath(role: PartnerRole, pathname: string): boolean {
  return PARTNER_PATHS[role].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/**
 * Where to go after signing in. `next` comes from the address bar, so only one of this
 * role's own pages is accepted; anything else, another website included, gives their home.
 */
export function partnerDestination(role: PartnerRole, next: string | null | undefined): string {
  if (!next?.startsWith("/partner/") || next.includes("\\")) return PARTNER_HOME[role];
  let url: URL;
  try {
    url = new URL(next, "https://partner.invalid");
  } catch {
    return PARTNER_HOME[role];
  }
  if (url.origin !== "https://partner.invalid") return PARTNER_HOME[role];
  return canOpenPartnerPath(role, url.pathname) ? url.pathname + url.search : PARTNER_HOME[role];
}
