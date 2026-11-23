import { readFileSync, writeFileSync } from 'node:fs';

function replaceOnce(path, original, replacement) {
  const source = readFileSync(path, 'utf8');
  if (source.split(original).length !== 2) {
    throw new Error(`Pinned Cobalt source did not match: ${path}`);
  }
  writeFileSync(path, source.replace(original, replacement));
}

const service = '/app/src/processing/services/youtube.js';
replaceOnce(service, 'import { Innertube, Platform, Session } from "youtubei.js";', [
  'import { Innertube, Platform, Session, YT } from "youtubei.js";',
  'import { randomBytes } from "node:crypto";',
  'import { publicPlayer } from "./veritas-public-player.mjs";',
].join('\n'));
replaceOnce(service, [
  "    const rawCookie = getCookie('youtube');",
  '    const cookie = rawCookie?.toString();',
  '',
  '    const sessionTokens = getYouTubeSession();',
  '    const retrieve_player = Boolean(sessionTokens || cookie);',
].join('\n'), [
  '    const cookie = undefined;',
  '    const sessionTokens = undefined;',
  '    const retrieve_player = true;',
].join('\n'));
replaceOnce(service, '        info = await yt.getBasicInfo(o.id, { client: innertubeClient });', [
  '        const result = await publicPlayer(yt, o.id, innertubeClient);',
  '        if (result.error) return { error: result.error };',
  '        info = new YT.VideoInfo([result.reply], yt.actions, randomBytes(12).toString("base64url"));',
].join('\n'));
replaceOnce(service, [
  '                video = await video.decipher(innertube.session.player);',
  '                audio = await audio.decipher(innertube.session.player);',
].join('\n'), [
  '                video = await video.decipher(innertube.session.player);',
  '                audio = await audio.decipher(innertube.session.player);',
  '                if (!video || !audio) return { error: "fetch.fail" };',
].join('\n'));
const api = '/app/src/core/api.js';
const parserImport = 'import { extract } from "../processing/url.js";';
replaceOnce(api, parserImport, [
  parserImport,
  'import { publicServicesForKey } from "./veritas-public-services.mjs";',
].join('\n'));
replaceOnce(api, '            APIKeys.getAllowedServices(req.rateLimitKey),',
  '            publicServicesForKey(APIKeys.getAllowedServices(req.rateLimitKey)),');
replaceOnce(api, '                version: version,', [
  '                version: version,',
  '                veritasPublicYouTube: "anonymous-web-v1",',
  '                veritasPublicRoutes: "allowlisted-v1",',
].join('\n'));
