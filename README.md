# Spotify Cleaner

A Next.js 14 web application that lets you clean up your Spotify Liked Songs using a Tinder-style swipe interface. Swipe left to remove songs from your liked collection, swipe right to keep them (optionally adding to a "Keep" playlist).

## Features

- **Tinder-style Swipe Interface**: Intuitive left/right swipe gestures to manage your liked songs
- **Batch Processing**: Efficiently handle large numbers of tracks with configurable batch sizes
- **Undo Functionality**: Undo your last swipe action if you make a mistake
- **Settings & Preferences**: Customize batch sizes, playlist creation, and confirmation dialogs
- **Real-time Updates**: Optimistic UI updates with proper error handling and retries
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js with Spotify OAuth
- **Animations**: Framer Motion
- **Testing**: Vitest + Testing Library
- **Deployment**: Vercel-ready

## Setup

### Prerequisites

1. Create a Spotify App in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Note down your `Client ID` and `Client Secret`
3. Add `http://localhost:3000/api/auth/callback/spotify` to your app's redirect URIs

### Environment Variables

Create a `.env.local` file in the root directory:

```env
SPOTIFY_CLIENT_ID=your_spotify_client_id_here
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here
KEEP_PLAYLIST_NAME=Keep from Swipe
```

**Required Spotify Scopes:**
- `user-library-read`
- `user-library-modify`
- `playlist-modify-private`

### Installation & Running

1. Install dependencies:
```bash
npm install
# or
pnpm install
```

2. Run the development server:
```bash
npm run dev
# or
pnpm dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Authentication**: Click "Connect with Spotify" to authenticate with your Spotify account
2. **Main Interface**: 
   - Swipe cards left to mark songs for removal from Liked Songs
   - Swipe cards right to keep songs (optionally add to a "Keep" playlist)
   - Use the "Undo" button to reverse your last action
3. **Apply Changes**: Click "Apply Changes" to execute the removals and playlist additions
4. **Settings**: Access settings to configure batch sizes, playlist options, and confirmations

## API Routes

- `GET /api/spotify/liked` - Fetch paginated liked tracks
- `POST /api/spotify/remove` - Remove tracks from liked songs (batched)
- `POST /api/spotify/ensure-keep-playlist` - Create/find the "Keep" playlist
- `POST /api/spotify/add-to-playlist` - Add tracks to playlist (batched)
- `GET /api/spotify/me` - Get user profile information

## Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add the same environment variables in Vercel's dashboard
4. Update `NEXTAUTH_URL` to your production domain
5. Update your Spotify app's redirect URIs to include your Vercel domain

## Rate Limits & Batching

The application handles Spotify API rate limits automatically with:
- Exponential backoff retry logic
- Automatic token refresh
- Batched operations for efficiency (50 tracks for removal, 100 for playlist additions)
- User-friendly error messages and progress indicators

## Development

Run tests:
```bash
npm run test
# or
pnpm test
```

Run linter:
```bash
npm run lint
# or
pnpm lint
```

## Project Structure

```
/app
  /api/auth/[...nextauth] - NextAuth.js configuration
  /api/spotify/ - Spotify API proxy routes
  /swipe - Main application page
  layout.tsx - Root layout
  page.tsx - Landing page
/components - React components
/lib - Utility functions and types
/tests - Test files
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

MIT

