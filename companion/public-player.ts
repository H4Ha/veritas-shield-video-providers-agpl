// Companion's YT_PLAYER_REQ_LOCATION extension point. Keep the upstream
// Innertube wrapper and one anonymous ANDROID player request, with no content flags.
import type { Innertube } from 'youtubei.js';

export async function youtubePlayerReq(client: Innertube, videoId: string) {
    const { session } = client;
    if (session.logged_in || session.cookie || session.po_token || session.player?.po_token) {
        throw new Error("Companion requires an anonymous YouTube session");
    }

    const reply = await client.actions.execute("/player", { videoId, client: "ANDROID" });
    const data = reply.data;
    if (!data?.streamingData) return reply;
    if (data.playabilityStatus?.status !== "OK") {
        return { ...reply, data: { ...data, streamingData: undefined } };
    }

    const tracking = data.responseContext?.serviceTrackingParams;
    const ecatcher = Array.isArray(tracking)
        ? tracking.find((entry) => entry?.service === "ECATCHER")
        : undefined;
    const clientName = Array.isArray(ecatcher?.params)
        ? ecatcher.params.find((param) => param?.key === "client.name")?.value
        : undefined;
    if (clientName !== "ANDROID") {
        throw new Error("Companion could not confirm the Android player response");
    }
    return reply;
}
