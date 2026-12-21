
import { NextResponse } from "next/server";

import { analyzeRepository } from "@/services/gemini";
import type { ProjectAnalysis } from "@/types";
import ApiError from "@/utils/ApiError";
import {
    getClientIpHash,
    reserveAiAnalysis,
    finishAiAnalysis,
} from "@/lib/aiRateLimit";

export async function POST(request: Request) {
    try {
        const project: ProjectAnalysis = await request.json();

        const ipHash = getClientIpHash(request);
        const reservation = await reserveAiAnalysis(ipHash);

        if (!reservation.allowed) {
            const isCooldown = reservation.reason === "cooldown";

            return NextResponse.json(
                {
                    error: {
                        code: isCooldown
                            ? "AI_COOLDOWN"
                            : "AI_DAILY_LIMIT_REACHED",
                        message: isCooldown
                            ? "Please wait a minute before trying another AI analysis."
                            : "You've reached your daily limit of 3 AI analyses. Please try again tomorrow.",
                    },
                },
                { status: 429 }
            );
        }

        try {
            const concepts = await analyzeRepository(project);

            await finishAiAnalysis(reservation, true);

            return NextResponse.json({ concepts });
        } catch (error) {
            await finishAiAnalysis(reservation, false);
            throw error;
        }
    } catch (error) {
        console.error("Repository analysis error:", error);

        if (error instanceof ApiError) {
            const isUnavailable = error.status === 503;
            const isRateLimited = error.status === 429;

            return NextResponse.json(
                {
                    error: {
                        code: isUnavailable
                            ? "AI_SERVICE_UNAVAILABLE"
                            : isRateLimited
                                ? "AI_RATE_LIMITED"
                                : "ANALYSIS_FAILED",
                        message: isUnavailable
                            ? "AI analysis is temporarily unavailable. Please try again shortly."
                            : isRateLimited
                                ? "AI service is receiving too many requests. Please try again later."
                                : "Something went wrong while analysing this repository. Please try again.",
                    },
                },
                { status: error.status }
            );
        }

        return NextResponse.json(
            {
                error: {
                    code: "ANALYSIS_FAILED",
                    message: "Something went wrong while analysing this repository. Please try again.",
                },
            },
            { status: 500 }
        );
    }
}