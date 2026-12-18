import { NextResponse } from "next/server";
import { generateResponse } from "@/services/gemini";

export async function GET() {
  try {
    const response = await generateResponse(
      "Reply with: Git Back is connected to Gemini!",
      "gemini-3.5-flash"
    );

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Gemini API error:", error);

    return NextResponse.json(
      { error: "Failed to connect to Gemini" },
      { status: 500 }
    );
  }
}