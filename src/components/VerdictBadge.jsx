import React from 'react'
import { ShieldCheck, ShieldAlert, ShieldQuestion } from 'lucide-react'

const CONFIG = {
  green: {
    bg: 'bg-green-500/10 border-green-500/30',
    text: 'text-accent-green',
    glow: 'verdict-glow-green',
    Icon: ShieldCheck,
    emoji: '🟢',
  },
  yellow: {
    bg: 'bg-yellow-500/10 border-yellow-500/30',
    text: 'text-accent-yellow',
    glow: 'verdict-glow-yellow',
    Icon: ShieldQuestion,
    emoji: '🟡',
  },
  red: {
    bg: 'bg-red-500/10 border-red-500/30',
    text: 'text-accent-red',
    glow: 'verdict-glow-red',
    Icon: ShieldAlert,
    emoji: '🔴',
  },
}

export default function VerdictBadge({ type = 'red', text, reason }) {
  const cfg = CONFIG[type] || CONFIG.red
  const { Icon } = cfg

  return (
    <div className={`rounded-xl border p-5 ${cfg.bg} ${cfg.glow}`}>
      <div className="flex items-center gap-3">
        <Icon className={`w-8 h-8 ${cfg.text}`} />
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">Verdikti</p>
          <p className={`text-xl font-bold ${cfg.text}`}>
            {cfg.emoji} {text || 'MOS TREGTO'}
          </p>
        </div>
      </div>
      {reason && (
        <p className="mt-3 text-sm text-gray-400 pl-11">{reason}</p>
      )}
    </div>
  )
}
