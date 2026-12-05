// PostHog web analytics. Does nothing unless PUBLIC_POSTHOG_KEY is set at
// build time, so local builds and previews without the key send no data.
// The SDK is loaded as a separate chunk after the page is interactive.
import type { PostHog } from 'posthog-js';

const key = import.meta.env.PUBLIC_POSTHOG_KEY;
const host = import.meta.env.PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';

let ph: PostHog | undefined;
const queue: [string, Record<string, unknown> | undefined][] = [];

export function track(event: string, props?: Record<string, unknown>) {
  if (!key) return;
  if (ph) ph.capture(event, props);
  else queue.push([event, props]);
}

export function initAnalytics() {
  if (!key) return;

  // Named events for the actions this page exists for. Autocapture still
  // records every click; these make the important ones easy to chart.
  document.addEventListener('click', (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('[data-ph]');
    if (!el) return;
    const props: Record<string, string> = {};
    for (const [k, v] of Object.entries(el.dataset)) {
      if (k.startsWith('ph') && k !== 'ph') props[k.slice(2).toLowerCase()] = v ?? '';
    }
    track(el.dataset.ph!, props);
  });

  import('posthog-js').then(({ default: posthog }) => {
    posthog.init(key, {
      api_host: host,
      defaults: '2026-08-30',
      // A marketing site with no logins: keep visitors anonymous.
      person_profiles: 'identified_only',
    });
    posthog.register({ site: 'aama-group' });
    ph = posthog;
    queue.splice(0).forEach(([e, p]) => posthog.capture(e, p));
  });
}
