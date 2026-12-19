# Karaoke For Jellyfin

> [!NOTE]
> This is a fork of [johnpc/karaoke-for-jellyfin](https://github.com/johnpc/karaoke-for-jellyfin), which does the heavy lifting. See [what this fork adds](#what-this-fork-adds).
> There is no ready-made Docker image of this fork; build it from source as described in [Getting Started](#getting-started).

A web-based karaoke system that integrates with Jellyfin media server to provide karaoke functionality.

The system has three main interfaces:

1. **Mobile Interface** (`<hostname>/`): Search and queue songs from your phone
2. **TV Display** (`<hostname>/tv`): Full-screen karaoke experience for the big screen
3. **Admin Interface** (`<hostname>/admin`): Host controls for managing playback and the karaoke session

### What this fork adds

- **Jukebox mode**: a switch on the admin page between Karaoke and Jukebox. Jukebox skips the score, applause and countdown and goes straight to the next song. The choice is remembered across restarts. Jukebox mode can also play a Jellyfin playlist, in order or shuffled, once or forever, whenever nobody has queued a song
- **Music quiz games**: a Games mode where everyone plays on their phones. Guess the song from its first ten seconds (faster answers score more) or from a line of its lyrics, picking from eight songs each round. The host can leave artists, albums and songs out of the games
- **Bigger QR code** on the TV, so phones can join from across the room
- **Animated Christmas backgrounds** for the TV display: ten scenes to pick from on the admin page, or shuffle through
- **Song lists that follow the mode**: in Karaoke mode phones only list songs with lyrics, and the artists and albums that have some. In Jukebox mode they list everything. Open phone pages update when the mode changes
- **Dark mode** for the phone page: follows the phone's own setting, with a button to override it
- **Complete search results**: long lists no longer stop loading early, and broad searches are no longer cut short by Jellyfin's default limits
- **Safer with several TV screens**: a screen that finishes a song late no longer cuts off the next one

There is also a companion Android app, [SingFin TV](https://github.com/localzuk/singfin-tv), which shows the TV display full screen on projectors and TV boxes.

### Mobile Interface

Use your phone to search and queue songs while others sing along on the TV.

| Search & Browse                                                             | Add Songs                                                            | Manage Queue                                                         |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| ![Mobile Search](./screenshots/mobile-1-search-artists-playlists-songs.png) | ![Add Song](./screenshots/mobile-2-add-song-to-queue.png)            | ![Queue Management](./screenshots/mobile-3-manage-queue.png)         |
| Search by artist, playlist, or song title with real-time results            | Add songs to the queue with server confirmation and loading feedback | View and manage the current queue with drag-to-reorder functionality |

### TV Display

Full-screen karaoke experience with lyrics, performance feedback, and queue management.

| Auto-Play & Controls                                            | Sing-Along Lyrics                                                          | Performance Rating                                                               | Next Song Countdown                                           |
| --------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| ![TV Autoplay](./screenshots/tv-1-autoplay-when-song-added.png) | ![TV Lyrics](./screenshots/tv-2-sing-along-with-lyrics.png)                | ![TV Rating](./screenshots/tv-3-graded-singing-performance.png)                  | ![TV Next Up](./screenshots/tv-4-next-up-countdown.png)       |
| Automatic playback when songs are added with host controls      | Full-screen synced lyrics, with word-by-word highlighting for Enhanced LRC | Performance ratings and feedback after each song. (These are just random. Shhh!) | Smooth transitions with next song preview and countdown timer |

### Admin Interface

Mobile-optimized host controls for managing the karaoke session.

#### Playback Controls

- **Play/Pause**: Control song playback
- **Skip**: Move to the next song in queue
- **Seek**: Jump to any position in the current song
- **Volume Control**: Adjust system volume and mute/unmute
- **Lyrics Timing**: Fine-tune lyrics synchronization with ±10 second adjustment

#### Mode

- **Karaoke**: After each song, shows a score with applause, then the next-up countdown. Phones only list songs with lyrics, and the artists and albums that have some
- **Jukebox**: Goes straight to the next song in the queue. Phones list everything
- **Games**: Music quizzes instead of songs (see below). The queue waits, paused, until you switch back

The choice is saved in `/app/data/settings.json` (or `SETTINGS_FILE`). With Docker, mount a volume at `/app/data` to keep it when the container is replaced, as the included `docker-compose.yml` does.

#### Jukebox playlist

In Jukebox mode, the Playback tab has a **Playlist** box. Pick one of your Jellyfin playlists and it plays whenever nobody has queued a song, so the music never stops. Songs added from phones still play first, and the playlist carries on after them.

- **Shuffle** plays the songs in a random order, shuffled again each time round
- **Play forever** starts the playlist again when it reaches the end; turn it off to play it once
- **Start again** goes back to the first song; changing the playlist or shuffle does too
- **No playlist** turns it off

The playlist only plays in Jukebox mode, and the choice is saved with the other settings. It replaces `AUTOPLAY_PLAYLIST` while one is chosen.

#### Games

On the **Games** tab, pick a game and how many rounds (5 to 20), then press **Start the game**. This switches everything to Games mode: the TV shows a large QR code, and anyone who opens the phone page joins in under the name they use for the queue.

- **Name that intro**: the TV plays the first ten seconds of a song. Players pick it from eight songs on their phones; a right answer scores 1,000 points straight away, falling to 500 by the end of the 20 seconds
- **Name that lyric**: the TV shows a line from a song (never one with the title in it), and the song plays from that line once the answer is shown. A right answer scores the same way: the faster, the more points

Each round offers eight songs by eight different artists, so the artist never gives the answer away. Each round then shows the answer, the album cover and the scores so far; the last shows the winners. A round ends early once everyone has answered. Intros come from songs at least 30 seconds long, lyrics from songs that have them.

Under **Music in the games**, press **Choose the music** for a list of every artist, with their albums and songs inside. Untick anything to keep it out of the games, both as an answer and among the choices; tick it again to put it back. Filter the list by name, or switch to **Left out** to see only what is unticked. The choice is saved with the other settings.

#### TV Background

Choose what the TV shows behind the lyrics: Snowy village, Fairy lights, Cosy fireside, Northern lights, Snowflakes and baubles, Christmas train, Candlelit window, Waving snowmen, Christmas market, Gingerbread land, or the Classic one. Turn on **Shuffle** to tick several; the TV then changes with each song, or every 5 minutes. Karaoke videos still fill the whole screen. The choice is saved with the mode.

To add a scene, create it in `src/components/tv/scenes` and list it in `index.ts` there. Keep the bright parts near the edges, away from the lyrics.

#### Queue Management

- **View Queue**: See all pending songs with position, title, artist, and duration
- **Queue Status**: Real-time count of songs in queue
- **Song Details**: View who added each song to the queue

#### Emergency Controls

- **Emergency Stop**: Immediately stop all playback
- **Restart Song**: Jump back to the beginning of the current song
- **Mute Audio**: Quickly silence the system
- **System Status**: Monitor connection status, active users, and queue length
- **Cache Management**: View cache status and clear cached data

#### Features

- **Real-time Updates**: All controls sync instantly with the TV display
- **User Management**: Admin identification with persistent login
- **Connection Monitoring**: Visual indicators for system connectivity
- **Mobile Optimized**: Touch-friendly interface designed for phones and tablets

---

## Features

- **Mobile Interface**: Search and queue songs from your phone
- **TV Display**: Full-screen lyrics display and playback control
- **Sing-Along Lyrics**: Line-synced LRC plus word-by-word highlighting for Enhanced LRC (`.lrc`/`.elrc` with `<mm:ss.xx>` word tags)
- **Karaoke and Jukebox modes**: Scores and applause between songs, or non-stop music
- **Dark Mode**: The phone page follows your phone's light/dark setting, or your own choice
- **Admin Interface**: Comprehensive host controls for session management
- **Jellyfin Integration**: Leverages your existing Jellyfin media library
- **Karaoke Videos (MP4)**: Plays video files with burned-in lyrics (e.g. MP3+CDG converted with ffmpeg) full-screen on the TV, alongside regular audio tracks
- **Real-time Sync**: WebSocket-based real-time updates between devices
- **Progressive Web App**: Install on mobile/desktop for native app experience
- **Offline Support**: Core functionality works without internet connection
- **Smart Caching**: Intelligent cache management with update detection
- **Cache Clearing**: Built-in tools to resolve update and caching issues

## Getting Started

### Docker Compose (Recommended)

The easiest way to run this fork is to build it with Docker:

```bash
git clone https://github.com/localzuk/karaoke-for-jellyfin.git
cd karaoke-for-jellyfin
cat > .env <<'EOF'
JELLYFIN_SERVER_URL=http://your-jellyfin-address:8096
JELLYFIN_API_KEY=your-api-key
JELLYFIN_USERNAME=your-username
EOF
docker compose up -d --build
```

Use an address for Jellyfin that your phones can reach too, as they load artist and album pictures from it. The app is then at `http://<this-computer>:3967`.

The included `docker-compose.yml`:

```yaml
version: "3.8"
services:
  karaoke-app:
    build: .
    ports:
      - 3967:3000
    environment:
      # Jellyfin Configuration
      - JELLYFIN_SERVER_URL=${JELLYFIN_SERVER_URL:-http://localhost:8096}
      - JELLYFIN_API_KEY=${JELLYFIN_API_KEY}
      - JELLYFIN_USERNAME=${JELLYFIN_USERNAME}

      # OPTIONAL Playlist Filtering
      - PLAYLIST_FILTER_REGEX=${PLAYLIST_FILTER_REGEX}

      # OPTIONAL Karaoke video library (name or id). Unset = MusicVideo items only
      - KARAOKE_VIDEO_LIBRARY=${KARAOKE_VIDEO_LIBRARY}
      # OPTIONAL Auto-queue a playlist whenever the queue is empty
      - AUTOPLAY_PLAYLIST=${AUTOPLAY_PLAYLIST}
      - AUTOPLAY_PLAYLIST_SHUFFLE=${AUTOPLAY_PLAYLIST_SHUFFLE:-false}

      # OPTIONAL TV Display Timing Configuration (in milliseconds)
      - RATING_ANIMATION_DURATION=${RATING_ANIMATION_DURATION:-15000}
      - NEXT_SONG_DURATION=${NEXT_SONG_DURATION:-15000}
      - CONTROLS_AUTO_HIDE_DELAY=${CONTROLS_AUTO_HIDE_DELAY:-10000}
      - AUTOPLAY_DELAY=${AUTOPLAY_DELAY:-500}
      - QUEUE_AUTOPLAY_DELAY=${QUEUE_AUTOPLAY_DELAY:-1000}
      - TIME_UPDATE_INTERVAL=${TIME_UPDATE_INTERVAL:-2000}

      # System Configuration
      - NODE_ENV=production
      - PORT=3000
      - HOSTNAME=0.0.0.0
    volumes:
      # Keeps the Karaoke/Jukebox choice when the container is replaced
      - settings:/app/data
    restart: always
volumes:
  settings:
```

#### Environment Variables

| Variable                | Description                                                                                                                                                                                     | Default                             | Required |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | -------- |
| `JELLYFIN_SERVER_URL`   | URL of your Jellyfin server                                                                                                                                                                     | -                                   | Yes      |
| `JELLYFIN_API_KEY`      | Jellyfin API key                                                                                                                                                                                | -                                   | Yes      |
| `JELLYFIN_USERNAME`     | Jellyfin user whose library is searched                                                                                                                                                         | -                                   | Yes      |
| `SETTINGS_FILE`         | File the admin page's mode and background choices are saved in                                                                                                                                  | `/app/data/settings.json` in Docker | No       |
| `PLAYLIST_FILTER_REGEX` | Only show playlists whose names match this regex                                                                                                                                                | -                                   | No       |
| `KARAOKE_VIDEO_LIBRARY` | Name or id of a Jellyfin library holding karaoke videos (MP4 etc.). When set, every video in that library is searchable and plays full-screen. When unset, only `MusicVideo` items are included | -                                   | No       |

See [DOCKER.md](DOCKER.md) for the TV display timing variables.

### Karaoke Videos (MP4 with burned-in lyrics)

Besides audio tracks with synced lyrics, the app can queue **videos whose lyrics are already part of the picture** - for example MP3+CDG karaoke files converted to MP4 with ffmpeg. Video entries show a small **Video** badge on phones, and on the TV the video plays full-screen with no text-lyrics overlay. Queueing, skipping, play/pause, volume, ratings and the next-up flow work exactly like audio songs.

1. Convert your MP3+CDG pairs, e.g. `ffmpeg -i song.cdg -i song.mp3 -c:v libx264 -pix_fmt yuv420p -c:a aac song.mp4`
2. Put the MP4s in a Jellyfin library (a **Music Videos** or **Home Videos** library works well) and let Jellyfin scan it. Files named `Artist - Title.mp4` get their artist/title parsed when Jellyfin has no artist metadata.
3. Either tag the items as Music Videos in Jellyfin, or set `KARAOKE_VIDEO_LIBRARY` to that library's name (or id) so all its videos are included.
4. Search for the song on your phone and add it to the queue as usual.

The TV loads videos through the app's stream proxy (`/api/stream/<id>?type=video`), which requests Jellyfin's direct stream (`/Videos/<id>/stream?static=true`) server-side - your API key never reaches the browser. Use a browser-friendly container/codec (MP4 with H.264 + AAC) since the video is played natively without transcoding.

#### Auto-queue a playlist (hands-free mode)

Running the TV page on a tablet for a kid, or want music to start on its own
instead of building a queue by hand? Point the server at a Jellyfin playlist:

| Variable                    | Description                                                                                                                                                               | Default |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `AUTOPLAY_PLAYLIST`         | Name (case-insensitive) or Jellyfin id of a playlist. Whenever the queue is empty — when the TV page connects and after the last song finishes — its songs are queued up. | _unset_ |
| `AUTOPLAY_PLAYLIST_SHUFFLE` | Set to `true` to shuffle the playlist each time it is queued.                                                                                                             | `false` |

Notes:

- Leaving `AUTOPLAY_PLAYLIST` unset keeps the current behaviour (empty queue waits for phones).
- In Karaoke mode only songs with lyrics are queued, the same rule the phone UI applies. In Jukebox mode the whole playlist is.
- Songs added from a phone are interleaved ahead of the playlist by the fair-rotation queue, so a kid can still pick a favourite without waiting for the whole playlist.
- The playlist lookup ignores `PLAYLIST_FILTER_REGEX`, so the auto-queued playlist does not have to be visible in the phone UI.
- Queued songs show the playlist name as "added by", and the TV waiting screen shows which playlist is in use.

### Local Development

### Prerequisites

- Node.js 18+
- A running Jellyfin server
- Audio files (and optionally karaoke MP4 videos) in your Jellyfin library

### Installation

1. Clone the repository
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy the environment configuration:

   ```bash
   cp .env.local.example .env.local
   ```

4. Update `.env.local` with your Jellyfin server details

5. Run the development server:

   ```bash
   npm run dev
   ```

6. Open the interfaces:
   - **Mobile**: [http://localhost:3000](http://localhost:3000)
   - **TV Display**: [http://localhost:3000/tv](http://localhost:3000/tv)
   - **Admin**: [http://localhost:3000/admin](http://localhost:3000/admin)

## Usage

### Setting Up a Karaoke Session

1. **Start the TV Display**: Open `<hostname>/tv` on your main display
2. **Admin Setup**: Open `<hostname>/admin` on your phone/tablet for host controls
3. **Share with Guests**: Have guests scan the QR code or visit `<hostname>/` to add songs

### Host Controls

The admin interface provides three main control panels:

- **Playback**: Control current song playback, volume, and lyrics timing
- **Queue**: Monitor upcoming songs and queue status
- **Emergency**: Quick access to emergency controls, system status, and cache management

### Lyrics Formats

Lyrics are fetched from Jellyfin first (`/Audio/{id}/Lyrics`), then from local files in `LYRICS_PATH`, `JELLYFIN_MEDIA_PATH`, or the bundled `lyrics/` folder (matched by song ID; `.lrc`, `.srt`, `.vtt`, `.txt`).

- **LRC** (`[mm:ss.xx]Line`): the current line is highlighted as a whole.
- **Enhanced LRC** (`[mm:ss.xx]<mm:ss.xx>Word <mm:ss.xx>by <mm:ss.xx>word`): each word lights up as it is sung, with a smooth fill on the current word. Works with the admin **lyrics offset** control. Jellyfin 10.11+ parses `.lrc`/`.elrc` word tags into per-word cues, which the TV display uses directly; raw `.lrc` files with inline `<mm:ss.xx>` tags are parsed by the app itself. Lines without word tags render exactly as plain LRC, so mixed files work. See `lyrics/sample-enhanced.lrc` for an example.

### Tips for Hosts

- Use the **lyrics offset** control if lyrics appear too early or late
- The **emergency stop** button immediately halts playback for technical issues
- Monitor the **system status** panel to track active users and connection health
- **Volume controls** affect the entire system, not just individual songs

### Troubleshooting Updates and Caching

If the app isn't showing the latest updates or behaving unexpectedly:

1. **Check for Updates**: The app will automatically notify you when updates are available
2. **Quick Cache Clear**: Use the cache status panel in the admin interface for a quick clear
3. **Full Cache Clear**: Visit `<hostname>/clear-cache` for comprehensive cache management
4. **Manual Refresh**: Force refresh your browser (Ctrl+F5 or Cmd+Shift+R)

The cache clearing page (`/clear-cache`) provides:

- Complete cache information and statistics
- Clearing of service worker caches
- Clearing of browser storage (localStorage, sessionStorage)
- Clearing of IndexedDB databases
- Automatic redirect to fresh app instance

## Project Structure

```
src/
├── app/
│   ├── api/          # API routes
│   ├── admin/        # Admin interface
│   ├── clear-cache/  # Cache clearing page
│   ├── tv/           # TV display interface
│   └── page.tsx      # Mobile interface
├── components/
│   ├── mobile/       # Mobile-specific components
│   ├── tv/           # TV-specific components
│   ├── CacheStatus.tsx    # Cache management component
│   └── PWAInstaller.tsx   # PWA installation and updates
├── hooks/
│   └── useServiceWorker.ts # Service worker management hook
├── lib/              # Utility libraries
├── services/         # Business logic services
└── types/            # TypeScript type definitions
```

## Development Status

This project is currently in development. See the implementation tasks in `.kiro/specs/self-hosted-karaoke/tasks.md` for current progress.

## License

MIT — see [LICENSE](LICENSE). The original project is by [John Corser](https://github.com/johnpc/karaoke-for-jellyfin).
