import { YouTubeAudioPlayer } from "./components/youtube-audio-player";
import { ThemeToggle } from "./components/theme-toggle";

function App() {
  return (
    <div className="min-h-screen p-4 sm:p-8 pb-24 sm:pb-32 bg-gradient-to-br from-background to-muted/20">
      <div className="max-w-2xl mx-auto mb-6 sm:mb-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl sm:text-3xl font-bold">
            YouTube Audio Player
          </h1>
          <ThemeToggle />
        </div>
        <p className="text-sm sm:text-base text-muted-foreground">
          Create your playlist by pasting YouTube links below. Click on any
          track to play.
        </p>
      </div>
      <YouTubeAudioPlayer />
    </div>
  );
}

export default App;
