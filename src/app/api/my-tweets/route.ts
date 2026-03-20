import { NextResponse } from "next/server";
import { getTwitterClient } from "@/lib/twitter";

export async function GET() {
  try {
    const client = getTwitterClient();
    const me = await client.v2.me();
    const timeline = await client.v2.userTimeline(me.data.id, {
      max_results: 50,
      "tweet.fields": ["created_at", "conversation_id", "in_reply_to_user_id"],
    });

    const tweets = timeline.data.data ?? [];

    return NextResponse.json({ success: true, tweets, user: me.data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch tweets";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
