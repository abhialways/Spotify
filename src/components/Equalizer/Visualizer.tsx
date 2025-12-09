// Utils
import { FC, useEffect, useRef, useState } from 'react';

// Components
import { Slider } from 'antd';

// Icons
import { VolumeIcon, VolumeMuteIcon, VolumeOneIcon, VolumeTwoIcon } from '../Icons';

// Services
import { playerService } from '../../services/player';

interface VisualizerProps {
  isPlaying: boolean;
}

const getIcon = (volume: number) => {
  if (volume === 0) {
    return <VolumeMuteIcon />;
  }

  if (volume < 0.4) {
    return <VolumeOneIcon />;
  }

  if (volume < 0.7) {
    return <VolumeTwoIcon />;
  }

  return <VolumeIcon />;
};

export const Visualizer: FC<VisualizerProps> = ({ isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [volume, setVolume] = useState<number>(1);
  const [showEqualizer, setShowEqualizer] = useState<boolean>(false);
  const animationRef = useRef<number>(0);
  const audioDataRef = useRef<Uint8Array | null>(null);
  
  const muted = volume === 0;

  // Initialize audio context and analyzer for visualization
  useEffect(() => {
    if (!isPlaying || !showEqualizer) return;
    
    // In a real implementation, we would connect to the audio stream
    // For now, we'll simulate audio data
    const simulateAudioData = () => {
      if (!canvasRef.current) return;
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Simulate audio data bars
      const barCount = 32;
      const barWidth = canvas.width / barCount;
      const centerY = canvas.height / 2;
      
      // Generate simulated frequency data
      const frequencyData = new Uint8Array(barCount);
      for (let i = 0; i < barCount; i++) {
        // Create a wave-like pattern that changes over time
        const time = Date.now() / 1000;
        frequencyData[i] = Math.abs(Math.sin(time + i * 0.2) * 128 + Math.random() * 64);
      }
      
      // Draw bars
      for (let i = 0; i < barCount; i++) {
        const amplitude = frequencyData[i] / 255;
        const barHeight = amplitude * canvas.height;
        
        // Create gradient
        const gradient = ctx.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height);
        gradient.addColorStop(0, '#1DB954'); // Spotify green
        gradient.addColorStop(1, '#191414'); // Dark background
        
        ctx.fillStyle = gradient;
        ctx.fillRect(i * barWidth, centerY - barHeight / 2, barWidth - 2, barHeight);
      }
      
      animationRef.current = requestAnimationFrame(simulateAudioData);
    };
    
    animationRef.current = requestAnimationFrame(simulateAudioData);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, showEqualizer]);
  
  const handleVolumeChange = (value: number) => {
    setVolume(value);
    playerService.setVolume(Math.round(value * 100)).then();
  };
  
  const toggleMute = () => {
    if (muted) {
      handleVolumeChange(1);
    } else {
      handleVolumeChange(0);
    }
  };
  
  const toggleEqualizer = () => {
    setShowEqualizer(!showEqualizer);
  };

  return (
    <div className="equalizer-container">
      <div className="volume-controls">
        <button 
          className="volume-icon-button"
          onClick={toggleMute}
        >
          {getIcon(muted ? 0 : volume)}
        </button>
        
        <div className="volume-slider-container">
          <Slider
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={handleVolumeChange}
          />
        </div>
        
        <button 
          className={`equalizer-toggle ${showEqualizer ? 'active' : ''}`}
          onClick={toggleEqualizer}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M14 5.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v9a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5v-9zm-4-2a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v11a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5V3.5zm-4 4a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5V7.5zm-4-3a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5V4.5z"/>
          </svg>
        </button>
      </div>
      
      {showEqualizer && (
        <div className="equalizer-visualizer">
          <canvas 
            ref={canvasRef} 
            width={300} 
            height={100}
            className="equalizer-canvas"
          />
          
          <div className="equalizer-presets">
            <button className="preset-button">Flat</button>
            <button className="preset-button">Pop</button>
            <button className="preset-button">Rock</button>
            <button className="preset-button">Jazz</button>
            <button className="preset-button">Classical</button>
          </div>
          
          <div className="equalizer-bands">
            {[60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000].map((freq, index) => (
              <div key={freq} className="band-control">
                <span className="frequency-label">{freq < 1000 ? `${freq}Hz` : `${freq/1000}kHz`}</span>
                <Slider 
                  vertical 
                  min={-12}
                  max={12}
                  defaultValue={0}
                  className="band-slider"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};