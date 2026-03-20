import { NextRequest, NextResponse } from "next/server";
import { getTwitterClient } from "@/lib/twitter";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json({ error: "Tweet text is required" }, { status: 400 });
    }

    if (text.length > 280) {
      return NextResponse.json({ error: "Tweet exceeds 280 characters" }, { status: 400 });
    }

    const client = getTwitterClient();
    const result = await client.v2.tweet(text);

    return NextResponse.json({
      success: true,
      tweet: {
        id: result.data.id,
        text: result.data.text,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to post tweet";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
