import { NextRequest, NextResponse } from "next/server";
import { getTwitterClient } from "@/lib/twitter";

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Tweet ID is required" }, { status: 400 });
    }

    const client = getTwitterClient();
    const result = await client.v2.deleteTweet(id);

    return NextResponse.json({
      success: true,
      deleted: result.data.deleted,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete tweet";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
