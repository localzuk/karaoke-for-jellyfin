import { NextResponse } from "next/server";
import { getJellyfinService } from "@/services/jellyfin";
import { buildGameLibrary } from "@/lib/gameLibrary";

/** The music the games can use, by artist and album, for the host to pick from. */
export async function GET() {
  try {
    const songs = await getJellyfinService().getGameSongs();
    return NextResponse.json({ success: true, data: buildGameLibrary(songs) });
  } catch (error) {
    console.error("Game library API error:", error);
    return NextResponse.json(
      { success: false, error: { code: "GAME_LIBRARY_FAILED" } },
      { status: 500 }
    );
  }
}
