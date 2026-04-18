'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Loader2,
  Sparkles,
  ShoppingBag,
  ChevronRight,
  RotateCcw,
  Zap,
  Package,
  HelpCircle,
  Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { productsAPI } from '@/lib/api/index'
import Link from 'next/link'
import Image from 'next/image'
import { formatCurrency } from '@/lib/utils'

// ─── Constants ───────────────────────────────────────────────────────────────

const QUICK_ACTIONS = [
  { label: 'Find products', icon: ShoppingBag, prompt: 'Help me find the right product' },
  { label: 'Track order', icon: Package, prompt: 'How do I track my order?' },
  { label: 'Return policy', icon: RotateCcw, prompt: 'What is your return policy?' },
  { label: 'Help', icon: HelpCircle, prompt: 'What can you help me with?' },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Detect if the user is searching for products */
function extractProductSearchQuery(text) {
  const lower = text.toLowerCase()
  const searchTriggers = [
    'show me', 'search', 'find', 'looking for', 'buy', 'best',
    'recommend', 'suggest', 'laptop', 'phone', 'headphone', 'camera',
    'watch', 'monitor', 'gaming', 'smartphone', 'accessori',
  ]
  if (!searchTriggers.some(t => lower.includes(t))) return null

  // Strip common filler words to get a cleaner search query
  let query = text
    .replace(/\b(show me|search for|find me|looking for|i want|can you|please|some|the|best|good|nice|any|a)\b/gi, '')
    .replace(/[?!.,]/g, '')
    .trim()

  return query.length > 1 ? query : null
}

/** Parse inline markdown: **bold**, *italic*, [link](url), `code` */
function parseInline(text) {
  // Split by bold, italic, links, code
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|`[^`]+`)/)
  return tokens.map((seg, si) => {
    if (seg.startsWith('**') && seg.endsWith('**')) {
      return <strong key={si} className="font-semibold text-foreground/90">{seg.slice(2, -2)}</strong>
    }
    if (seg.startsWith('*') && seg.endsWith('*') && !seg.startsWith('**')) {
      return <em key={si} className="text-foreground/80 italic">{seg.slice(1, -1)}</em>
    }
    if (seg.startsWith('`') && seg.endsWith('`')) {
      return <code key={si} className="bg-primary/10 text-primary px-1.5 py-0.5 rounded-md text-[13px] font-mono border border-primary/20">{seg.slice(1, -1)}</code>
    }
    // Markdown link: [text](url)
    const linkMatch = seg.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (linkMatch) {
      return (
        <Link key={si} href={linkMatch[2]} className="text-primary hover:text-primary/80 font-medium hover:underline underline-offset-2 transition-colors">
          {linkMatch[1]}
        </Link>
      )
    }
    return seg
  })
}

/** Render markdown text: headings, bold, italic, links, bullet lists, line breaks */
function renderMarkdown(text) {
  if (!text) return null
  return text.split('\n').map((line, li) => {
    // Headings
    const isHeading = /^(#{1,3})\s+(.*)$/.exec(line)
    if (isHeading) {
      const level = isHeading[1].length
      const Element = `h${level}`
      const sizeClasses = level === 1 ? 'text-lg font-bold mt-3 mb-1.5' : level === 2 ? 'text-base font-bold mt-2.5 mb-1' : 'text-[15px] font-semibold mt-2 mb-1'
      return React.createElement(Element, { key: li, className: `${sizeClasses} text-foreground/95` }, parseInline(isHeading[2]))
    }

    // Numbered lists
    const isNumbered = /^[\s]*(\d+\.)\s/.exec(line)
    if (isNumbered) {
      const cleanLine = line.replace(/^[\s]*\d+\.\s/, '')
      const parts = parseInline(cleanLine)
      return (
        <div key={li} className="flex items-start gap-2.5 ml-1 mb-2 mt-1">
          <span className="text-primary/80 font-semibold text-[13px] mt-[1px] min-w-[14px]">{isNumbered[1]}</span>
          <span className="flex-1 text-foreground/90">{parts}</span>
        </div>
      )
    }

    // Bullet points
    const isBullet = /^[\s]*[-•*]\s/.test(line)
    if (isBullet) {
      const cleanLine = line.replace(/^[\s]*[-•*]\s/, '')
      const parts = parseInline(cleanLine)
      return (
        <div key={li} className="flex items-start gap-2.5 ml-1 mb-2 mt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-primary/70 mt-[8px] flex-shrink-0" />
          <span className="flex-1 text-foreground/90">{parts}</span>
        </div>
      )
    }

    // Empty lines (spacing)
    if (line.trim() === '') {
      return <div key={li} className="h-3" />
    }

    // Standard paragraph
    return (
      <p key={li} className="mb-2 last:mb-0 text-foreground/90 leading-[1.65]">
        {parseInline(line)}
      </p>
    )
  })
}


// ─── Component ───────────────────────────────────────────────────────────────

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hey! I'm **Marty**, your personal tech advisor at ElectroMart. 🚀\n\nHow can I help you today?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [suggestedProducts, setSuggestedProducts] = useState([])
  const [hasNewMessage, setHasNewMessage] = useState(false)
  const scrollAreaRef = useRef(null)
  const inputRef = useRef(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    const el = scrollAreaRef.current
    if (el) {
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight
      })
    }
  }, [messages, isTyping, suggestedProducts])

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [isOpen])

  // Badge indicator for closed chat
  useEffect(() => {
    if (!isOpen && messages.length > 1) {
      setHasNewMessage(true)
    }
  }, [messages.length])

  const clearChat = useCallback(() => {
    setMessages([
      {
        role: 'assistant',
        content: "Chat cleared! 🧹 How can I help you?",
        timestamp: new Date(),
      },
    ])
    setSuggestedProducts([])
  }, [])

  const handleSendMessage = async (messageText) => {
    const text = typeof messageText === 'string' ? messageText : input
    if (!text.trim() || isTyping) return

    const userMessage = {
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    }

    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInput('')
    setIsTyping(true)
    setSuggestedProducts([])

    try {
      // ── Product search (runs in parallel with AI call) ──
      const searchQuery = extractProductSearchQuery(text)
      let productSearchPromise = null
      if (searchQuery) {
        productSearchPromise = productsAPI
          .getAll({ search: searchQuery, pageSize: 4 })
          .then(res => {
            const list = res?.data?.products || res?.products || (Array.isArray(res?.data) ? res.data : [])
            if (list.length > 0) setSuggestedProducts(list.slice(0, 3))
          })
          .catch(() => {}) // swallow product search errors silently
      }

      // ── Chat API call (server-side proxy with smart fallback) ──
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages }),
      })

      // Wait for product search to finish too
      if (productSearchPromise) await productSearchPromise

      if (!response.ok) {
        throw new Error(`API ${response.status}`)
      }

      const data = await response.json()

      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: data.response, timestamp: new Date() },
      ])
    } catch (error) {
      console.error('[Chatbot] Error:', error)

      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: "Sorry, I'm having a moment. Please try again! 🔧", timestamp: new Date() },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    handleSendMessage(input)
  }

  const handleQuickAction = (prompt) => {
    setInput('')
    handleSendMessage(prompt)
  }

  const showQuickActions = messages.length <= 1

  return (
    <div className="fixed bottom-6 right-6 z-[100] pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            style={{ transformOrigin: 'bottom right' }}
            className="pointer-events-auto absolute bottom-20 right-0 w-[420px] max-w-[calc(100vw-2rem)] h-[620px] max-h-[calc(100vh-8rem)] flex flex-col rounded-3xl overflow-hidden border border-border shadow-[var(--shadow-xl)] bg-card text-foreground backdrop-blur-2xl transition-colors duration-300"
          >

            {/* ── Header ── */}
            <div className="relative p-5 border-b border-border bg-card flex items-center justify-between flex-shrink-0">
              {/* Decorative gradient bar */}
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-glow">
                  <Sparkles className="w-6 h-6 text-white" fill="currentColor" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-foreground tracking-tight leading-tight">
                    Marty
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                    </span>
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
                      AI Assistant
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full w-8 h-8 hover:bg-muted text-muted-foreground hover:text-foreground"
                  onClick={clearChat}
                  title="Clear chat"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full w-8 h-8 hover:bg-muted text-muted-foreground hover:text-foreground"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* ── Chat Body ── */}
            <div
              ref={scrollAreaRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth hide-scrollbar bg-background/50"
            >
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25, delay: i === messages.length - 1 ? 0.05 : 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Assistant avatar */}
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center mr-2.5 mt-1 flex-shrink-0 shadow-sm">
                      <Zap className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}

                  <div
                    className={`
                      max-w-[83%] px-4 py-3.5 text-[14px] leading-[1.65] shadow-sm transform-gpu safe-area-padding
                      ${msg.role === 'user'
                        ? 'bg-gradient-to-br from-primary to-primary/90 text-white rounded-2xl rounded-br-[4px] shadow-primary/10 font-medium'
                        : 'bg-card border border-border/50 text-foreground rounded-2xl rounded-bl-[4px] ring-1 ring-black/5 dark:ring-white/5 backdrop-blur-sm'
                      }
                    `}
                  >
                    {renderMarkdown(msg.content)}
                  </div>

                  {/* User avatar */}
                  {msg.role === 'user' && (
                    <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center ml-2.5 mt-1 flex-shrink-0 border border-border">
                      <User className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Quick action chips (shown only at start) */}
              {showQuickActions && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-wrap gap-2 pt-2"
                >
                  {QUICK_ACTIONS.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => handleQuickAction(action.prompt)}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-card border border-border hover:border-primary/40 hover:bg-primary/5 text-xs font-semibold text-muted-foreground hover:text-primary transition-all duration-200"
                    >
                      <action.icon className="w-3.5 h-3.5" />
                      {action.label}
                    </button>
                  ))}
                </motion.div>
              )}

              {/* Product suggestions */}
              {suggestedProducts.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="ml-9 p-3 bg-primary/[0.04] border border-primary/15 rounded-2xl space-y-2"
                >
                  <div className="flex items-center gap-2 px-1">
                    <ShoppingBag className="w-3 h-3 text-primary" />
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
                      Matching Products
                    </span>
                  </div>
                  {suggestedProducts.map((p) => (
                    <Link
                      href={`/product/${p.id}`}
                      key={p.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-card/80 border border-border/60 hover:border-primary/30 transition-all group"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="w-11 h-11 rounded-lg bg-muted flex-shrink-0 relative overflow-hidden border border-border/40">
                        <Image
                          src={p.imageUrl || '/placeholder.jpg'}
                          alt={p.name}
                          fill
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-bold text-foreground truncate group-hover:text-primary transition-colors">
                          {p.name}
                        </p>
                        <p className="text-[11px] font-bold text-primary">
                          {formatCurrency(p.price)}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
                    </Link>
                  ))}
                </motion.div>
              )}

              {/* Typing indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start"
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center mr-2.5 mt-1 flex-shrink-0 shadow-sm">
                    <Zap className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="bg-muted/40 border border-border/60 px-4 py-3 rounded-2xl rounded-bl-lg">
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          animate={{ y: [0, -4, 0] }}
                          transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15, ease: 'easeInOut' }}
                          className="w-[6px] h-[6px] rounded-full bg-primary/60"
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* ── Input Footer ── */}
            <div className="p-4 border-t border-border bg-card flex-shrink-0">
              <form onSubmit={handleSubmit} className="relative flex items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message…"
                  disabled={isTyping}
                  className="w-full h-12 pl-5 pr-14 rounded-2xl bg-muted/30 border border-border text-foreground text-[13.5px] placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="absolute right-1.5 w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  {isTyping ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>

              <p className="text-center text-[9px] font-semibold text-muted-foreground/40 uppercase tracking-widest mt-2.5">
                Powered by Gemini AI
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating Toggle Button ── */}
      <motion.button
        className="pointer-events-auto w-[60px] h-[60px] rounded-2xl bg-gradient-to-tr from-primary to-accent text-white shadow-[0_8px_32px_rgba(0,0,0,0.25)] flex items-center justify-center group relative overflow-hidden"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => {
          setIsOpen(!isOpen)
          setHasNewMessage(false)
        }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
              transition={{ duration: 0.2 }}
            >
              <X className="w-7 h-7" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ opacity: 0, rotate: 90, scale: 0.5 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -90, scale: 0.5 }}
              transition={{ duration: 0.2 }}
            >
              <MessageCircle className="w-7 h-7" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Notification dot */}
        {!isOpen && hasNewMessage && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-card shadow-md animate-pulse" />
        )}

        {/* Hover glow */}
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
      </motion.button>
    </div>
  )
}

export default Chatbot
