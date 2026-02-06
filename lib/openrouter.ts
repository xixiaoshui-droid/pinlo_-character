/**
 * OpenRouter client — server-only. Do not import in client components.
 * Uses OPENROUTER_API_KEY and OPENROUTER_MODEL from env.
 */

import type { ProfileSummaryJson } from '@/lib/types/role-summary'

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'

const SYSTEM_PROMPT = `You are a summarizer. Output only valid JSON, no markdown or explanation.
Schema: { "profile_summary": string (required), "tags": string[], "style_dna": string, "boundaries": string, "thread_state": string }.
Generate a structured summary from the user's profile/context. Use the exact keys above.`

function stripMarkdownCodeBlock(raw: string): string {
  const trimmed = raw.trim()
  if (trimmed.startsWith('```')) {
    const firstNewline = trimmed.indexOf('\n')
    const lastBackticks = trimmed.lastIndexOf('```')
    if (firstNewline !== -1 && lastBackticks > firstNewline) {
      return trimmed.slice(firstNewline + 1, lastBackticks).trim()
    }
  }
  return trimmed
}

export async function summarizeProfileInput(profileInput: string): Promise<ProfileSummaryJson> {
  const apiKey = process.env.OPENROUTER_API_KEY
  const model = process.env.OPENROUTER_MODEL
  if (!apiKey) throw new Error('OPENROUTER_API_KEY is not set')
  if (!model) throw new Error('OPENROUTER_MODEL is not set')

  const res = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Generate a structured summary from the following profile/context. Output only the JSON object.\n\n${profileInput}`,
        },
      ],
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`OpenRouter error: ${res.status} ${text}`)
  }

  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('OpenRouter: empty response')

  const raw = stripMarkdownCodeBlock(content)
  const parsed = JSON.parse(raw) as unknown
  if (typeof parsed !== 'object' || parsed === null || !('profile_summary' in parsed)) {
    throw new Error('OpenRouter: invalid JSON shape')
  }
  return parsed as ProfileSummaryJson
}
