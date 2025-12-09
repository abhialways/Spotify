import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

// Services
import { userService } from '../../services/users';
import { albumsService } from '../../services/albums';
import { artistService } from '../../services/artist';
import { playerService } from '../../services/player';
import { playlistService } from '../../services/playlists';
import { recommendationsService } from '../../services/recommendations';

// Interfaces
import type { RootState } from '../store';
import type { Track } from '../../interfaces/track';
import type { Album } from '../../interfaces/albums';
import type { Artist } from '../../interfaces/artist';
import type { Playlist } from '../../interfaces/playlists';
import { categoriesService } from '../../services/categories';

// Utils
import { groupBy, uniq, uniqBy } from 'lodash';

// Constants
import { MADE_FOR_YOU_URI, RANKING_URI, TRENDING_URI } from '../../constants/spotify';

const initialState: {
  topTracks: Track[];
  newReleases: Album[];
  madeForYou: Playlist[];
  featurePlaylists: Playlist[];
  rankings: Playlist[];
  trending: Playlist[];
  recentlyPlayed: (Track | Artist | Album)[];
  recommendations: Track[];
  section: 'ALL' | 'MUSIC' | 'PODCAST';
} = {
  trending: [],
  rankings: [],
  topTracks: [],
  section: 'ALL',
  madeForYou: [],
  newReleases: [],
  recentlyPlayed: [],
  recommendations: [],
  featurePlaylists: [],
};

export const fetchMadeForYou = createAsyncThunk('home/fetchMadeForYou', async () => {
  const response = await categoriesService.fetchCategoryPlaylists(MADE_FOR_YOU_URI, { limit: 50 });
  return response.data.playlists.items;
});

export const fetchRanking = createAsyncThunk('home/fetchRanking', async () => {
  const response = await categoriesService.fetchCategoryPlaylists(RANKING_URI, { limit: 10 });
  return response.data.playlists.items;
});

export const fetchTrending = createAsyncThunk('home/fetchTrending', async () => {
  const response = await categoriesService.fetchCategoryPlaylists(TRENDING_URI, { limit: 10 });
  return response.data.playlists.items;
});

export const fetchNewReleases = createAsyncThunk('home/fetchNewReleases', async () => {
  const response = await albumsService.fetchNewRelases({ limit: 10 });
  return response.data.albums.items;
});

export const fetchTopTracks = createAsyncThunk('home/fetchTopTracks', async () => {
  const response = await userService.fetchTopTracks({ limit: 8, timeRange: 'short_term' });
  return response.data.items;
});

export const fetchRecentlyPlayed = createAsyncThunk('home/fetchRecentlyPlayed', async () => {
  try {
    const response = await playerService.getRecentlyPlayed({ limit: 50 });

    const items = response.items;

    const groupedItems = groupBy(
      items.filter((item) => ['artist', 'playlist', 'album'].includes(item.context?.type)),
      (item) => item.context.type
    );

    const artistsTracks = groupedItems['artist'] || [];
    const albumsTracks = groupedItems['album'] || [];

    const artistsIds = uniq(artistsTracks.map((item) => item.context.uri.split(':')[2]));
    const albumsIds = uniq(albumsTracks.map((item) => item.context.uri.split(':')[2]));

    const promises = [
      artistsIds.length
        ? artistService.fetchArtists(artistsIds)
        : Promise.resolve({ data: { artists: [] } }),
      albumsIds.length
        ? albumsService.fetchAlbums(albumsIds)
        : Promise.resolve({ data: { albums: [] } }),
    ];

    const [artistsResponse, albumsResponse] = await Promise.all(promises);

    // @ts-ignore
    const artists: Artist[] = artistsResponse.data.artists;

    // @ts-ignore
    const albums: Album[] = albumsResponse.data.albums;

    const tracks = items.map((item) => {
      if (item.context?.type === 'artist') {
        return artists.find((artist) => artist.id === item.context.uri.split(':')[2])!;
      }

      if (item.context?.type === 'album') {
        return albums.find((album) => album.id === item.context.uri.split(':')[2])!;
      }

      return item.track;
    });

    return uniqBy(tracks, 'id');
  } catch (error) {
    console.log(error);
    return [];
  }
});

