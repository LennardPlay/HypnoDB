import { Headphones } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

export default function Header() {
  const location = useLocation()
  const isBookmarks = location.pathname === '/bookmarks'

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-indigo-600 hover:opacity-80 transition-opacity">
          <Headphones size={28} />
          <h1 className="text-xl font-bold tracking-tight text-gray-900 hidden sm:block">EroHypno Archive</h1>
        </Link>
        <nav className="flex gap-2 sm:gap-4">
          <Link
            to="/"
            className={`text-sm font-medium px-3 py-2 rounded-md transition-colors ${!isBookmarks ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-indigo-600'}`}
          >
            All Audios
          </Link>
          <Link
            to="/bookmarks"
            className={`text-sm font-medium px-3 py-2 rounded-md transition-colors ${isBookmarks ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-indigo-600'}`}
          >
            Bookmarks
          </Link>
        </nav>
      </div>
    </header>
  )
}
