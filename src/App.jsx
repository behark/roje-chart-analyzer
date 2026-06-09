import React, { useState, useCallback, useEffect } from 'react'
import { Shield, AlertTriangle, Clock, X, MessageSquare, BarChart3 } from 'lucide-react'
import UploadArea from './components/UploadArea'
import AnalysisCard from './components/AnalysisCard'
import History from './components/History'
import Chat from './components/Chat'

const HISTORY_KEY = 'roje_history'

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
  } catch { return [] }
}

function saveHistory(entries) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries))
}

function extractSymbol(raw) {
  const match = raw?.match(/📊\s*([A-Z0-9]+)/i)
  return match ? match[1] : null
}

function extractVerdictType(raw) {
  if (!raw) return 'red'
  if (raw.includes('🟢')) return 'green'
  if (raw.includes('🟡')) return 'yellow'
  return 'red'
}

function extractVerdict(raw) {
  const line = raw?.split('\n').find((l) => l.includes('VERDIKTI') || l.includes('⚖️'))
  if (!line) return ''
  return line.replace(/.*VERDIKTI:\s*/i, '').trim()
}

export default function App() {
  const [images, setImages] = useState([])
  const [note, setNote] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState(loadHistory)
  const [viewingEntry, setViewingEntry] = useState(null)
  const [activeTab, setActiveTab] = useState('analyze')

  useEffect(() => { saveHistory(history) }, [history])

  const handleAnalyze = useCallback(async () => {
    if (images.length === 0) return
    setLoading(true)
    setError(null)
    setAnalysis(null)
    setViewingEntry(null)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images, note }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed')
      }

      setAnalysis(data.analysis)

      // Save to history
      const entry = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        images,
        note,
        analysis: data.analysis,
        symbol: extractSymbol(data.analysis),
        verdict: extractVerdict(data.analysis),
        verdictType: extractVerdictType(data.analysis),
        imageCount: images.length,
      }
      setHistory((prev) => [entry, ...prev].slice(0, 50))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [images, note])

  const handleReset = () => {
    setImages([])
    setNote('')
    setAnalysis(null)
    setError(null)
    setViewingEntry(null)
  }

  const handleSelectHistory = (entry) => {
    setImages(entry.images || [])
    setNote(entry.note || '')
    setAnalysis(entry.analysis)
    setViewingEntry(entry)
    setShowHistory(false)
  }

  const handleDeleteHistory = (id) => {
    setHistory((prev) => prev.filter((e) => e.id !== id))
  }

  const handleClearHistory = () => {
    setHistory([])
  }

  const displayImages = viewingEntry?.images || images
  const isUploadMode = !analysis && !loading

  return (
    <div className="min-h-screen bg-surface-900">
      {/* Header */}
      <header className="border-b border-surface-600/50 bg-surface-800/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent-blue/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-accent-blue" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Roje</h1>
              <p className="text-xs text-gray-500 -mt-0.5">Chart Trade Analyst</p>
            </div>
          </div>
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-surface-700/50 rounded-lg p-0.5">
            <button
              onClick={() => setActiveTab('analyze')}
              className={`text-sm px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all ${
                activeTab === 'analyze' ? 'bg-surface-600 text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Analizo
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`text-sm px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all ${
                activeTab === 'chat' ? 'bg-surface-600 text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Chat
            </button>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'analyze' && (
              <button
                onClick={() => setShowHistory(!showHistory)}
                className={`text-sm transition-colors px-3 py-1.5 rounded-md flex items-center gap-1.5 ${
                  showHistory ? 'text-accent-blue bg-accent-blue/10' : 'text-gray-400 hover:text-white hover:bg-surface-600/50'
                }`}
              >
                <Clock className="w-4 h-4" />
                Historia
                {history.length > 0 && (
                  <span className="text-xs bg-surface-600 px-1.5 py-0.5 rounded-full">{history.length}</span>
                )}
              </button>
            )}
            {activeTab === 'analyze' && (images.length > 0 || analysis) && (
              <button
                onClick={handleReset}
                className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-md hover:bg-surface-600/50"
              >
                Analizë e re
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Chat tab */}
        {activeTab === 'chat' && (
          <div className="max-w-3xl mx-auto">
            <Chat />
          </div>
        )}

        {/* Analyze tab */}
        {activeTab === 'analyze' && (
        <div className={`grid gap-6 ${showHistory ? 'grid-cols-1 lg:grid-cols-4' : 'grid-cols-1'}`}>
          {/* Main content */}
          <div className={showHistory ? 'lg:col-span-3' : ''}>
            {/* Upload mode */}
            {isUploadMode && (
              <div className="space-y-6">
                <UploadArea images={images} onImagesSet={setImages} />

                {images.length > 0 && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1.5">
                        Shënim (opsional) — simboli, drejtimi, gjendja emocionale
                      </label>
                      <input
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="p.sh. KSMUSDT, po mendoj LONG, 15m + 4h"
                        className="w-full bg-surface-700 border border-surface-600 rounded-lg px-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-accent-blue/50 focus:ring-1 focus:ring-accent-blue/30 transition-all"
                      />
                    </div>
                    <button
                      onClick={handleAnalyze}
                      className="w-full bg-accent-blue hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition-all hover:shadow-lg hover:shadow-accent-blue/20 flex items-center justify-center gap-2"
                    >
                      <Shield className="w-4 h-4" />
                      Analizo {images.length > 1 ? `${images.length} Chart-e` : 'Chart-in'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-20 space-y-6">
                <div className="flex gap-3">
                  {images.slice(0, 3).map((img, i) => (
                    <div key={i} className="w-24 h-24 rounded-xl overflow-hidden border border-surface-600 scan-animation">
                      <img src={img} alt="" className="w-full h-full object-cover opacity-60" />
                    </div>
                  ))}
                </div>
                <div className="text-center space-y-2">
                  <p className="text-gray-300 font-medium">
                    Roje po analizon {images.length > 1 ? `${images.length} chart-e` : 'chart-in'}...
                  </p>
                  <p className="text-xs text-gray-500">Duke lexuar çmimet, strukturën, volumin</p>
                </div>
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-accent-blue animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="mt-6 bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-accent-red flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-accent-red">Gabim</p>
                  <p className="text-sm text-gray-400 mt-1">{error}</p>
                  <button onClick={() => { setError(null); setAnalysis(null) }} className="text-sm text-accent-blue hover:underline mt-2">
                    Provo përsëri
                  </button>
                </div>
              </div>
            )}

            {/* Analysis result */}
            {analysis && (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2">
                  <div className="sticky top-20 space-y-3">
                    {displayImages.map((img, i) => (
                      <div key={i} className="rounded-xl overflow-hidden border border-surface-600 bg-surface-800 relative">
                        <img src={img} alt={`Chart ${i + 1}`} className="w-full h-auto" />
                        {displayImages.length > 1 && (
                          <div className="absolute top-2 left-2 bg-surface-900/80 text-xs text-gray-300 px-2 py-0.5 rounded font-mono">
                            Chart {i + 1}
                          </div>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={handleReset}
                      className="w-full text-sm text-gray-400 hover:text-white py-2 rounded-lg border border-surface-600 hover:border-surface-500 transition-all"
                    >
                      Analizë e re
                    </button>
                  </div>
                </div>
                <div className="lg:col-span-3">
                  <AnalysisCard raw={analysis} />
                </div>
              </div>
            )}
          </div>

          {/* History panel */}
          {showHistory && (
            <div className="lg:col-span-1">
              <div className="sticky top-20 bg-surface-800 border border-surface-600 rounded-xl p-4 max-h-[calc(100vh-120px)] overflow-y-auto">
                <History
                  entries={history}
                  onSelect={handleSelectHistory}
                  onDelete={handleDeleteHistory}
                  onClear={handleClearHistory}
                />
              </div>
            </div>
          )}
        </div>
        )}
        </div>

      {/* Footer */}
      <footer className="border-t border-surface-600/30 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center text-xs text-gray-600">
          Roje nuk jep këshilla financiare. Përdor gjithmonë PAPER trading derisa të provosh fitim.
        </div>
      </footer>
    </div>
  )
}
