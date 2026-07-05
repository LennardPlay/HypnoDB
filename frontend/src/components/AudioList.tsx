import type { AudioData } from '../types'
import AudioCard from './AudioCard'

interface AudioListProps {
  audios: AudioData[]
  isBookmarked: (id: string) => boolean
  onToggleBookmark: (id: string) => void
}

export default function AudioList({ audios, isBookmarked, onToggleBookmark }: AudioListProps) {
  if (audios.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <p className="text-gray-500">No audios found matching your criteria.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {audios.map(audio => (
        <AudioCard
          key={audio.id}
          audio={audio}
          isBookmarked={isBookmarked(audio.id)}
          onToggleBookmark={() => onToggleBookmark(audio.id)}
        />
      ))}
    </div>
  )
}
