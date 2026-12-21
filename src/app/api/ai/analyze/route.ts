
import { NextResponse } from "next/server";

import { analyzeRepository } from "@/services/gemini";
import type { ProjectAnalysis } from "@/types";
import ApiError from "@/utils/ApiError";

export async function POST(request: Request) {
    try {
        const project: ProjectAnalysis = await request.json();

        const concepts = await analyzeRepository(project);

        return NextResponse.json({ concepts });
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