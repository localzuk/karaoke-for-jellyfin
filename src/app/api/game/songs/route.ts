import { NextResponse } from "next/server";
import { getJellyfinService } from "@/services/jellyfin";

/** Every song the music games can ask about; read by server/game. */
export async function GET() {
  try {
    const songs = await getJellyfinService().getGameSongs();
    return NextResponse.json({ success: true, data: songs });
  } catch (error) {
    console.error("Game songs API error:", error);
    return NextResponse.json(
      { success: false, error: { code: "GAME_SONGS_FAILED" } },
      { status: 500 }
    );
  }
}
