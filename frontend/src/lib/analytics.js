import posthog from 'posthog-js';

const KEY = import.meta.env.VITE_POSTHOG_KEY;
let on = false;

export function initAnalytics() {
  if (!KEY || on) return;
  posthog.init(KEY, {
    api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
    autocapture: false,
    capture_pageview: false,
    disable_session_recording: true,
    persistence: 'localStorage',
  });
  on = true;
}

export function track(event, props = {}) {
  if (!on) return;
  try { posthog.capture(event, props); } catch (e) { /* silent */ }
}
