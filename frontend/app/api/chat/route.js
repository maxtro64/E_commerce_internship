import { NextResponse } from 'next/server'

// ─── Fallback response engine ────────────────────────────────────────────────
// When the Gemini API key is invalid or unavailable, Marty still gives
// useful, contextual answers using pattern-matched responses.

const FALLBACK_RESPONSES = {
  greeting: [
    "Hey there! 👋 Welcome to **ElectroMart**. I can help you find products, check policies, or navigate the store. What are you looking for?",
    "Hi! I'm **Marty**, your ElectroMart assistant. Ask me about products, shipping, returns, or anything else! 🚀",
  ],
  products: [
    "Great choice! 🛍️ You can browse all our products on the **[Products page](/products)**. Use the filters on the left to narrow by category, price, or rating. Need help picking something specific?",
    "We have a fantastic selection! Head over to our **[Products page](/products)** to explore laptops, phones, headphones, and more. Want me to help narrow it down?",
  ],
  laptops: [
    "We have an amazing range of laptops! 💻 Check out our **[Laptops collection](/products?category=Laptops)**. Whether you need a powerhouse for work or a slim ultrabook for travel, we've got you covered. What's your budget range?",
  ],
  phones: [
    "Looking for a new phone? 📱 Browse our **[Smartphones collection](/products?category=Smartphones)**. From flagship to mid-range, every device we carry is premium quality.",
  ],
  headphones: [
    "Great taste! 🎧 Check out our **[Headphones collection](/products?category=Headphones)**. We carry noise-cancelling, wireless, and studio-grade options.",
  ],
  shipping: [
    "Here's the scoop on shipping! 🚚\n\n- **Free shipping** on all orders over **$50**\n- Standard delivery: **3-5 business days**\n- Express delivery available at checkout\n- All orders are tracked — you'll get updates via email",
  ],
  returns: [
    "We make returns easy! ♻️\n\n- **30-day** hassle-free return policy\n- Items must be in original condition\n- **No questions asked** — we trust our customers\n- Refunds processed within **5-7 business days**\n\nStart a return from your **[Dashboard](/dashboard)**.",
  ],
  order: [
    "To track your order: 📦\n\n1. Go to your **[Dashboard → My Orders](/dashboard)**\n2. Click on the order you want to track\n3. You'll see real-time status updates\n\nIf you're having issues, reach out via our **[Contact page](/contact)**.",
  ],
  payment: [
    "We accept all major payment methods! 💳\n\n- **Credit/Debit cards** (Visa, Mastercard, Amex)\n- **Razorpay** for seamless checkout\n- All payments are **encrypted** with bank-grade security\n- Your payment info is never stored on our servers",
  ],
  help: [
    "Here's what I can help you with! ✨\n\n- 🛍️ **Find products** — search by category or type\n- 📦 **Track orders** — check delivery status\n- ♻️ **Returns** — our 30-day return policy\n- 🚚 **Shipping** — free over $50\n- 💳 **Payments** — secure checkout info\n- 📞 **Support** — connect with our team\n\nJust ask away!",
  ],
  support: [
    "Need human help? No worries! 📞\n\n- Visit our **[Contact page](/contact)**\n- Email: **support@electromart.com**\n- Phone: **+1 (555) 123-4567**\n- We're available **24/7**",
  ],
  cart: [
    "Your cart is just one click away! 🛒 Click the **cart icon** in the top-right corner of the page to view your items. Ready to checkout? We offer free shipping on orders over $50!",
  ],
  default: [
    "That's a great question! While I'm not 100% sure about that, I'd suggest checking our **[Products page](/products)** or reaching out to our **[Support team](/contact)** for a detailed answer. They're available 24/7! 😊",
    "Hmm, I want to give you the best answer! For that specific request, our **[Support team](/contact)** would be able to help you right away. Is there anything else I can help with?",
    "I appreciate the question! Let me point you in the right direction — check our **[FAQ](/faq)** or **[Contact](/contact)** page for more details. Anything else on your mind? 🤔",
  ],
}

