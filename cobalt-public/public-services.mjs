// Cobalt's routing IDs, rather than the display labels returned by GET /.
const publicServices = new Set([
  'bilibili', 'bsky', 'facebook', 'loom', 'newgrounds', 'ok', 'pinterest',
  'reddit', 'rutube', 'snapchat', 'streamable', 'tiktok', 'twitch', 'youtube',
]);

export function publicServicesForKey(keyServices) {
  return new Set([...(keyServices ?? [])].filter(service => publicServices.has(service)));
}