export const fetchRecommendations = createAsyncThunk(
  'home/fetchRecommendations',
  async (_, { getState }) => {
    const state = getState() as RootState;
    
    // Get user's top artists as seeds for recommendations
    const topArtistsResponse = await userService.fetchTopArtists({ limit: 5, timeRange: 'medium_term' });
    const topArtists = topArtistsResponse.data.items;
    
    // Get user's top tracks as seeds for recommendations
    const topTracksResponse = await userService.fetchTopTracks({ limit: 5, timeRange: 'medium_term' });
    const topTracks = topTracksResponse.data.items;
    
    // Get user's recently played tracks
    const recentlyPlayedResponse = await playerService.getRecentlyPlayed({ limit: 10 });
    const recentlyPlayedTracks = recentlyPlayedResponse.items.map(item => item.track);
    
    // Combine all tracks to get unique seeds
    const allTracks = [...topTracks, ...recentlyPlayedTracks];
    const uniqueTrackIds = Array.from(new Set(allTracks.map(track => track.id))).slice(0, 5);
    
    // Get artist IDs from top artists
    const artistIds = topArtists.map(artist => artist.id).slice(0, 3);
    
    // If we have seeds, fetch recommendations
    if (uniqueTrackIds.length > 0 || artistIds.length > 0) {
      const response = await recommendationsService.getRecommendations({
        seed_tracks: uniqueTrackIds.length > 0 ? uniqueTrackIds : undefined,
        seed_artists: artistIds.length > 0 ? artistIds : undefined,
        limit: 20
      });
      return response.data.tracks;
    }
    
    // Fallback: get recommendations based on popular genres
    const response = await recommendationsService.getRecommendations({
      seed_genres: ['pop', 'rock', 'hip-hop'],
      limit: 20
    });
    return response.data.tracks;
  }
);

export const fecthFeaturedPlaylists = createAsyncThunk(
  'home/fecthFeaturedPlaylists',
  async (_, { getState }) => {
    const state = getState() as RootState;
    const response = await playlistService.getFeaturedPlaylists({
      limit: 10,
      locale: state.language.language === 'es' ? 'es_AR' : undefined,
    });
    return response.data.playlists.items;
  }
);

const homeSlice = createSlice({
  name: 'home',
  initialState,
  reducers: {
    setSection(state, action: PayloadAction<'ALL' | 'MUSIC' | 'PODCAST'>) {
      state.section = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchNewReleases.fulfilled, (state, action) => {
      state.newReleases = action.payload as any as any[];
    });
    builder.addCase(fetchTopTracks.fulfilled, (state, action) => {
      state.topTracks = action.payload;
    });
    builder.addCase(fecthFeaturedPlaylists.fulfilled, (state, action) => {
      state.featurePlaylists = action.payload;
    });
    builder.addCase(fetchMadeForYou.fulfilled, (state, action) => {
      state.madeForYou = action.payload;
    });
    builder.addCase(fetchRecentlyPlayed.fulfilled, (state, action) => {
      state.recentlyPlayed = action.payload;
    });
    builder.addCase(fetchRanking.fulfilled, (state, action) => {
      state.rankings = action.payload;
    });
    builder.addCase(fetchTrending.fulfilled, (state, action) => {
      state.trending = action.payload;
    });
    builder.addCase(fetchRecommendations.fulfilled, (state, action) => {
      state.recommendations = action.payload;
    });
  },
});

export const homeActions = {
  ...homeSlice.actions,
  fetchRanking,
  fetchTrending,
  fetchTopTracks,
  fetchMadeForYou,
  fetchNewReleases,
  fetchRecentlyPlayed,
  fetchRecommendations,
  fecthFeaturedPlaylists,
};

export default homeSlice.reducer;