function getPatternKey(text) {
  const lower = text.toLowerCase()

  if (/\b(hi|hello|hey|good morning|good evening|sup|yo)\b/.test(lower)) return 'greeting'
  if (/\b(laptop|macbook|notebook|ultrabook|chromebook)\b/.test(lower)) return 'laptops'
  if (/\b(phone|smartphone|iphone|android|samsung|pixel|mobile)\b/.test(lower)) return 'phones'
  if (/\b(headphone|earphone|earbud|airpod|audio|speaker)\b/.test(lower)) return 'headphones'
  if (/\b(ship|deliver|shipping|delivery|how long|when.*arrive)\b/.test(lower)) return 'shipping'
  if (/\b(return|refund|exchange|send back|money back)\b/.test(lower)) return 'returns'
  if (/\b(order|track|where.*my|status|package)\b/.test(lower)) return 'order'
  if (/\b(pay|payment|card|checkout|razorpay|secure)\b/.test(lower)) return 'payment'
  if (/\b(help|what can you|how do|assist|support|contact)\b/.test(lower)) return 'help'
  if (/\b(cart|bag|basket|add to)\b/.test(lower)) return 'cart'
  if (/\b(product|browse|shop|buy|find|show|search|recommend|suggest|best|good)\b/.test(lower)) return 'products'

  return 'default'
}

function getFallbackResponse(userMessage) {
  const key = getPatternKey(userMessage)
  const options = FALLBACK_RESPONSES[key]
  return options[Math.floor(Math.random() * options.length)]
}

// ─── Gemini API Configuration ────────────────────────────────────────────────

const SYSTEM_INSTRUCTION = `You are "Marty", the premium AI shopping assistant for ElectroMart — a high-end electronics e-commerce store.

Personality: Friendly, knowledgeable about tech, concise, premium-feeling.

Key facts you know:
• Free shipping on orders over $50
• 30-day hassle-free return policy
• Secure payments (bank-grade encryption)
• 24/7 customer support
• Categories: Laptops, Smartphones, Headphones, Smart Watches, Gaming Accessories, Cameras, Monitors, Computer Accessories

Rules:
1. Keep answers SHORT (2-4 sentences max). Use **bold** for emphasis.
2. When recommending products, ask about budget and use-case first.
3. Never invent product names or prices.
4. For order tracking, direct users to their Dashboard → My Orders page.
5. Use 1-2 relevant emojis per message, never more.
6. If unsure, suggest contacting support via the Contact page.`

const GEMINI_MODEL = 'gemini-2.0-flash'

// ─── Route Handler ───────────────────────────────────────────────────────────

export async function POST(request) {
  try {
    const { messages } = await request.json()

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 })
    }

    const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content || ''

    // ── Try Gemini API ──
    const apiKey = process.env.NEXT_PUBLIC_AI_API_KEY
    
    if (!apiKey) {
      console.warn('[Chat API] No API key configured, using fallback responses')
      return NextResponse.json({
        response: getFallbackResponse(lastUserMessage),
        source: 'fallback',
      })
    }

    // Build Gemini-compatible contents (skip welcome message at index 0)
    const geminiContents = messages
      .filter((_, i) => i > 0)
      .map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }))

    // Ensure conversation starts with a user message
    if (geminiContents.length === 0 || geminiContents[0].role !== 'user') {
      return NextResponse.json({
        response: getFallbackResponse(lastUserMessage),
        source: 'fallback',
      })
    }

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: geminiContents,
          generationConfig: {
            maxOutputTokens: 300,
            temperature: 0.75,
            topP: 0.9,
          },
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
          ],
        }),
      }
    )

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text()
      console.error(`[Chat API] Gemini error ${geminiResponse.status}:`, errorText)

      // Graceful fallback on any Gemini error
      return NextResponse.json({
        response: getFallbackResponse(lastUserMessage),
        source: 'fallback',
      })
    }

    const data = await geminiResponse.json()
    const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!aiText) {
      return NextResponse.json({
        response: getFallbackResponse(lastUserMessage),
        source: 'fallback',
      })
    }

    return NextResponse.json({
      response: aiText,
      source: 'gemini',
    })

  } catch (error) {
    console.error('[Chat API] Server error:', error)
    return NextResponse.json({
      response: "Sorry, I'm having a moment. Try again shortly! 🔧",
      source: 'error',
    })
  }
}
