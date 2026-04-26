export type UserGoal = 'raise_funding' | 'find_partners' | 'find_customers';

export type TriggerType =
  | 'funding'
  | 'job_change'
  | 'product_launch'
  | 'hiring'
  | 'relevant_post'
  | 'company_news';

export type Priority = 'high' | 'medium' | 'low';
export type ActionStatus = 'pending' | 'done' | 'dismissed';

export type PipelineStage = 'outreach' | 'connected' | 'meeting' | 'diligence' | 'closed';
export type PipelineOutcome = 'committed' | 'passed' | null;

export interface Contact {
  id: string;
  name: string | null;
  role: string | null;
  company: string | null;
  raw_profile_text: string | null;
  structured_json: Record<string, unknown> | null;
  user_goal: UserGoal | null;
  goal_alignment_score: number | null;
  added_at: string;
  display_name: string | null;
  pipeline_stage: PipelineStage;
  pipeline_outcome: PipelineOutcome;
}

export interface Trigger {
  id: string;
  contact_id: string;
  trigger_type: TriggerType | null;
  trigger_text: string | null;
  severity: number | null;
  detected_at: string;
  surfaced: boolean;
}

export interface Action {
  id: string;
  contact_id: string;
  trigger_id: string | null;
  priority: Priority | null;
  why_matters: string | null;
  best_angle: string | null;
  suggested_message: string | null;
  model_used: string | null;
  status: ActionStatus;
  created_at: string;
}
