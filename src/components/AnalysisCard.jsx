import React, { useMemo } from 'react'
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Target,
  TrendingUp,
  TrendingDown,
  AlertOctagon,
  Clock,
  Crosshair,
  XOctagon,
  MapPin,
} from 'lucide-react'
import VerdictBadge from './VerdictBadge'

function parseAnalysis(raw) {
  const result = {
    header: null,
    support: '',
    resistance: '',
    structure: '',
    confidence: { items: [], score: 0 },
    plan: null,
    timing: null,
    verdict: null,
    verdictType: 'red',
    reason: '',
    warning: '',
    raw,
  }

  const lines = raw.split('\n')

  // Extract header: 📊 SYMBOL · TF — Çmimi aktual: x
  const headerLine = lines.find((l) => l.includes('📊'))
  if (headerLine) {
    const clean = headerLine.replace('📊', '').trim()
    const parts = clean.split('—')
    const symbolTf = parts[0]?.trim() || ''
    const pricePart = parts.slice(1).join('—').trim()
    const [symbol, tf] = symbolTf.split('·').map((s) => s.trim())
    const price = pricePart.replace(/[Çç]mimi\s*(aktual)?:/i, '').trim()
    result.header = { symbol, tf, price }
  }

  // Extract support/resistance line
  const srLine = lines.find((l) => l.match(/suporti/i) && l.includes('|'))
  if (srLine) {
    const sMatch = srLine.match(/suporti:\s*([^\s|]+)/i)
    const rMatch = srLine.match(/rezistenca:\s*([^\s|]+)/i)
    if (sMatch) result.support = sMatch[1]
    if (rMatch) result.resistance = rMatch[1]
  }

  // Extract structure
  const structLine = lines.find((l) => l.match(/^struktura:/i))
  if (structLine) result.structure = structLine.replace(/^struktura:\s*/i, '').trim()

  // Extract Confidence items (KONFIDENCA)
  const confStart = lines.findIndex((l) => l.includes('🎯') || l.includes('KONFIDENCA'))
  if (confStart !== -1) {
    const scoreMatch = lines[confStart].match(/\((\d)\/8\)/)
    if (scoreMatch) result.confidence.score = parseInt(scoreMatch[1])

    for (let i = confStart + 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (line.includes('📍') || line.includes('KOHA') || line === '') {
        if (line.includes('�') || line.includes('KOHA')) break
        continue
      }
      const match = line.match(/^(\d)\.\s*(.+?):\s*(\d|1|0)/)
      if (match) {
        result.confidence.items.push({
          num: match[1],
          label: match[2],
          score: parseInt(match[3]),
        })
      }
    }
  }

  // Extract Plan
  const planStart = lines.findIndex((l) => l.includes('📋') || l.includes('PLANI'))
  if (planStart !== -1) {
    const plan = {}
    for (let i = planStart; i < lines.length; i++) {
      const line = lines[i].trim()
      if (line.includes('🎯') || line.includes('KONFIDENCA')) break
      if (line.match(/^Drejtimi:/i)) plan.direction = line.split(':').slice(1).join(':').trim()
      if (line.match(/^Hyrja:/i)) plan.entry = line.split(':').slice(1).join(':').trim()
      if (line.match(/^Stop-loss:/i)) plan.stop = line.replace(/^Stop-loss:\s*/i, '').trim()
      if (line.match(/^Stop:/i) && !line.match(/^Stop-loss:/i)) plan.stop = line.replace(/^Stop:\s*/i, '').trim()
      if (line.match(/^Target\s*1:/i)) {
        plan.target1 = line.replace(/^Target\s*1:\s*/i, '').trim()
      }
      if (line.match(/^Target\s*2:/i)) {
        plan.target2 = line.replace(/^Target\s*2:\s*/i, '').trim()
      }
      if (line.match(/^Llogaritja:/i)) plan.math = line.replace(/^Llogaritja:\s*/i, '').trim()
      if (line.match(/^R:R\s*1:/i)) plan.rrLine = line.trim()
      if (line.match(/^Rreziku:/i)) plan.risk = line.replace(/^Rreziku:\s*/i, '').trim()
    }
    if (Object.keys(plan).length > 0) result.plan = plan
  }

  // Extract Timing (KOHA E HYRJES)
  const timingStart = lines.findIndex((l) => l.includes('📍') || l.includes('KOHA E HYRJES'))
  if (timingStart !== -1) {
    const timing = {}
    for (let i = timingStart + 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (line.includes('VERDIKTI') || line.includes('⚖️')) break
      if (line.match(/^Pozicioni:/i)) timing.position = line.replace(/^Pozicioni:\s*/i, '').trim()
      if (line.match(/^Siguria:/i)) {
        timing.safety = line.replace(/^Siguria:\s*/i, '').trim()
        if (line.includes('🟢')) timing.safetyLevel = 'green'
        else if (line.includes('🟡')) timing.safetyLevel = 'yellow'
        else timing.safetyLevel = 'red'
      }
      if (line.match(/^Hyrja ideale:/i)) timing.idealEntry = line.replace(/^Hyrja ideale:\s*/i, '').trim()
      if (line.match(/^Invalidim:/i)) timing.invalidation = line.replace(/^Invalidim:\s*/i, '').trim()
    }
    if (Object.keys(timing).length > 0) result.timing = timing
  }

  // Extract Verdict
  const verdictLine = lines.find((l) => l.includes('VERDIKTI') || l.includes('⚖️'))
  if (verdictLine) {
    if (verdictLine.includes('🟢')) {
      result.verdictType = 'green'
      result.verdict = verdictLine.replace(/.*VERDIKTI:\s*/i, '').trim()
    } else if (verdictLine.includes('🟡')) {
      result.verdictType = 'yellow'
      result.verdict = verdictLine.replace(/.*VERDIKTI:\s*/i, '').trim()
    } else {
      result.verdictType = 'red'
      result.verdict = verdictLine.replace(/.*VERDIKTI:\s*/i, '').trim()
    }
    if (!result.verdict) result.verdict = 'SHMANGU'
  }

  // Extract reason
  const reasonLine = lines.find((l) => l.match(/^Arsyeja:/i))
  if (reasonLine) result.reason = reasonLine.replace(/^Arsyeja:\s*/i, '').trim()

  // Extract warning
  const warningLine = lines.find((l) => l.includes('⚠️'))
  if (warningLine) result.warning = warningLine.replace('⚠️', '').trim()

  return result
}

