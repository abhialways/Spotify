// Utils
import { FC, useEffect, useRef } from 'react';

// Components
import { Spin, Alert } from 'antd';
import { useAppDispatch, useAppSelector } from '../../../../../store/store';
import { lyricsActions } from '../../../../../store/slices/lyrics';

// The Spotify types are globally available from the Spotify Web Playback SDK

interface LyricsProps {
  currentTrack: Spotify.Track;
}

export const Lyrics: FC<LyricsProps> = ({ currentTrack }) => {
  const dispatch = useAppDispatch();
  const lyricsContainerRef = useRef<HTMLDivElement>(null);
  
  const { lines, isLoading, error, currentTrackId, syncType } = useAppSelector((state) => state.lyrics);
  const accessToken = useAppSelector((state) => state.auth.token);
  
  // Fetch lyrics when the track changes
  useEffect(() => {
    if (!currentTrack || !accessToken) return;
    
    // Only fetch if we don't already have lyrics for this track
    if (currentTrack.id !== currentTrackId) {
      dispatch(
        lyricsActions.fetchLyrics({
          trackId: currentTrack.id!,
          accessToken,
          artistName: currentTrack.artists[0].name,
          trackName: currentTrack.name
        })
      );
    }
  }, [currentTrack, accessToken, currentTrackId, dispatch]);
  
  // Scroll to current lyric line if synced lyrics are available
  useEffect(() => {
    if (syncType === 'LINE_SYNCED' && lyricsContainerRef.current) {
      // In a real implementation, we would scroll to the current line based on playback position
      // This would require access to the current playback position
    }
  }, [lines, syncType]);
  
  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100%', 
        flexDirection: 'column' 
      }}>
        <Spin size="large" />
        <p style={{ marginTop: 16 }}>Loading lyrics...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div style={{ padding: 20 }}>
        <Alert 
          message="Lyrics unavailable" 
          description={error} 
          type="warning" 
          showIcon 
        />
      </div>
    );
  }
  
  if (lines.length === 0) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100%' 
      }}>
        <p>No lyrics available for this track</p>
      </div>
    );
  }
  
  return (
    <div 
      ref={lyricsContainerRef}
      style={{ 
        height: '100%', 
        overflowY: 'auto', 
        padding: '20px 10px',
        textAlign: 'center'
      }}
    >
      {lines.map((line, index) => (
        <p 
          key={index}
          style={{
            margin: '8px 0',
            fontSize: line.words ? '1.1em' : '0.8em',
            opacity: line.words ? 1 : 0.7,
            transition: 'all 0.3s ease'
          }}
        >
          {line.words || '♪'}
        </p>
      ))}
      
      <div style={{ 
        marginTop: 20, 
        paddingTop: 10, 
        borderTop: '1px solid #eee',
        fontSize: '0.8em',
        color: '#666'
      }}>
        Lyrics provided by {useAppSelector((state) => state.lyrics.providerDisplayName || 'LRCLIB')}
      </div>
    </div>
  );
};