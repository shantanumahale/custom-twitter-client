import { NextRequest, NextResponse } from "next/server";
import { getTwitterClient } from "@/lib/twitter";

export async function POST(req: NextRequest) {
  try {
    const { tweets } = await req.json();

    if (!Array.isArray(tweets) || tweets.length < 2) {
      return NextResponse.json(
        { error: "A thread requires at least 2 tweets" },
        { status: 400 }
      );
    }

    for (const t of tweets) {
      if (!t || typeof t !== "string" || t.trim().length === 0) {
        return NextResponse.json({ error: "Each tweet must have text" }, { status: 400 });
      }
      if (t.length > 280) {
        return NextResponse.json(
          { error: `Tweet exceeds 280 characters: "${t.slice(0, 30)}..."` },
          { status: 400 }
        );
      }
    }

    const client = getTwitterClient();
    const posted: { id: string; text: string }[] = [];

    let lastId: string | undefined;
    for (const text of tweets) {
      const result = await client.v2.tweet(
        lastId ? { text, reply: { in_reply_to_tweet_id: lastId } } : text
      );
      posted.push({ id: result.data.id, text: result.data.text });
      lastId = result.data.id;
    }

    return NextResponse.json({ success: true, thread: posted });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to post thread";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
