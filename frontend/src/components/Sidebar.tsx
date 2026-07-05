import { useSearchParams } from 'react-router-dom'
import { Filter, X } from 'lucide-react'

interface SidebarProps {
  creators: string[]
  allTags: string[]
}

export default function Sidebar({ creators, allTags }: SidebarProps) {
  const [searchParams, setSearchParams] = useSearchParams()

  const currentCreator = searchParams.get('creator') || ''
  const includedTags = searchParams.get('tags')?.split(',').filter(Boolean) || []
  const excludedTags = searchParams.get('exclude')?.split(',').filter(Boolean) || []

  const handleCreatorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    if (val) {
      searchParams.set('creator', val)
    } else {
      searchParams.delete('creator')
    }
    setSearchParams(searchParams)
  }

  const toggleTag = (tag: string) => {
    // Logic: Not selected -> Included -> Excluded -> Not selected
    let newIncluded = [...includedTags]
    let newExcluded = [...excludedTags]

    if (newIncluded.includes(tag)) {
      newIncluded = newIncluded.filter(t => t !== tag)
      newExcluded.push(tag)
    } else if (newExcluded.includes(tag)) {
      newExcluded = newExcluded.filter(t => t !== tag)
    } else {
      newIncluded.push(tag)
    }

    if (newIncluded.length > 0) {
      searchParams.set('tags', newIncluded.join(','))
    } else {
      searchParams.delete('tags')
    }

    if (newExcluded.length > 0) {
      searchParams.set('exclude', newExcluded.join(','))
    } else {
      searchParams.delete('exclude')
    }

    setSearchParams(searchParams)
  }

  const clearFilters = () => {
    searchParams.delete('creator')
    searchParams.delete('tags')
    searchParams.delete('exclude')
    setSearchParams(searchParams)
  }

  const hasFilters = currentCreator || includedTags.length > 0 || excludedTags.length > 0

  return (
    <aside className="w-full md:w-72 flex-shrink-0">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sticky top-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Filter size={18} /> Filters
          </h2>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-red-600 hover:text-red-800 font-medium flex items-center gap-1"
            >
              <X size={14} /> Clear
            </button>
          )}
        </div>

        <div className="space-y-6">
          {/* Creator Filter */}
          <div>
            <label htmlFor="creator" className="block text-sm font-medium text-gray-700 mb-2">
              Creator
            </label>
            <select
              id="creator"
              value={currentCreator}
              onChange={handleCreatorChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow"
            >
              <option value="">All Creators</option>
              {creators.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Tags Filter */}
          <div>
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700">Tags</label>
              <p className="text-xs text-gray-500 mt-1">
                Click once to include (green), twice to exclude (red).
              </p>
            </div>

            <div className="flex flex-wrap gap-2 max-h-[300px] overflow-y-auto pr-2 pb-2">
              {allTags.map(tag => {
                const isIncluded = includedTags.includes(tag)
                const isExcluded = excludedTags.includes(tag)

                let btnClass = "border-gray-200 bg-gray-50 text-gray-600 hover:border-indigo-300"
                if (isIncluded) btnClass = "border-green-500 bg-green-50 text-green-700 font-medium"
                if (isExcluded) btnClass = "border-red-500 bg-red-50 text-red-700 font-medium line-through"

                return (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-2.5 py-1 text-xs rounded border transition-colors ${btnClass}`}
                  >
                    #{tag}
                  </button>
                )
              })}

              {allTags.length === 0 && (
                <span className="text-sm text-gray-400 italic">No tags available</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
