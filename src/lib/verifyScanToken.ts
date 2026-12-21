import "server-only";
import { createHash } from "node:crypto";
import { redis } from "@/lib/redis";

export default async function verifyScanToken(request: Request) {
    const token = request.headers.get("x-git-back-scan-token");

    if (!token) {
        return false;
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0].trim() || "unknown";

    const ipHash = createHash("sha256")
        .update(ip)
        .digest("hex");

    const storedIpHash = await redis.get<string>(
        `git-back:scan-token:${token}`
    );

    return storedIpHash === ipHash;
}