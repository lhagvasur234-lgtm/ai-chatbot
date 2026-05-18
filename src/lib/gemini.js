import { GoogleGenerativeAI } from '@google/generative-ai'

export async function sendMessage(apiKey, userMessage, history = []) {
  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

  const formattedHistory = history.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }))

  const chat = model.startChat({
    history: formattedHistory,
    generationConfig: {
      maxOutputTokens: 2048,
      temperature: 0.9,
    },
  })

  const result = await chat.sendMessage(userMessage)
  return result.response.text()
}
