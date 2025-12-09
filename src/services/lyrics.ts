import axios from 'axios';

// Interfaces
interface LyricsLine {
  startTimeMs: string;
  words: string;
  syllables: any[];
  endTimeMs: string;
}

interface LyricsResponse {
  lyrics: {
    syncType: string;
    lines: LyricsLine[];
    provider: string;
    providerLyricsId: string;
    providerDisplayName: string;
    syncLyricsUri: string;
    isDenseTypeface: boolean;
    alternatives: any[];
    language: string;
    isRtlLanguage: boolean;
    fullscreenAction: string;
  };
}

/**
 * @description Fetch lyrics for a track using an unofficial Spotify lyrics endpoint
 * Note: This uses an unofficial endpoint and may not always work
 */
const fetchLyrics = async (trackId: string, accessToken: string): Promise<LyricsResponse | null> => {
  try {
    // This is an unofficial endpoint that may not always work
    const response = await axios.get<LyricsResponse>(
      `https://spclient.wg.spotify.com/color-lyrics/v2/track/${trackId}`,
      {
        params: {
          format: 'json',
          market: 'from_token',
        },
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'App-Platform': 'WebPlayer',
        },
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Failed to fetch lyrics:', error);
    return null;
  }
};

/**
 * @description Fetch lyrics from LRCLIB as a fallback option
 */
const fetchLyricsFromLRCLIB = async (artist: string, title: string): Promise<LyricsResponse | null> => {
  try {
    const response = await axios.get(
      `https://lrclib.net/api/get`,
      {
        params: {
          artist_name: artist,
          track_name: title,
        },
        headers: {
          'User-Agent': 'Spotify-Clone-Client/1.0'
        }
      }
    );
    
    // Convert LRCLIB format to our expected format
    const lyricsData = response.data;
    
    // Parse synced lyrics if available
    const lines: LyricsLine[] = [];
    if (lyricsData.syncedLyrics) {
      const lyricLines = lyricsData.syncedLyrics.split('\n');
      lyricLines.forEach((line: string) => {
        // Parse LRC format: [mm:ss.xx] lyrics text
        const timeMatch = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
        if (timeMatch) {
          const minutes = parseInt(timeMatch[1]);
          const seconds = parseFloat(timeMatch[2]);
          const startTimeMs = Math.floor((minutes * 60 + seconds) * 1000).toString();
          const words = timeMatch[3].trim();
          
          lines.push({
            startTimeMs,
            words,
            syllables: [],
            endTimeMs: (parseInt(startTimeMs) + 5000).toString(), // Estimate end time
          });
        }
      });
    } else if (lyricsData.plainLyrics) {
      // Handle plain lyrics
      const plainLines = lyricsData.plainLyrics.split('\n');
      plainLines.forEach((line: string, index: number) => {
        lines.push({
          startTimeMs: (index * 5000).toString(), // Estimate timing
          words: line.trim(),
          syllables: [],
          endTimeMs: ((index + 1) * 5000).toString(),
        });
      });
    }
    
    return {
      lyrics: {
        syncType: lyricsData.syncedLyrics ? 'LINE_SYNCED' : 'UNSYNCED',
        lines,
        provider: 'LRCLIB',
        providerLyricsId: lyricsData.id,
        providerDisplayName: 'LRCLIB',
        syncLyricsUri: '',
        isDenseTypeface: false,
        alternatives: [],
        language: 'en',
        isRtlLanguage: false,
        fullscreenAction: 'CREATE_LYRICS_VIEW'
      }
    };
  } catch (error) {
    console.error('Failed to fetch lyrics from LRCLIB:', error);
    return null;
  }
};

export const lyricsService = {
  fetchLyrics,
  fetchLyricsFromLRCLIB,
};