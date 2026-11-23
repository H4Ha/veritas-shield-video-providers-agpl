// The dedicated Cobalt instance makes one anonymous Web player request.
export async function publicPlayer(client, videoId, clientName) {
  if (clientName !== 'WEB' || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) return { error: 'fetch.fail' };
  if (client.session.logged_in || client.session.cookie || client.session.po_token) return { error: 'youtube.login' };
  const signatureTimestamp = client.session.player?.signature_timestamp;
  if (!signatureTimestamp) return { error: 'fetch.fail' };

  const reply = await client.actions.execute('/player', {
    videoId, client: 'WEB',
    playbackContext: {
      contentPlaybackContext: { signatureTimestamp },
    },
  });
  const data = reply.data;
  const playability = data?.playabilityStatus;
  if (playability?.status === 'LOGIN_REQUIRED') return { error: 'youtube.login' };
  if (playability?.status === 'AGE_VERIFICATION_REQUIRED') return { error: 'content.video.age' };
  if (playability?.status !== 'OK') return { error: 'fetch.fail' };

  const details = data.videoDetails;
  if (details?.videoId !== videoId) return { error: 'fetch.fail' };
  if (details.isPrivate) return { error: 'content.video.private' };
  if (details.isLive || details.isLiveContent) return { error: 'content.video.live' };
  if (typeof details.lengthSeconds !== 'string' || !/^\d{1,7}$/.test(details.lengthSeconds)
      || Number(details.lengthSeconds) < 1) return { error: 'fetch.fail' };
  if (Number(details.lengthSeconds) > 600) return { error: 'content.too_long' };
  const streams = data.streamingData;
  if (streams?.drmFamilies || streams?.licenseInfos
      || [...(streams?.formats ?? []), ...(streams?.adaptiveFormats ?? [])]
        .some(format => format?.drmFamilies || format?.licenseInfos)) return { error: 'youtube.drm' };
  return { reply };
}
