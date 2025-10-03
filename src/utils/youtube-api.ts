const OEMBED_URL = "https://www.youtube.com/oembed"

export async function getVideoDetails(videoId: string) {
  try {
    const url = `${OEMBED_URL}?url=https://www.youtube.com/watch?v=${videoId}&format=json`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error("Failed to fetch video details")
    }

    const data = await response.json()

    return {
      title: data.title,
      thumbnail: data.thumbnail_url,
    }
  } catch (error) {
    console.error("Error fetching video details:", error)
    // Fallback to a basic title if the fetch fails
    return {
      title: `YouTube Video (${videoId})`,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/default.jpg`,
    }
  }
}
