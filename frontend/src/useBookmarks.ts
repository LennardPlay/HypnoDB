import { useState, useEffect } from 'react'

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<string[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('erohypno_bookmarks')
      if (stored) {
        setBookmarks(JSON.parse(stored))
      }
    } catch (e) {
      console.error('Error reading bookmarks', e)
    }
  }, [])

  const toggleBookmark = (id: string) => {
    setBookmarks(prev => {
      let newBookmarks
      if (prev.includes(id)) {
        newBookmarks = prev.filter(b => b !== id)
      } else {
        newBookmarks = [...prev, id]
      }

      try {
        localStorage.setItem('erohypno_bookmarks', JSON.stringify(newBookmarks))
      } catch (e) {
        console.error('Error saving bookmarks', e)
      }
      return newBookmarks
    })
  }

  const isBookmarked = (id: string) => bookmarks.includes(id)

  return { bookmarks, toggleBookmark, isBookmarked }
}
