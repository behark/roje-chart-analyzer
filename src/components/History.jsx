import React from 'react'
import { Clock, Trash2, ChevronRight, Image } from 'lucide-react'

export default function History({ entries, onSelect, onDelete, onClear }) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-12 text-gray-600">
        <Clock className="w-8 h-8 mx-auto mb-3 opacity-50" />
        <p className="text-sm">Nuk ka histori ende</p>
        <p className="text-xs mt-1">Analizat e ardhshme do te ruhen këtu</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-400">
          Historia ({entries.length})
        </h3>
        <button
          onClick={onClear}
          className="text-xs text-gray-600 hover:text-accent-red transition-colors"
        >
          Pastro te gjitha
        </button>
      </div>

      <div className="space-y-2">
        {entries.map((entry) => {
          const verdictColor =
            entry.verdictType === 'green' ? 'bg-accent-green' :
            entry.verdictType === 'yellow' ? 'bg-accent-yellow' :
            'bg-accent-red'

          return (
            <div
              key={entry.id}
              className="group bg-surface-800 hover:bg-surface-700 border border-surface-600 rounded-lg p-3 cursor-pointer transition-all"
              onClick={() => onSelect(entry)}
            >
              <div className="flex items-start gap-3">
                {/* Thumbnail */}
                <div className="w-16 h-12 rounded overflow-hidden bg-surface-700 flex-shrink-0 flex items-center justify-center">
                  {entry.images?.[0] ? (
                    <img src={entry.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Image className="w-4 h-4 text-gray-600" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${verdictColor} flex-shrink-0`} />
                    <span className="text-sm font-mono font-semibold text-gray-200 truncate">
                      {entry.symbol || 'Chart'}
                    </span>
                    {entry.imageCount > 1 && (
                      <span className="text-xs text-gray-500 bg-surface-600 px-1.5 py-0.5 rounded">
                        {entry.imageCount} TF
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">
                    {entry.verdict || 'Analizë'}
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {new Date(entry.timestamp).toLocaleString('sq-AL', {
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(entry.id) }}
                    className="p-1 text-gray-600 hover:text-accent-red opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
