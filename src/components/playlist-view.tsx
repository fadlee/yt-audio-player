import type { Track } from "../types/player"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Play, Trash2, Youtube, GripVertical } from "lucide-react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

interface PlaylistViewProps {
  tracks: Track[]
  currentTrackIndex: number
  onTrackSelect: (index: number) => void
  onTrackDelete: (index: number) => void
  onReorder: (tracks: Track[]) => void
}

interface SortableItemProps {
  track: Track
  index: number
  currentTrackIndex: number
  onTrackSelect: (index: number) => void
  onTrackDelete: (index: number) => void
}

function SortableItem({ track, index, currentTrackIndex, onTrackSelect, onTrackDelete }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: track.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex items-center justify-between p-3 rounded-md
        ${currentTrackIndex === index ? "bg-primary/10 border border-primary/20" : "hover:bg-accent/30"}
        ${currentTrackIndex === index ? "text-foreground" : ""}
        transition-colors
        group
        border-0
      `}
    >
      <div {...attributes} {...listeners} className="touch-none cursor-grab active:cursor-grabbing p-2 -ml-2">
        <GripVertical className="w-5 h-5 text-muted-foreground" />
      </div>

      <button onClick={() => onTrackSelect(index)} className="flex items-center gap-3 flex-1 text-left min-w-0">
        <div className="relative w-12 h-12 flex-shrink-0">
          {track.thumbnail ? (
            <img 
              src={track.thumbnail} 
              alt={track.title} 
              className="w-full h-full object-cover rounded" 
            />
          ) : (
            <div className="w-full h-full bg-muted rounded flex items-center justify-center">
              <Play className="w-4 h-4" />
            </div>
          )}
          {currentTrackIndex === index && (
            <div className="absolute inset-0 flex items-center justify-center bg-primary/20 rounded">
              <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <span className="text-sm sm:text-base truncate flex-1 max-w-0" title={track.title}>
            {track.title}
          </span>
          {currentTrackIndex === index && (
            <div className="flex items-center gap-0.5 flex-shrink-0">
              <div className="w-1 h-3 bg-primary rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
              <div className="w-1 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
              <div className="w-1 h-4 bg-primary rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
            </div>
          )}
        </div>
      </button>

      <div className="flex items-center gap-1 flex-shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity h-10 w-10"
          asChild
        >
          <a href={track.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
            <Youtube className="h-4 w-4" />
          </a>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity h-10 w-10"
          onClick={() => onTrackDelete(index)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

export function PlaylistView({
  tracks,
  currentTrackIndex,
  onTrackSelect,
  onTrackDelete,
  onReorder,
}: PlaylistViewProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = tracks.findIndex((track) => track.id === active.id)
      const newIndex = tracks.findIndex((track) => track.id === over.id)

      onReorder(arrayMove(tracks, oldIndex, newIndex))
    }
  }

  return (
    <ScrollArea className="h-[300px] rounded-md bg-muted/30">
      <div className="p-4 px-0 py-0">
        {tracks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No tracks in playlist</div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={tracks.map((track) => track.id)} strategy={verticalListSortingStrategy}>
              {tracks.map((track, index) => (
                <SortableItem
                  key={track.id}
                  track={track}
                  index={index}
                  currentTrackIndex={currentTrackIndex}
                  onTrackSelect={onTrackSelect}
                  onTrackDelete={onTrackDelete}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </ScrollArea>
  )
}
