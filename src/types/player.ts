export interface Track {
  id: string
  url: string
  title: string
  thumbnail?: string
}

export interface PlayerState {
  currentTime: number
  duration: number
  isPlaying: boolean
  speed: number
  volume: number
}
