// Public tracker IDs. Keep this module browser-safe because collection and reports share it.
const STUDIO = 'bdc2b630-3023-4961-8969-ca0b462cd08b';
const WORKSPACE = 'ae6ce92e-b4ef-429c-8919-83d9d433857a';

export function isPolaWebsite(website?: string | null) {
  return website === STUDIO || website === WORKSPACE;
}

export function enablePolaErrors(website: string | null, hostname: string) {
  if (website === STUDIO) return hostname === 'pola-studio.de' || hostname === 'www.pola-studio.de';
  return (
    website === WORKSPACE &&
    (hostname === 'workspace.pola-studio.de' || hostname === 'workspace.pola-purpose.de')
  );
}

// Apply after the site's beforeSend hook. Workspace URLs and exception messages
// can contain private references. Keep only the route type and compiled asset locations.
export function filterPolaError<T extends Record<string, unknown> | null | undefined>(
  website: string | null,
  event: T,
) {
  if (website !== WORKSPACE || !event) return event;
  const kind = String(event.url).match(/^\/(?:[a-z]{2}\/)?(offers|documents|invoices)(?:\/|$)/)?.[1];
  const type = String(event.name);
  const name = /^(?:Type|Reference|Syntax|Range|URI|Eval|Aggregate)?Error$/.test(type)
    ? type
    : 'Error';
  const locations = String(event.stack).match(/\/_astro\/[\w.-]{1,160}\.m?js:\d+:\d+/g) || [];
  return {
    website: WORKSPACE,
    version: event.version,
    eventId: event.eventId,
    timestamp: event.timestamp,
    handled: event.handled,
    name,
    message: name + ' in Workspace',
    stack: locations.slice(0, 12).map(file => '    at ' + file).join('\n'),
    url: kind ? '/' + kind : '/',
  };
}
