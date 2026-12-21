import "server-only";
import { GoogleGenAI, Type } from "@google/genai";
import ApiError from "@/utils/ApiError";

import type { ExploredConcept, ProjectAnalysis } from "@/types";

const conceptsResponseSchema = {
    type: Type.OBJECT,
    properties: {
        concepts: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: {
                        type: Type.STRING,
                        description: "Name of the programming concept",
                    },
                    description: {
                        type: Type.STRING,
                        description: "Short explanation of the concept demonstrated",
                    },
                    evidence: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "Source file paths supporting this concept",
                    },
                },
                required: ["name", "description", "evidence"],
            },
        },
    },
    required: ["concepts"],
};

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

export async function generateResponse(
    prompt: string,
    model: string
): Promise<string> {
    try {
        const response = await ai.interactions.create({
            model,
            input: prompt,
            store: false,
            response_format: {
                type: "text",
                mime_type: "application/json",
                schema: conceptsResponseSchema,
            },
        });

        return response.output_text ?? "";
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "status" in error &&
            typeof error.status === "number"
        ) {
            const message =
                "message" in error && typeof error.message === "string"
                    ? error.message
                    : "Gemini API request failed.";

            throw new ApiError(message, error.status);
        }

        throw error;
    }
}

export function buildRepositoryPrompt(project: ProjectAnalysis): string {
    const files = project.sourceFiles
        .filter((file) => file.content !== null)
        .map((file) => `File: ${file.path}\n${file.content}`)
        .join("\n\n");

    return `
    Analyse the following GitHub repository.

    Repository: ${project.name}
    Description: ${project.description ?? "No description"}

    Languages: ${project.languages.join(", ") || "None detected"}
    Frameworks: ${project.frameworks.join(", ") || "None detected"}
    Tools: ${project.tools.join(", ") || "None detected"}

    Identify the programming concepts demonstrated in the source code.

    For each concept, provide:
    - name: A short concept name.
    - description: A brief explanation of how it is demonstrated.
    - evidence: An array of source file paths supporting the concept.

    Rules:
    - Identify concepts from actual code, not just dependencies.
    - Use the detected languages, frameworks and tools as context.
    - Only report concepts supported by source code.
    - Avoid duplicate concepts.
    - Do not invent evidence.

    Return valid JSON in this format:

    {
      "concepts": [
        {
          "name": "State management",
          "description": "Uses React useState to manage component state.",
          "evidence": ["src/App.tsx"]
        }
      ]
    }

    Repository source files:

    ${files}
  `;
}

function isValidConcepts(
    concepts: unknown
): concepts is ExploredConcept[] {
    if (!Array.isArray(concepts)) {
        return false;
    }

    return concepts.every(
        (concept) =>
            typeof concept.name === "string" &&
            typeof concept.description === "string" &&
            Array.isArray(concept.evidence) &&
            concept.evidence.every(
                (path: unknown) => typeof path === "string"
            )
    );
}

export async function analyzeRepository(
    project: ProjectAnalysis
): Promise<ExploredConcept[]> {
    const prompt = buildRepositoryPrompt(project);

    const response = await generateResponse(
        prompt,
        "gemini-3.5-flash-lite"
    );

    const result: unknown = JSON.parse(response);

    if (
        typeof result !== "object" ||
        result === null ||
        !("concepts" in result) ||
        !isValidConcepts(result.concepts)
    ) {
        throw new Error("Gemini returned an invalid concepts response");
    }


    const availablePaths = new Set(
        project.sourceFiles
            .filter((file) => file.content !== null)
            .map((file) => file.path)
    );

    for (const concept of result.concepts) {
        for (const path of concept.evidence) {
            if (!availablePaths.has(path)) {
                throw new Error(
                    `Gemini returned invalid evidence path: ${path}`
                );
            }
        }
    }

    return result.concepts;
}