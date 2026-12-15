import { site } from "@/config/site";

/**
 * Lien WhatsApp avec un message pré-rempli (réservation, contact, bouton flottant).
 * À ouvrir avec window.location.href : plus fiable que window.open
 * dans les navigateurs intégrés d'Instagram et TikTok.
 */
export function whatsappSendUrl(message: string): string {
  return `https://api.whatsapp.com/send?phone=${site.phone.whatsapp}&text=${encodeURIComponent(message)}`;
}
