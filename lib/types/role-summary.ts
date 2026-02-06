/**
 * LLM output / DB profile_summary_json shape.
 * Stored as jsonb; user confirms before save. profileInput is not stored.
 */
export type ProfileSummaryJson = {
  profile_summary: string
  tags?: string[]
  style_dna?: string
  boundaries?: string
  thread_state?: string | Record<string, unknown>
}
