import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Send, ImagePlus, X, Bot, User, Loader2 } from 'lucide-react'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Paste image into chat
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items
      if (!items) return
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault()
          const file = item.getAsFile()
          const reader = new FileReader()
          reader.onload = (ev) => setImage(ev.target.result)
          reader.readAsDataURL(file)
          break
        }
      }
    }
    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [])

  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text && !image) return

    const userMsg = {
      role: 'user',
      content: text || (image ? 'Çfarë sheh në këtë chart?' : ''),
      image: image || null,
      timestamp: Date.now(),
    }

    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setImage(null)
    setLoading(true)

    try {
      // Send only role, content, image to API (no timestamp)
      const apiMessages = newMessages.map(({ role, content, image }) => ({
        role,
        content,
        ...(image ? { image } : {}),
      }))

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Chat failed')

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply, timestamp: Date.now() },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `❌ Gabim: ${err.message}`, timestamp: Date.now(), error: true },
      ])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }, [input, image, messages])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (ev) => setImage(ev.target.result)
    reader.readAsDataURL(file)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-h-[800px]">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4 pr-1">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-3 py-16">
            <div className="w-14 h-14 rounded-xl bg-accent-blue/10 flex items-center justify-center">
              <Bot className="w-7 h-7 text-accent-blue" />
            </div>
            <div>
              <p className="text-gray-300 font-medium">Chat me Rojen</p>
              <p className="text-sm text-gray-500 mt-1 max-w-sm">
                Pyet për analiza teknike, strategji, menaxhim rreziku, ose dërgo chart për analiz te shpejtë.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              {[
                'Çfarë është R:R?',
                'Si te vendos stop-loss?',
                'Çfarë është BOS/CHoCH?',
                'Si funksionon position sizing?',
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => { setInput(q); inputRef.current?.focus() }}
                  className="text-xs px-3 py-1.5 rounded-full border border-surface-600 text-gray-400 hover:text-accent-blue hover:border-accent-blue/30 transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-lg bg-accent-blue/20 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-accent-blue" />
              </div>
            )}
            <div className={`max-w-[80%] rounded-xl px-4 py-3 ${
              msg.role === 'user'
                ? 'bg-accent-blue/20 border border-accent-blue/10'
                : msg.error
                  ? 'bg-red-500/10 border border-red-500/20'
                  : 'bg-surface-700 border border-surface-600'
            }`}>
              {msg.image && (
                <div className="mb-2 rounded-lg overflow-hidden border border-surface-600 max-w-[200px]">
                  <img src={msg.image} alt="Chart" className="w-full h-auto" />
                </div>
              )}
              <div className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed chat-content">
                {msg.content}
              </div>
              <p className="text-xs text-gray-600 mt-1.5">
                {new Date(msg.timestamp).toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-surface-600 flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-4 h-4 text-gray-400" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-lg bg-accent-blue/20 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-accent-blue" />
            </div>
            <div className="bg-surface-700 border border-surface-600 rounded-xl px-4 py-3">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-accent-blue/60 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Image preview */}
      {image && (
        <div className="px-2 pb-2">
          <div className="relative inline-block">
            <img src={image} alt="Attachment" className="h-16 rounded-lg border border-surface-600" />
            <button
              onClick={() => setImage(null)}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-400 rounded-full flex items-center justify-center"
            >
              <X className="w-3 h-3 text-white" />
            </button>
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="border-t border-surface-600 pt-3">
        <div className="flex items-end gap-2">
          <button
            onClick={() => fileRef.current?.click()}
            className="p-2.5 text-gray-500 hover:text-accent-blue rounded-lg hover:bg-surface-700 transition-colors flex-shrink-0"
            title="Dërgo chart"
          >
            <ImagePlus className="w-5 h-5" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Shkruaj mesazhin... (Enter për dërgim)"
              rows={1}
              className="w-full bg-surface-700 border border-surface-600 rounded-lg px-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-accent-blue/50 focus:ring-1 focus:ring-accent-blue/30 transition-all resize-none"
              style={{ minHeight: '42px', maxHeight: '120px' }}
              onInput={(e) => {
                e.target.style.height = 'auto'
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
              }}
            />
          </div>

          <button
            onClick={handleSend}
            disabled={loading || (!input.trim() && !image)}
            className="p-2.5 bg-accent-blue hover:bg-blue-600 disabled:bg-surface-600 disabled:text-gray-600 text-white rounded-lg transition-all flex-shrink-0"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-xs text-gray-600 mt-1.5 text-center">
          Ctrl+V për paste chart · Enter për dërgim
        </p>
      </div>
    </div>
  )
}
