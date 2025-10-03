import type { Track } from "../types/player"

const STORAGE_KEY = "youtube-audio-playlist"

export function savePlaylist(tracks: Track[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tracks))
  } catch (error) {
    console.error("Error saving playlist:", error)
  }
}

export function loadPlaylist(): Track[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    console.error("Error loading playlist:", error)
    return []
  }
}
