import React, { useRef, useState, useEffect, useCallback } from 'react'
import { Upload, Image, X, Clipboard, Plus } from 'lucide-react'

export default function UploadArea({ images = [], onImagesSet }) {
  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef(null)

  const addImage = useCallback((dataUrl) => {
    onImagesSet((prev) => [...prev, dataUrl])
  }, [onImagesSet])

  const processFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => addImage(e.target.result)
    reader.readAsDataURL(file)
  }, [addImage])

  const processFiles = useCallback((files) => {
    Array.from(files).forEach((f) => {
      if (f.type.startsWith('image/')) processFile(f)
    })
  }, [processFile])

  const removeImage = (index) => {
    onImagesSet((prev) => prev.filter((_, i) => i !== index))
  }

  // Clipboard paste
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items
      if (!items) return
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault()
          processFile(item.getAsFile())
          break
        }
      }
    }
    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [processFile])

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files)
    }
  }

  const handleChange = (e) => {
    if (e.target.files?.length) {
      processFiles(e.target.files)
    }
  }

  return (
    <div className="space-y-3">
      {/* Image thumbnails */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {images.map((img, i) => (
            <div key={i} className="relative group rounded-xl overflow-hidden border border-surface-600 bg-surface-800">
              <img src={img} alt={`Chart ${i + 1}`} className="w-full h-auto max-h-[300px] object-contain" />
              <div className="absolute top-2 left-2 bg-surface-900/80 text-xs text-gray-300 px-2 py-0.5 rounded font-mono">
                Chart {i + 1}
              </div>
              <button
                onClick={() => removeImage(i)}
                className="absolute top-2 right-2 bg-surface-900/80 hover:bg-red-500/80 text-white p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {/* Add more button */}
          <button
            onClick={() => inputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-2 min-h-[120px] rounded-xl border-2 border-dashed border-surface-600 hover:border-accent-blue/50 bg-surface-800/30 hover:bg-surface-800/60 transition-all text-gray-500 hover:text-accent-blue"
          >
            <Plus className="w-6 h-6" />
            <span className="text-xs">Shto chart tjetër</span>
          </button>
        </div>
      )}

      {/* Drop zone — shown when no images yet */}
      {images.length === 0 && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`
            relative cursor-pointer rounded-xl border-2 border-dashed transition-all duration-200
            ${dragActive
              ? 'border-accent-blue bg-accent-blue/5 scale-[1.01]'
              : 'border-surface-600 hover:border-surface-500 bg-surface-800/50 hover:bg-surface-800'
            }
          `}
        >
          <div className="flex flex-col items-center justify-center py-16 px-6 space-y-4">
            <div className={`
              w-14 h-14 rounded-xl flex items-center justify-center transition-colors
              ${dragActive ? 'bg-accent-blue/20' : 'bg-surface-700'}
            `}>
              {dragActive ? (
                <Image className="w-7 h-7 text-accent-blue" />
              ) : (
                <Upload className="w-7 h-7 text-gray-400" />
              )}
            </div>
            <div className="text-center space-y-1.5">
              <p className="text-gray-300 font-medium">
                {dragActive ? 'Lësho chart-et këtu' : 'Ngarko chart screenshot(s)'}
              </p>
              <p className="text-sm text-gray-500">
                Mund te ngarkosh <span className="text-accent-blue">shumë imazhe</span> (p.sh. 15m + 4h te te njëjtit pair)
              </p>
              <p className="text-sm text-gray-500">
                Drag & drop, kliko, ose <span className="text-accent-blue">Ctrl+V</span> për paste
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <Clipboard className="w-3.5 h-3.5" />
              <span>Suporton TradingView screenshots</span>
            </div>
          </div>
        </div>
      )}

      {/* Hidden multi-file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleChange}
        className="hidden"
      />

      {/* Also accept drops when images exist */}
      {images.length > 0 && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`text-center py-2 text-xs text-gray-600 rounded-lg transition-all ${dragActive ? 'bg-accent-blue/5 text-accent-blue' : ''}`}
        >
          {images.length} chart(e) te ngarkuara · Ctrl+V ose drag për me shtu
        </div>
      )}
    </div>
  )
}
