
import { NextResponse } from "next/server";

import { analyzeRepository } from "@/services/gemini";
import type { ProjectAnalysis } from "@/types";

export async function POST(request: Request) {
    try {
        const project: ProjectAnalysis = await request.json();

        const concepts = await analyzeRepository(project);

        return NextResponse.json({ concepts });
    } catch (error) {
        console.error("Repository analysis error:", error);

        const status =
            typeof error === "object" &&
            error !== null &&
            "status" in error &&
            typeof error.status === "number"
                ? error.status
                : 500;

        if (status === 503) {
            return NextResponse.json(
                {
                    error: {
                        code: "AI_SERVICE_UNAVAILABLE",
                        message:
                            "AI analysis is temporarily unavailable. Please try again shortly.",
                    },
                },
                { status: 503 }
            );
        }

        if (status === 429) {
            return NextResponse.json(
                {
                    error: {
                        code: "AI_RATE_LIMITED",
                        message:
                            "AI service is receiving too many requests. Please try again later.",
                    },
                },
                { status: 429 }
            );
        }

        return NextResponse.json(
            {
                error: {
                    code: "ANALYSIS_FAILED",
                    message:
                        "Something went wrong while analysing this repository. Please try again.",
                },
            },
            { status: 500 }
        );
    }
}