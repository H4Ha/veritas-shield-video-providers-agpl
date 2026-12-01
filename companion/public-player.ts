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
    const ecatchers = Array.isArray(tracking)
        ? tracking.filter((entry) => entry && typeof entry === "object" && entry.service === "ECATCHER")
        : [];
    if (ecatchers.length === 0 || !Array.isArray(ecatchers[0].params)) {
        throw new Error("COMPANION_PROTOCOL_ERROR: missing or malformed ECATCHER params in Android player response");
    }
    const firstClientNames: unknown[] = [];
    for (const param of ecatchers[0].params) {
        if (param && typeof param === "object" && param.key === "client.name") {
            firstClientNames.push(param.value);
        }
    }
    const allClientNames: unknown[] = [];
    for (const entry of ecatchers) {
        if (!Array.isArray(entry.params)) {
            throw new Error("COMPANION_PROTOCOL_ERROR: malformed ECATCHER params in Android player response");
        }
        for (const param of entry.params) {
            if (param && typeof param === "object" && param.key === "client.name") {
                allClientNames.push(param.value);
            }
        }
    }
    if (firstClientNames.length !== 1 || firstClientNames[0] !== "ANDROID" || allClientNames.length !== 1) {
        throw new Error("COMPANION_PROTOCOL_ERROR: Companion could not confirm an unambiguous Android player response");
    }
    return reply;
}
