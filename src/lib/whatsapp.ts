import { site } from "@/config/site";

/** Lien d'ouverture d'une discussion WhatsApp, sans message (bouton flottant). */
export const whatsappChatUrl = `https://wa.me/${site.phone.whatsapp}`;

/**
 * Lien WhatsApp avec un message pré-rempli (réservation, contact).
 * À ouvrir avec window.location.href : plus fiable que window.open
 * dans les navigateurs intégrés d'Instagram et TikTok.
 */
export function whatsappSendUrl(message: string): string {
  return `https://api.whatsapp.com/send?phone=${site.phone.whatsapp}&text=${encodeURIComponent(message)}`;
}
