import { Clock, User, ExternalLink, BookmarkPlus, BookmarkCheck } from 'lucide-react'
import type { AudioData } from '../types'

interface AudioCardProps {
  audio: AudioData
  isBookmarked: boolean
  onToggleBookmark: () => void
}

export default function AudioCard({ audio, isBookmarked, onToggleBookmark }: AudioCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full">
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2 gap-2">
          <h3 className="font-semibold text-lg text-gray-900 leading-tight line-clamp-2">
            {audio.title}
          </h3>
          <button
            onClick={onToggleBookmark}
            className={`transition-colors flex-shrink-0 ml-1 ${isBookmarked ? 'text-indigo-600' : 'text-gray-300 hover:text-indigo-500'}`}
            title={isBookmarked ? "Remove Bookmark" : "Add Bookmark"}
          >
            {isBookmarked ? <BookmarkCheck size={24} /> : <BookmarkPlus size={24} />}
          </button>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4 mt-2">
          <div className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-md">
            <User size={14} />
            <span className="font-medium">{audio.creator}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={14} />
            <span>{audio.length}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-auto mb-4">
          {audio.tags && audio.tags.length > 0 ? (
            audio.tags.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100"
              >
                #{tag}
              </span>
            ))
          ) : (
            <span className="text-xs text-gray-400 italic">No tags</span>
          )}
        </div>

        <a
          href={audio.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex items-center justify-center gap-2 w-full bg-gray-900 text-white py-2 px-4 rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
        >
          Listen on Soundgasm <ExternalLink size={16} />
        </a>
      </div>
    </div>
  )
}
