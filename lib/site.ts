// lib/site.ts
//
// Club-wide addresses and contact details shared by every page.

/**
 * The live site's address, for links that must be absolute: share images,
 * the sitemap, search engine data (canonical addresses included). It must be
 * the domain the site is served on, or Google is sent to pages that don't
 * exist. Change it here (or set NEXT_PUBLIC_SITE_URL) when the site moves to
 * athleticosc.com, which still serves the club's old website.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://athletico-lb.com").replace(/\/+$/, "");

/** HQ WhatsApp, digits only with country code. */
export const WHATSAPP_NUMBER = "96170202030";

/** Padel and SPA bookings at Athletico Sports City, digits only with country code. */
export const PADEL_SPA_WHATSAPP_NUMBER = "96176186647";

export const DEFAULT_WHATSAPP_MESSAGE = "Hello! I would like to get more information.";

export function whatsappLink(
  message: string = DEFAULT_WHATSAPP_MESSAGE,
  number: string = WHATSAPP_NUMBER,
): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Instagram post with the weekly training schedules for every branch. */
export const TRAINING_SCHEDULE_URL = "https://www.instagram.com/p/DcePPf1DaCv/";

export const MARKETING_EMAIL = "Philmatta@athleticosportsclub.com";
export const CAREERS_EMAILS = [
  "Philmatta@athleticosportsclub.com",
  "V.jamous@athleticosportsclub.com",
];
