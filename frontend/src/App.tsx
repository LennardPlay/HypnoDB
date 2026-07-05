import { useState, useEffect, useMemo, useCallback } from 'react'
import { useSearchParams, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import AudioList from './components/AudioList'
import Sidebar from './components/Sidebar'
import { useBookmarks } from './useBookmarks'
import type { AudioData } from './types'

function AppContent() {
  const [audios, setAudios] = useState<AudioData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchParams] = useSearchParams()
  const { toggleBookmark, isBookmarked } = useBookmarks()

  useEffect(() => {
    fetch('/data.json')
      .then(res => res.json())
      .then(data => {
        setAudios(data)
        setLoading(false)
      })
      .catch(err => {
        console.error("Failed to load audios", err)
        setLoading(false)
      })
  }, [])

  const { creators, allTags } = useMemo(() => {
    const creatorSet = new Set<string>()
    const tagSet = new Set<string>()

    audios.forEach(a => {
      creatorSet.add(a.creator)
      if (a.tags) {
        a.tags.forEach(t => tagSet.add(t))
      }
    })

    return {
      creators: Array.from(creatorSet).sort(),
      allTags: Array.from(tagSet).sort()
    }
  }, [audios])

  const filterAudios = useCallback((list: AudioData[]) => {
    const creatorFilter = searchParams.get('creator')
    const includedTags = searchParams.get('tags')?.split(',').filter(Boolean) || []
    const excludedTags = searchParams.get('exclude')?.split(',').filter(Boolean) || []

    return list.filter(audio => {
      if (creatorFilter && audio.creator !== creatorFilter) return false

      if (includedTags.length > 0) {
        const hasAllTags = includedTags.every(tag => audio.tags?.includes(tag))
        if (!hasAllTags) return false
      }

      if (excludedTags.length > 0) {
        const hasExcluded = excludedTags.some(tag => audio.tags?.includes(tag))
        if (hasExcluded) return false
      }

      return true
    })
  }, [searchParams])

  const filteredAudios = useMemo(() => filterAudios(audios), [audios, filterAudios])

  const bookmarkedAudios = useMemo(() => {
    const list = audios.filter(a => isBookmarked(a.id))
    return filterAudios(list)
  }, [audios, filterAudios, isBookmarked])

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        <Sidebar creators={creators} allTags={allTags} />

        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={
                <AudioList
                  audios={filteredAudios}
                  isBookmarked={isBookmarked}
                  onToggleBookmark={toggleBookmark}
                />
              } />
              <Route path="/bookmarks" element={
                <AudioList
                  audios={bookmarkedAudios}
                  isBookmarked={isBookmarked}
                  onToggleBookmark={toggleBookmark}
                />
              } />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </div>
      </main>
    </div>
  )
}

function App() {
  return <AppContent />
}

export default App
