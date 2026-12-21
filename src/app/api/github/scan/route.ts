import { NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { redis } from "@/lib/redis";

const MAX_SCANS = 5;
const WINDOW_SECONDS = 10 * 60;
const TOKEN_TTL_SECONDS = 15 * 60;

export async function POST(request: Request) {
    try {
        const forwardedFor = request.headers.get("x-forwarded-for");
        const ip = forwardedFor?.split(",")[0].trim() || "unknown";

        const ipHash = createHash("sha256")
            .update(ip)
            .digest("hex");

        const rateLimitKey = `git-back:github-scans:${ipHash}`;

        const scanCount = await redis.incr(rateLimitKey);

        if (scanCount === 1) {
            await redis.expire(rateLimitKey, WINDOW_SECONDS);
        }

        if (scanCount > MAX_SCANS) {
            return NextResponse.json(
                {
                    error: "You've reached the scan limit. Please try again in 10 minutes.",
                },
                { status: 429 }
            );
        }

        const scanToken = randomUUID();

        await redis.set(
            `git-back:scan-token:${scanToken}`,
            ipHash,
            { ex: TOKEN_TTL_SECONDS }
        );

        return NextResponse.json({ scanToken });
    } catch (error) {
        console.error("GitHub scan authorization error:", error);

        return NextResponse.json(
            { error: "Unable to start a GitHub scan. Please try again." },
            { status: 500 }
        );
    }
}