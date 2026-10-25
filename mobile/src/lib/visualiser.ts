import { externalHttps } from '../security.ts';

// Standalone kitchen visualiser (Vercel project "3dkitchen") — no ?embed=hero,
// so it renders its own header + mode toggle. Deep-linked ?colour=/design URLs
// are handled by the page itself.
export const VISUALISER_URL = 'https://3dkitchen-khaki.vercel.app/';
export const VISUALISER_ORIGIN = 'https://3dkitchen-khaki.vercel.app';

export interface VisualiserDesign {
  type: 'whatsapp_click';
  text: string;
}

/**
 * Parses window.ReactNativeWebView.postMessage payloads from the embedded
 * visualiser (see kitchen-visualizer/src/lib/embed.js postToNative). Only the
 * "Chat to us" tap is actionable — it carries the prebuilt design message that
 * we drop into the app chat instead of handing off to WhatsApp.
 */
export function parseVisualiserMessage(raw: unknown): VisualiserDesign | null {
  if (typeof raw !== 'string' || raw.length > 16384) return null;
  try {
    const m: unknown = JSON.parse(raw);
    if (!m || typeof m !== 'object') return null;
    const msg = m as Record<string, unknown>;
    if (msg.source !== 'hds-visualiser') return null;
    if (msg.type === 'whatsapp_click' && typeof msg.text === 'string' && msg.text.trim().length > 0 && msg.text.length <= 4000) {
      return { type: 'whatsapp_click', text: msg.text };
    }
    return null;
  } catch {
    return null;
  }
}

/** Top-frame navigations: same-origin page loads stay, everything else is
 *  handed to the OS (wa.me deep-links reach WhatsApp; other https open in a
 *  browser tab). Non-https schemes are always blocked. */
export function visualiserNavAction(url: string): 'stay' | 'external' | 'block' {
  const https = externalHttps(url);
  if (!https) return 'block';
  try {
    return new URL(https).origin === VISUALISER_ORIGIN ? 'stay' : 'external';
  } catch {
    return 'block';
  }
}
