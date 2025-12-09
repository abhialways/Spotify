import axios from '../axios';

import type { User } from '../interfaces/user';
import type { Pagination, PaginationQueryParams } from '../interfaces/api';
import type { Playlist } from '../interfaces/playlists';

/**
 * @description Get public profile information about a Spotify user.
 */
const getUserProfile = async (userId: string) => {
  return await axios.get<User>(`/users/${userId}`);
};

/**
 * @description Get a list of the playlists owned or followed by a Spotify user.
 */
const getUserPlaylists = async (userId: string, params?: PaginationQueryParams) => {
  return await axios.get<Pagination<Playlist>>(`/users/${userId}/playlists`, { params });
};

/**
 * @description Check to see if the current user is following one or more other Spotify users.
 */
const checkFollowingUsers = async (ids: string[]) => {
  return await axios.get<boolean[]>('/me/following/contains', {
    params: { type: 'user', ids: ids.join(',') },
  });
};

/**
 * @description Add the current user as a follower of one or more other Spotify users.
 */
const followUsers = async (ids: string[]) => {
  return await axios.put('/me/following', { type: 'user', ids });
};

/**
 * @description Remove the current user as a follower of one or more other Spotify users.
 */
const unfollowUsers = async (ids: string[]) => {
  return await axios.delete('/me/following', { params: { type: 'user', ids: ids.join(',') } });
};

/**
 * @description Get the current user's followed users.
 */
const getFollowedUsers = async (params?: PaginationQueryParams) => {
  return await axios.get<{ users: Pagination<User> }>(`/me/following`, {
    params: { ...params, type: 'user' },
  });
};

export const socialService = {
  getUserProfile,
  getUserPlaylists,
  checkFollowingUsers,
  followUsers,
  unfollowUsers,
  getFollowedUsers,
};