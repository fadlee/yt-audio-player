import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { PlayerState, Track } from "../types/player";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Volume1,
  VolumeX,
} from "lucide-react";

interface AudioControlsProps extends PlayerState {
  currentTrack?: Track;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (volume: number) => void;
  onSpeedChange: (speed: number) => void;
}

export function AudioControls({
  currentTime,
  duration,
  isPlaying,
  speed,
  volume,
  currentTrack,
  onPlay,
  onPause,
  onNext,
  onPrevious,
  onSeek,
  onVolumeChange,
  onSpeedChange,
}: AudioControlsProps) {
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div className="grid gap-3 p-3 rounded-lg border-0">
      {/* Now Playing Info */}
      {currentTrack && (
        <div className="flex items-center gap-3 pb-2 border-b border-border/50">
          <div className="relative w-10 h-10 flex-shrink-0">
            {currentTrack.thumbnail ? (
              <img
                src={currentTrack.thumbnail}
                alt={currentTrack.title}
                className="w-full h-full object-cover rounded"
              />
            ) : (
              <div className="w-full h-full bg-muted rounded flex items-center justify-center">
                <Play className="w-3 h-3" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="text-sm font-medium truncate leading-tight max-w-0"
              title={currentTrack.title}
            >
              {currentTrack.title}
            </p>
            <p className="text-xs text-muted-foreground">Now Playing</p>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="flex items-center gap-2">
        <span className="text-xs tabular-nums min-w-[35px]">
          {formatTime(currentTime)}
        </span>
        <Slider
          value={[currentTime]}
          max={duration}
          step={1}
          onValueChange={([value]) => onSeek(value)}
          className="flex-1"
        />
        <span className="text-xs tabular-nums min-w-[35px]">
          {formatTime(duration)}
        </span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onPrevious}
            className="h-10 w-10 sm:h-8 sm:w-8"
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          <button
            type="button"
            onClick={isPlaying ? onPause : onPlay}
            className="inline-flex items-center justify-center h-12 w-12 rounded-full flex-shrink-0 bg-foreground text-background hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="currentColor"
              >
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-6 w-6 ml-0.5"
                fill="currentColor"
              >
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            )}
          </button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onNext}
            className="h-10 w-10 sm:h-8 sm:w-8"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onSpeedChange(speed === 2 ? 1 : speed + 0.5)}
            className="text-xs h-8 w-8 hidden sm:flex"
          >
            {speed}x
          </Button>

          <div className="flex items-center gap-1 sm:gap-2">
            <VolumeIcon className="h-4 w-4 hidden sm:block" />
            <Slider
              value={[volume]}
              max={1}
              step={0.1}
              onValueChange={([value]) => onVolumeChange(value)}
              className="w-12 sm:w-20"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
