import axios from '../axios';

import type { Track } from '../interfaces/track';
import type { Artist } from '../interfaces/artist';
import type { Pagination } from '../interfaces/api';

interface RecommendationsParams {
  /** A comma separated list of Spotify IDs for seed artists. Up to 5 seed values may be provided in any combination of seed_artists, seed_tracks and seed_genres. */
  seed_artists?: string[];
  /** A comma separated list of Spotify IDs for seed genres. Up to 5 seed values may be provided in any combination of seed_artists, seed_tracks and seed_genres. */
  seed_genres?: string[];
  /** A comma separated list of Spotify IDs for seed tracks. Up to 5 seed values may be provided in any combination of seed_artists, seed_tracks and seed_genres. */
  seed_tracks?: string[];
  /** The target size of the list of recommended tracks. For seeds with unusually small pools or when highly restrictive filtering is applied, it may be impossible to generate the requested number of recommended tracks. Debugging information for such cases is available in the response. Default: 20. Minimum: 1. Maximum: 100. */
  limit?: number;
  /** The maximum number of tracks to return. Default: 20. Minimum: 1. Maximum: 100. */
  max_tracks?: number;
  /** The minimum number of tracks to return. Default: 20. Minimum: 1. Maximum: 100. */
  min_tracks?: number;
  /** The target number of tracks to return. Default: 20. Minimum: 1. Maximum: 100. */
  target_tracks?: number;
}

interface RecommendationResponse {
  tracks: Track[];
  seeds: {
    afterFilteringSize: number;
    afterRelinkingSize: number;
    href: string;
    id: string;
    initialPoolSize: number;
    type: string;
  }[];
}

/**
 * @description Get recommendations based on seed artists, tracks, or genres.
 */
const getRecommendations = async (params: RecommendationsParams) => {
  const queryParams: any = { ...params };
  
  if (params.seed_artists) {
    queryParams.seed_artists = params.seed_artists.join(',');
  }
  
  if (params.seed_genres) {
    queryParams.seed_genres = params.seed_genres.join(',');
  }
  
  if (params.seed_tracks) {
    queryParams.seed_tracks = params.seed_tracks.join(',');
  }
  
  return await axios.get<RecommendationResponse>(`/recommendations`, { params: queryParams });
};

export const recommendationsService = {
  getRecommendations,
};