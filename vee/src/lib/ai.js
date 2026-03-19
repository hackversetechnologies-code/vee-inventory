// ── Gemini AI Integration ──
// Free tier: https://aistudio.google.com/app/apikey
// Fallback: Claude API (if configured)

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

export async function askGemini(prompt, context = '') {
  if (!GEMINI_KEY || GEMINI_KEY === 'your-gemini-api-key-here') {
    return getFallbackResponse(prompt, context)
  }

  try {
    const res = await fetch(`${GEMINI_URL}?key=${GEMINI_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are VEE, an intelligent inventory management AI assistant. You are helpful, concise, and data-driven. You analyze inventory data and give actionable business insights.

BUSINESS CONTEXT:
${context}

USER QUESTION: ${prompt}

Respond in clear, professional language. Be specific and actionable. Use bullet points when listing multiple items. Keep responses under 300 words unless the user asks for detail.`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 600,
        }
      })
    })

    const data = await res.json()
    if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
      return data.candidates[0].content.parts[0].text
    }
    throw new Error('Invalid response')
  } catch (err) {
    console.error('Gemini error:', err)
    return getFallbackResponse(prompt, context)
  }
}

function getFallbackResponse(prompt, context) {
  const q = prompt.toLowerCase()
  const lines = context.split('\n')
  const extract = (key) => {
    const line = lines.find(l => l.toLowerCase().includes(key.toLowerCase()))
    return line ? line.split(':').slice(1).join(':').trim() : null
  }

  if (q.includes('stock') || q.includes('reorder') || q.includes('low')) {
    return `Based on your inventory data:\n\n${extract('critical items') || 'Check your Alerts page for items needing reorder.'}\n\nRecommendation: Set up automatic reorder points for your top-selling items to prevent stockouts. Items below minimum level should be prioritized for immediate reorder.`
  }
  if (q.includes('profit') || q.includes('margin') || q.includes('revenue')) {
    return `Based on your business data:\n\n- Focus on high-margin products to maximize profitability\n- Review cost prices quarterly against market rates\n- Consider bundling slow-moving items with popular ones\n\nCheck the Analytics page for detailed profit breakdowns.`
  }
  if (q.includes('supplier') || q.includes('vendor')) {
    return `Supplier optimization tips:\n\n- Consolidate orders with top-rated suppliers for better pricing\n- Negotiate lead times for frequently reordered items\n- Consider dual-sourcing critical products to reduce risk\n\nYour Suppliers page shows current ratings and lead times.`
  }
  if (q.includes('forecast') || q.includes('predict')) {
    return `Inventory forecasting recommendations:\n\n- Analyze your last 90 days of sales velocity\n- Account for seasonal trends in your industry\n- Set reorder points at: (average daily usage × lead time) + safety stock\n\nConnect your Gemini API key in .env for AI-powered demand forecasting.`
  }

  return `I'm your VEE inventory assistant. I can help you with:\n\n- Stock level analysis and reorder recommendations\n- Profit margin and revenue insights\n- Supplier performance evaluation\n- Demand forecasting\n- Operational efficiency tips\n\nWhat would you like to know about your business?\n\n*Tip: Add your Gemini API key to .env for full AI capabilities.*`
}

export function buildInventoryContext(products, transactions, business) {
  const totalValue = products.reduce((s, p) => s + p.stock_quantity * p.selling_price, 0)
  const critical = products.filter(p => p.stock_quantity <= p.min_stock_level)
  const outOfStock = products.filter(p => p.stock_quantity === 0)
  const revenue = transactions.filter(t => t.type === 'sale').reduce((s, t) => s + t.total_amount, 0)

  return `
Business: ${business?.name || 'Unknown'} (${business?.type || 'retail'})
Currency: ${business?.currency || 'USD'}
Total Products: ${products.length}
Total Inventory Value: $${totalValue.toFixed(2)}
Out of Stock Items: ${outOfStock.length} (${outOfStock.map(p => p.name).join(', ')})
Critical Stock Items: ${critical.length} (${critical.map(p => `${p.name}: ${p.stock_quantity} left`).join(', ')})
Recent Revenue: $${revenue.toFixed(2)} from ${transactions.length} transactions
Top Products by Value: ${products.slice(0, 5).map(p => `${p.name}($${(p.stock_quantity * p.selling_price).toFixed(0)})`).join(', ')}
  `.trim()
}
