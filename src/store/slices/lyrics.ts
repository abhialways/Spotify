import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

// Services
import { lyricsService } from '../../services/lyrics';

// Interfaces
import type { RootState } from '../store';

interface LyricsLine {
  startTimeMs: string;
  words: string;
  syllables: any[];
  endTimeMs: string;
}

interface LyricsState {
  lines: LyricsLine[];
  provider: string;
  providerDisplayName: string;
  syncType: string;
  language: string;
  isLoading: boolean;
  error: string | null;
  currentTrackId: string | null;
}

const initialState: LyricsState = {
  lines: [],
  provider: '',
  providerDisplayName: '',
  syncType: 'UNSYNCED',
  language: 'en',
  isLoading: false,
  error: null,
  currentTrackId: null,
};

export const fetchLyrics = createAsyncThunk(
  'lyrics/fetchLyrics',
  async (
    { trackId, accessToken, artistName, trackName }: 
    { trackId: string; accessToken: string; artistName: string; trackName: string }, 
    { rejectWithValue }
  ) => {
    try {
      // First try to fetch from Spotify's unofficial endpoint
      let lyricsData = await lyricsService.fetchLyrics(trackId, accessToken);
      
      // If that fails, try LRCLIB as fallback
      if (!lyricsData) {
        lyricsData = await lyricsService.fetchLyricsFromLRCLIB(artistName, trackName);
      }
      
      if (!lyricsData) {
        return rejectWithValue('No lyrics found for this track');
      }
      
      return {
        ...lyricsData.lyrics,
        currentTrackId: trackId
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch lyrics');
    }
  }
);

const lyricsSlice = createSlice({
  name: 'lyrics',
  initialState,
  reducers: {
    clearLyrics: (state) => {
      state.lines = [];
      state.provider = '';
      state.providerDisplayName = '';
      state.syncType = 'UNSYNCED';
      state.currentTrackId = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchLyrics.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchLyrics.fulfilled, (state, action) => {
      state.isLoading = false;
      state.lines = action.payload.lines;
      state.provider = action.payload.provider;
      state.providerDisplayName = action.payload.providerDisplayName;
      state.syncType = action.payload.syncType;
      state.language = action.payload.language;
      state.currentTrackId = action.payload.currentTrackId;
    });
    builder.addCase(fetchLyrics.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });
  },
});

export const lyricsActions = {
  ...lyricsSlice.actions,
  fetchLyrics,
};

export default lyricsSlice.reducer;