export default function AnalysisCard({ raw }) {
  const data = useMemo(() => parseAnalysis(raw), [raw])

  return (
    <div className="space-y-4">
      {/* Verdict badge at top */}
      <VerdictBadge type={data.verdictType} text={data.verdict} reason={data.reason} />

      {/* Header with S/R levels */}
      {data.header && (
        <div className="bg-surface-800 rounded-xl border border-surface-600 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="font-mono text-lg font-bold text-white">
                {data.header.symbol}
              </div>
              {data.header.tf && (
                <span className="text-xs px-2 py-0.5 rounded bg-surface-600 text-gray-400 font-mono">
                  {data.header.tf}
                </span>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Çmimi aktual</p>
              <p className="font-mono text-lg font-semibold text-white">{data.header.price}</p>
            </div>
          </div>
          {/* Support / Resistance / Structure */}
          {(data.support || data.resistance || data.structure) && (
            <div className="flex flex-wrap gap-3 pt-2 border-t border-surface-600/50">
              {data.support && (
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-accent-green" />
                  <span className="text-xs text-gray-500">Suporti:</span>
                  <span className="text-xs font-mono font-semibold text-accent-green">{data.support}</span>
                </div>
              )}
              {data.resistance && (
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-accent-red" />
                  <span className="text-xs text-gray-500">Rezistenca:</span>
                  <span className="text-xs font-mono font-semibold text-accent-red">{data.resistance}</span>
                </div>
              )}
              {data.structure && (
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-accent-blue" />
                  <span className="text-xs text-gray-500">Struktura:</span>
                  <span className="text-xs font-mono font-semibold text-gray-300">{data.structure}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Trade Plan — always shown */}
      {data.plan && (
        <div className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-600 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-accent-blue" />
              <span className="text-sm font-semibold text-gray-300">PLANI I TREGTISË</span>
            </div>
            {data.plan.direction && (
              <div className="flex items-center gap-1.5">
                {data.plan.direction.toUpperCase().includes('LONG') ? (
                  <TrendingUp className="w-4 h-4 text-accent-green" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-accent-red" />
                )}
                <span className={`font-mono font-bold text-sm ${data.plan.direction.toUpperCase().includes('LONG') ? 'text-accent-green' : 'text-accent-red'}`}>
                  {data.plan.direction}
                </span>
              </div>
            )}
          </div>
          <div className="p-4 space-y-3">
            {/* Price levels grid */}
            <div className="grid grid-cols-2 gap-3">
              {data.plan.entry && (
                <div className="bg-accent-blue/5 border border-accent-blue/10 rounded-lg p-3">
                  <p className="text-xs text-accent-blue/70 mb-0.5">Hyrja</p>
                  <p className="font-mono font-bold text-accent-blue">{data.plan.entry}</p>
                </div>
              )}
              {data.plan.stop && (
                <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-3">
                  <p className="text-xs text-accent-red/70 mb-0.5">Stop-loss</p>
                  <p className="font-mono font-bold text-accent-red">{data.plan.stop}</p>
                </div>
              )}
              {data.plan.target1 && (
                <div className="bg-green-500/5 border border-green-500/10 rounded-lg p-3">
                  <p className="text-xs text-accent-green/70 mb-0.5">Target 1</p>
                  <p className="font-mono font-bold text-accent-green">{data.plan.target1}</p>
                </div>
              )}
              {data.plan.target2 && (
                <div className="bg-green-500/5 border border-green-500/10 rounded-lg p-3">
                  <p className="text-xs text-accent-green/70 mb-0.5">Target 2</p>
                  <p className="font-mono font-bold text-accent-green">{data.plan.target2}</p>
                </div>
              )}
            </div>

            {/* R:R Math */}
            {(data.plan.math || data.plan.rrLine || data.plan.risk) && (
              <div className="pt-2 border-t border-surface-600/50 space-y-1.5">
                {data.plan.math && (
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Llogaritja</p>
                    <p className="text-xs font-mono text-gray-300 bg-surface-700/50 rounded px-2 py-1.5">{data.plan.math}</p>
                  </div>
                )}
                {data.plan.rrLine && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">R:R:</span>
                    <span className="text-sm font-mono font-bold text-accent-green">{data.plan.rrLine.replace(/^R:R\s*1:\s*/i, '')}</span>
                  </div>
                )}
                {data.plan.risk && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">Rreziku:</span>
                    <span className={`text-xs font-mono font-semibold ${
                      parseFloat(data.plan.risk) > 5 ? 'text-accent-red' : 'text-accent-yellow'
                    }`}>{data.plan.risk}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confidence Score */}
      {data.confidence.items.length > 0 && (
        <div className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-600 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-accent-green" />
              <span className="text-sm font-semibold text-gray-300">KONFIDENCA</span>
            </div>
            <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
              data.confidence.score >= 6 ? 'bg-green-500/10 text-accent-green' :
              data.confidence.score >= 4 ? 'bg-yellow-500/10 text-accent-yellow' :
              'bg-red-500/10 text-accent-red'
            }`}>
              {data.confidence.score}/8
            </span>
          </div>
          <div className="p-4">
            {/* Score bar */}
            <div className="flex gap-1 mb-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2 flex-1 rounded-full transition-all ${
                    i < data.confidence.score
                      ? data.confidence.score >= 6 ? 'bg-accent-green' :
                        data.confidence.score >= 4 ? 'bg-accent-yellow' : 'bg-accent-red'
                      : 'bg-surface-600'
                  }`}
                />
              ))}
            </div>
            <div className="space-y-2">
              {data.confidence.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">
                    <span className="text-gray-600 mr-2">{item.num}.</span>
                    {item.label}
                  </span>
                  <span className={`font-mono font-bold ${item.score === 1 ? 'text-accent-green' : 'text-gray-600'}`}>
                    {item.score === 1 ? '✓' : '✗'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Entry Timing */}
      {data.timing && (
        <div className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-600 flex items-center gap-2">
            <Clock className="w-4 h-4 text-accent-yellow" />
            <span className="text-sm font-semibold text-gray-300">KOHA E HYRJES — A duhet te hysh tani?</span>
          </div>
          <div className="p-4 space-y-3">
            {/* Position */}
            {data.timing.position && (
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Pozicioni i çmimit</p>
                  <p className="text-sm text-gray-200">{data.timing.position}</p>
                </div>
              </div>
            )}

            {/* Safety signal - prominent */}
            {data.timing.safety && (
              <div className={`rounded-lg p-3 border ${
                data.timing.safetyLevel === 'green'
                  ? 'bg-green-500/10 border-green-500/20'
                  : data.timing.safetyLevel === 'yellow'
                  ? 'bg-yellow-500/10 border-yellow-500/20'
                  : 'bg-red-500/10 border-red-500/20'
              }`}>
                <p className={`text-sm font-semibold ${
                  data.timing.safetyLevel === 'green'
                    ? 'text-accent-green'
                    : data.timing.safetyLevel === 'yellow'
                    ? 'text-accent-yellow'
                    : 'text-accent-red'
                }`}>
                  {data.timing.safety}
                </p>
              </div>
            )}

            {/* Ideal entry */}
            {data.timing.idealEntry && (
              <div className="flex items-start gap-2.5">
                <Crosshair className="w-4 h-4 text-accent-blue flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Hyrja ideale (nëse pret)</p>
                  <p className="text-sm font-mono font-semibold text-accent-blue">{data.timing.idealEntry}</p>
                </div>
              </div>
            )}

            {/* Invalidation */}
            {data.timing.invalidation && (
              <div className="flex items-start gap-2.5">
                <XOctagon className="w-4 h-4 text-accent-red flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Invalidim — setup vdes nëse</p>
                  <p className="text-sm text-accent-red">{data.timing.invalidation}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Warning */}
      {data.warning && (
        <div className="flex items-start gap-2 px-4 py-3 bg-yellow-500/5 border border-yellow-500/10 rounded-lg">
          <AlertOctagon className="w-4 h-4 text-accent-yellow flex-shrink-0 mt-0.5" />
          <p className="text-xs text-yellow-200/70">{data.warning}</p>
        </div>
      )}

      {/* Raw output toggle */}
      <details className="group">
        <summary className="text-xs text-gray-600 cursor-pointer hover:text-gray-400 transition-colors">
          Shfaq outputin e plotë
        </summary>
        <pre className="mt-2 bg-surface-800 border border-surface-600 rounded-lg p-4 text-xs text-gray-400 font-mono whitespace-pre-wrap overflow-x-auto">
          {raw}
        </pre>
      </details>
    </div>
  )
}
