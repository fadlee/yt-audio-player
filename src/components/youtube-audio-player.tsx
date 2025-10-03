import { useState, useEffect, useRef } from "react"
import { PlaylistManager } from "./playlist-manager"
import { AudioControls } from "./audio-controls"
import { PlaylistView } from "./playlist-view"
import type { Track, PlayerState } from "../types/player"
import { Card, CardContent } from "@/components/ui/card"
import { savePlaylist, loadPlaylist } from "../utils/storage"
import { ErrorMessage } from "@/components/ui/error"

declare global {
  interface Window {
    YT: any
    onYouTubeIframeAPIReady: () => void
  }
}

export function YouTubeAudioPlayer() {
  const [tracks, setTracks] = useState<Track[]>(() => loadPlaylist())
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [playerState, setPlayerState] = useState<PlayerState>({
    currentTime: 0,
    duration: 0,
    isPlaying: false,
    speed: 1,
    volume: 1,
  })
  const [error, setError] = useState<string | null>(null)
  const [isAPIReady, setIsAPIReady] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const playerRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.YT) {
      setIsAPIReady(true)
      return
    }

    const loadYouTubeAPI = new Promise<void>((resolve) => {
      window.onYouTubeIframeAPIReady = () => {
        setIsAPIReady(true)
        resolve()
      }
    })

    const tag = document.createElement("script")
    tag.src = "https://www.youtube.com/iframe_api"
    const firstScriptTag = document.getElementsByTagName("script")[0]
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)

    loadYouTubeAPI.then(() => {
      if (tracks.length > 0) {
        initializePlayer(tracks[0].id)
      }
      setIsLoading(false)
    })

    return () => {
      window.onYouTubeIframeAPIReady = () => {}
    }
  }, [tracks.length, tracks])

  useEffect(() => {
    if (tracks.length > 0 && !playerRef.current && isAPIReady) {
      initializePlayer(tracks[0].id)
    }
  }, [tracks, isAPIReady])

  useEffect(() => {
    savePlaylist(tracks)
  }, [tracks])

  const initializePlayer = (videoId: string) => {
    if (!containerRef.current || !window.YT || !isAPIReady) return

    try {
      playerRef.current = new window.YT.Player(containerRef.current, {
        height: "0",
        width: "0",
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
        },
        events: {
          onReady: onPlayerReady,
          onStateChange: onPlayerStateChange,
          onError: (event: any) => {
            console.error("YouTube Player Error:", event)
            setError("Failed to load video. Please try again.")
            if (currentTrackIndex < tracks.length - 1) {
              handleNext()
            }
          },
        },
      })
    } catch (err) {
      console.error("Error initializing player:", err)
      setError("Failed to initialize player. Please refresh the page.")
    }
  }

  const onPlayerReady = () => {
    setPlayerState((prev) => ({
      ...prev,
      duration: playerRef.current.getDuration(),
    }))
  }

  const onPlayerStateChange = (event: any) => {
    if (event.data === window.YT.PlayerState.ENDED) {
      if (currentTrackIndex < tracks.length - 1) {
        handleNext()
      } else {
        handlePause()
        setPlayerState((prev) => ({ ...prev, currentTime: 0 }))
      }
    } else if (event.data === window.YT.PlayerState.PLAYING) {
      setPlayerState((prev) => ({
        ...prev,
        duration: playerRef.current.getDuration(),
        isPlaying: true,
      }))
    } else if (event.data === window.YT.PlayerState.PAUSED) {
      setPlayerState((prev) => ({ ...prev, isPlaying: false }))
    }
  }

  useEffect(() => {
    const interval = setInterval(() => {
      if (playerRef.current && playerState.isPlaying) {
        setPlayerState((prev) => ({
          ...prev,
          currentTime: playerRef.current.getCurrentTime(),
        }))
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [playerState.isPlaying])

  const handleAddTrack = (track: Track) => {
    try {
      setTracks((prev) => {
        const newTracks = [...prev, track]
        savePlaylist(newTracks)
        return newTracks
      })
      setError(null)
    } catch (err) {
      setError("Failed to add track to playlist. Please try again.")
      console.error("Error adding track:", err)
    }
  }

  const handlePlay = () => {
    playerRef.current?.playVideo()
    setPlayerState((prev) => ({ ...prev, isPlaying: true }))
  }

  const handlePause = () => {
    playerRef.current?.pauseVideo()
    setPlayerState((prev) => ({ ...prev, isPlaying: false }))
  }

  const handleNext = () => {
    if (currentTrackIndex < tracks.length - 1) {
      const nextIndex = currentTrackIndex + 1
      setCurrentTrackIndex(nextIndex)
      playerRef.current?.loadVideoById({
        videoId: tracks[nextIndex].id,
        startSeconds: 0,
        suggestedQuality: "small",
      })
      setPlayerState((prev) => ({
        ...prev,
        currentTime: 0,
        duration: 0,
        isPlaying: true,
      }))
    }
  }

  const handlePrevious = () => {
    if (currentTrackIndex > 0) {
      handleTrackSelect(currentTrackIndex - 1)
    }
  }

  const handleSeek = (time: number) => {
    playerRef.current?.seekTo(time)
    setPlayerState((prev) => ({ ...prev, currentTime: time }))
  }

  const handleVolumeChange = (volume: number) => {
    playerRef.current?.setVolume(volume * 100)
    setPlayerState((prev) => ({ ...prev, volume }))
  }

  const handleSpeedChange = (speed: number) => {
    playerRef.current?.setPlaybackRate(speed)
    setPlayerState((prev) => ({ ...prev, speed }))
  }

  const handleTrackSelect = (index: number) => {
    setCurrentTrackIndex(index)
    setPlayerState((prev) => ({
      ...prev,
      currentTime: 0,
      duration: 0,
      isPlaying: true,
    }))
    playerRef.current?.loadVideoById({
      videoId: tracks[index].id,
      startSeconds: 0,
      suggestedQuality: "small",
    })
  }

  const handleTrackDelete = (index: number) => {
    if (tracks.length === 1) {
      setTracks([])
      setCurrentTrackIndex(0)
      handlePause()
      return
    }

    const newTracks = tracks.filter((_, i) => i !== index)
    setTracks(newTracks)

    if (index < currentTrackIndex) {
      setCurrentTrackIndex((prev) => prev - 1)
    } else if (index === currentTrackIndex) {
      if (index === tracks.length - 1) {
        setCurrentTrackIndex((prev) => prev - 1)
        playerRef.current?.loadVideoById(tracks[index - 1].id)
      } else {
        playerRef.current?.loadVideoById(tracks[index + 1].id)
      }
    }
  }

  const handleReorder = (newTracks: Track[]) => {
    const newIndex = newTracks.findIndex((track) => track.id === tracks[currentTrackIndex].id)
    setTracks(newTracks)
    setCurrentTrackIndex(newIndex)
  }

  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="p-6">
          <div className="space-y-4 animate-pulse">
            <div className="h-10 bg-muted rounded-md" />
            <div className="h-[300px] bg-muted rounded-md" />
            <div className="h-32 bg-muted rounded-md" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <Card className="mb-32 sm:mb-36 border-0 shadow-none">
        <CardContent className="p-4 sm:p-6 grid gap-4 sm:gap-6">
          <PlaylistManager onAddTrack={handleAddTrack} onError={(message) => setError(message)} />

          {error && <ErrorMessage message={error} />}

          {tracks.length > 0 && (
            <div className="grid gap-2">
              <div className="text-xs sm:text-sm text-muted-foreground">{tracks.length} tracks in playlist</div>
              <PlaylistView
                tracks={tracks}
                currentTrackIndex={currentTrackIndex}
                onTrackSelect={handleTrackSelect}
                onTrackDelete={handleTrackDelete}
                onReorder={handleReorder}
              />
            </div>
          )}

          <div ref={containerRef} />
        </CardContent>
      </Card>

      {tracks.length > 0 && (
        <Card className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-2xl border-t shadow-lg">
          <CardContent className="p-2 sm:p-4">
            <AudioControls
              {...playerState}
              currentTrack={tracks[currentTrackIndex]}
              onPlay={handlePlay}
              onPause={handlePause}
              onNext={handleNext}
              onPrevious={handlePrevious}
              onSeek={handleSeek}
              onVolumeChange={handleVolumeChange}
              onSpeedChange={handleSpeedChange}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
