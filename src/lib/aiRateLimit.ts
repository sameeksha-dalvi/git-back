import "server-only";
import { createHash,randomUUID } from "node:crypto";
import { redis } from "@/lib/redis";

export function getClientIpHash(request: Request): string {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0].trim() || "unknown";

    return createHash("sha256")
        .update(ip)
        .digest("hex");
}

const MAX_DAILY_ANALYSES = 2;
const RESERVATION_TTL = 15 * 60;

function getSecondsUntilUtcMidnight(): number {
    const now = new Date();

    const nextMidnight = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + 1
    );

    return Math.ceil((nextMidnight - now.getTime()) / 1000);
}

export async function reserveAiAnalysis(ipHash: string) {
    const date = new Date().toISOString().slice(0, 10);

    const successKey = `git-back:ai:success:${ipHash}:${date}`;
    const pendingKey = `git-back:ai:pending:${ipHash}:${date}`;
    const cooldownKey = `git-back:ai:cooldown:${ipHash}`;

    const reservationToken = randomUUID();
    const reservationKey = `git-back:ai:reservation:${reservationToken}`;

    const result = await redis.eval(
        `
        if redis.call("EXISTS", KEYS[3]) == 1 then
            return -1
        end

        local successes = tonumber(redis.call("GET", KEYS[1]) or "0")
        local pending = tonumber(redis.call("GET", KEYS[2]) or "0")

        if successes + pending >= tonumber(ARGV[1]) then
            return 0
        end

        redis.call("INCR", KEYS[2])
        redis.call("EXPIRE", KEYS[2], tonumber(ARGV[2]))
        redis.call("SET", KEYS[4], "1", "EX", tonumber(ARGV[3]))

        return 1
        `,
        [successKey, pendingKey, cooldownKey, reservationKey],
        [
            MAX_DAILY_ANALYSES,
            getSecondsUntilUtcMidnight(),
            RESERVATION_TTL,
        ]
    );

    if (result !== 1) {
        return {
            allowed: false,
            reason: result === -1 ? "cooldown" : "daily-limit",
        } as const;
    }

    return {
        allowed: true,
        reservationToken,
        successKey,
        pendingKey,
        cooldownKey,
        reservationKey,
    } as const;
}

export async function finishAiAnalysis(
    reservation: {
        successKey: string;
        pendingKey: string;
        cooldownKey: string;
        reservationKey: string;
    },
    succeeded: boolean
) {
    const result = await redis.eval(
        `
        if redis.call("EXISTS", KEYS[3]) == 0 then
            return 0
        end

        redis.call("DEL", KEYS[3])

        local pending = tonumber(redis.call("GET", KEYS[2]) or "0")

        if pending > 0 then
            redis.call("DECR", KEYS[2])
        end

        if ARGV[1] == "success" then
            redis.call("INCR", KEYS[1])
            redis.call("EXPIRE", KEYS[1], tonumber(ARGV[2]))
        else
            redis.call("SET", KEYS[4], "1", "EX", 60)
        end

        return 1
        `,
        [
            reservation.successKey,
            reservation.pendingKey,
            reservation.reservationKey,
            reservation.cooldownKey,
        ],
        [
            succeeded ? "success" : "failure",
            getSecondsUntilUtcMidnight(),
        ]
    );

    return result === 1;
}