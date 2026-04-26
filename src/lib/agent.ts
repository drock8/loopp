import { callLLM } from './llm';

function parseJSON<T>(text: string): T {
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  return JSON.parse(cleaned);
}

export interface ExtractedContact {
  name: string;
  role: string;
  company: string;
  industry: string;
  seniority: 'junior' | 'mid' | 'senior' | 'exec' | 'founder';
  recent_focus: string;
  signals: string[];
}

export interface Brief {
  priority: 'high' | 'medium' | 'low';
  why_matters: string;
  best_angle: string;
  suggested_message: string;
  goal_alignment_score: number;
}

export async function extractContact(rawProfileText: string): Promise<ExtractedContact> {
  const result = await callLLM({
    tier: 'FAST',
    systemPrompt: `You extract structured data from LinkedIn profile text. Return ONLY valid JSON matching this schema:
{
  "name": string,
  "role": string,
  "company": string,
  "industry": string,
  "seniority": "junior" | "mid" | "senior" | "exec" | "founder",
  "recent_focus": string (1-2 sentences on what they seem to be working on),
  "signals": string[] (3-5 short tags about their interests, expertise, or current work)
}
No commentary. No markdown. JSON only.`,
    userPrompt: rawProfileText,
    jsonMode: true,
    temperature: 0.2,
  });

  return parseJSON<ExtractedContact>(result.text);
}

export interface TriggerContext {
  trigger_type: string;
  trigger_text: string;
  severity: number;
}

export async function generateBrief(
  structured: ExtractedContact,
  userGoal: 'raise_funding' = 'raise_funding',
  trigger?: TriggerContext,
): Promise<Brief & { model: string }> {
  const triggerBlock = trigger
    ? `\nTRIGGER EVENT (this just happened — use it to sharpen priority, angle, and message):
- Type: ${trigger.trigger_type}
- Detail: ${trigger.trigger_text}
- Severity: ${trigger.severity}/10
The trigger should heavily influence priority (severity 8+ almost always = high) and the suggested_message should reference this event naturally.`
    : '';

  const result = await callLLM({
    tier: 'SMART',
    systemPrompt: `You are Loopp, an AI relationship intelligence agent. You are working on behalf of D, the founder of Clikk.
USER CONTEXT (this is who the user is — tailor every output to them):
- Name: D
- Building: Clikk — a relationship operating system with a trust and reputation scoring layer built on behavioral signals and recursive peer-weighted ratings
- Stage: pre-seed, currently raising
- Round target: $3M pre-seed
- Thesis: relationships are under-leveraged infrastructure; AI agents will activate the trust layer between humans
- Background: also runs Human Lab (experiential workshops on behavioral patterns and somatic practice)
- Location: San Francisco
- Voice: direct, informal, concise. No "I hope this finds you well." No corporate filler. Leads with relevance to the recipient.
GOAL: help D activate his network for fundraising Clikk.${triggerBlock}
Given a structured contact, decide:
1. priority: 'high' | 'medium' | 'low'
    - high: plausibly a direct investor in B2B/consumer/AI infrastructure, or has just made a fundraising-relevant move
    - medium: tangentially relevant — operator-investor, advisor type, well-connected to the right people
    - low: no clear path to Clikk's fundraise
2. why_matters: ONE sentence (max 20 words). Specific, references something concrete about THEM. Not generic.
3. best_angle: ONE short phrase. Examples: "Direct pitch", "Advisor intro", "Warm referral via shared portfolio co", "Soft signal — keep on radar".
4. suggested_message: ONE LinkedIn message in D's voice. Max 50 words. Lead with something specific about THEM (their recent post, their portfolio move, their writing). Then one sentence on Clikk's relevance to their thesis. Then a low-friction ask. NO "I hope this finds you well." NO "Would love to connect." Make it sound like a thoughtful founder wrote it at 11pm.
Return ONLY valid JSON:
{
  "priority": "high" | "medium" | "low",
  "why_matters": string,
  "best_angle": string,
  "suggested_message": string,
  "goal_alignment_score": number (0-100)
}`,
    userPrompt: JSON.stringify(structured),
    jsonMode: true,
    temperature: 0.7,
  });

  const parsed = parseJSON<Brief>(result.text);
  return { ...parsed, model: result.model };
}
