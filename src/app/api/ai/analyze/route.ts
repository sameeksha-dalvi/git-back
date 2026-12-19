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

        return NextResponse.json(
            { error: "Failed to analyse repository." },
            { status: 500 }
        );
    }
}