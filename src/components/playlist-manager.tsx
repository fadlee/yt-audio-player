import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getYouTubeId } from "../utils/youtube"
import { getVideoDetails } from "../utils/youtube-api"
import type { Track } from "../types/player"
import { Plus, Loader2 } from "lucide-react"

interface PlaylistManagerProps {
  onAddTrack: (track: Track) => void
  onError: (error: string) => void
}

export function PlaylistManager({ onAddTrack, onError }: PlaylistManagerProps) {
  const [url, setUrl] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const id = getYouTubeId(url)

    if (!id) {
      onError("Invalid YouTube URL")
      return
    }

    setIsLoading(true)
    try {
      const details = await getVideoDetails(id)
      const track: Track = {
        id,
        url,
        title: details.title,
        thumbnail: details.thumbnail,
      }
      onAddTrack(track)
      setUrl("")
    } catch (err) {
      onError("Unable to add video. Please check the URL and try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="url"
        placeholder="Paste YouTube URL here"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="flex-1"
        disabled={isLoading}
      />
      <Button type="submit" size="icon" disabled={isLoading}>
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
      </Button>
    </form>
  )
}
