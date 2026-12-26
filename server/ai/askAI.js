
import { GoogleGenAI } from '@google/genai'

export async function askAI({ rules, data, schema }) {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('AI_KEY_MISSING')
    }

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    })

    const reply = await ai.interactions.create({
        model: process.env.GEMINI_MODEL,
        system_instruction: rules,
        input: JSON.stringify(data),
        response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema
        },
        store: false
    })

    return JSON.parse(reply.output_text)
}
