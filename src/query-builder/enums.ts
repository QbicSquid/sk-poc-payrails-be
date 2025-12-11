export const SessionDiscardedReason = {
    SERVER_ERROR: "SERVER_ERROR",
    AGENT_ERROR: "AGENT_ERROR",
    USER_ACTION: "USER_ACTION",
    ADMIN_ACTION: "ADMIN_ACTION"
} as const;
export type SessionDiscardedReason = (typeof SessionDiscardedReason)[keyof typeof SessionDiscardedReason];
export const Initiator = {
    AI: "AI",
    USER: "USER"
} as const;
export type Initiator = (typeof Initiator)[keyof typeof Initiator];
export const ScenarioUIComponent = {
    AGENT: "AGENT",
    OBJECTIVE: "OBJECTIVE",
    NOTE: "NOTE"
} as const;
export type ScenarioUIComponent = (typeof ScenarioUIComponent)[keyof typeof ScenarioUIComponent];
export const EvalStatus = {
    SUBMITTED: "SUBMITTED",
    INCOMPLETE: "INCOMPLETE",
    READY: "READY",
    DISQUALIFIED: "DISQUALIFIED",
    EVALUATED: "EVALUATED",
    SYNCED: "SYNCED"
} as const;
export type EvalStatus = (typeof EvalStatus)[keyof typeof EvalStatus];
export const InvitationResponseAction = {
    ACCEPTED: "ACCEPTED",
    DECLINED: "DECLINED"
} as const;
export type InvitationResponseAction = (typeof InvitationResponseAction)[keyof typeof InvitationResponseAction];
export const Status = {
    PENDING: "PENDING",
    COMPLETED: "COMPLETED",
    FAILED: "FAILED"
} as const;
export type Status = (typeof Status)[keyof typeof Status];
export const ScenarioType = {
    DEFAULT: "DEFAULT",
    NOTES: "NOTES",
    UPLOADS: "UPLOADS",
    EMAIL_CONVERSATION: "EMAIL_CONVERSATION",
    CONDITIONAL_CHAT: "CONDITIONAL_CHAT",
    VOICE_CHAT: "VOICE_CHAT",
    CHAT: "CHAT",
    EMAIL: "EMAIL",
    EMAIL_TRIAGE: "EMAIL_TRIAGE",
    SPEECH_EVAL: "SPEECH_EVAL",
    LEAD_GEN: "LEAD_GEN"
} as const;
export type ScenarioType = (typeof ScenarioType)[keyof typeof ScenarioType];
export const ContentType = {
    CHAT: "CHAT",
    EMAIL: "EMAIL",
    VOICE: "VOICE",
    NOTE: "NOTE",
    UPLOAD: "UPLOAD",
    TRIAGE: "TRIAGE",
    SPEECH_EVAL: "SPEECH_EVAL",
    LEAD_GEN: "LEAD_GEN"
} as const;
export type ContentType = (typeof ContentType)[keyof typeof ContentType];
export const CampaignStatus = {
    COMPLETED: "COMPLETED",
    IN_PROGRESS: "IN_PROGRESS",
    PAUSED: "PAUSED"
} as const;
export type CampaignStatus = (typeof CampaignStatus)[keyof typeof CampaignStatus];
export const GroupRole = {
    ADMIN: "ADMIN",
    EDITOR: "EDITOR",
    VIEWER: "VIEWER"
} as const;
export type GroupRole = (typeof GroupRole)[keyof typeof GroupRole];
export const EmailTriageResponseType = {
    REPLY_AS_CLIENT: "REPLY_AS_CLIENT",
    REPLY_AS_MYSELF: "REPLY_AS_MYSELF",
    FOLLOW_UP_WITH_CLIENT: "FOLLOW_UP_WITH_CLIENT",
    IGNORE: "IGNORE",
    REPLY_IMMEDIATELY: "REPLY_IMMEDIATELY",
    REPLY_LATER: "REPLY_LATER",
    DELEGATE_ESCALATE: "DELEGATE_ESCALATE",
    ARCHIVE_IGNORE: "ARCHIVE_IGNORE"
} as const;
export type EmailTriageResponseType = (typeof EmailTriageResponseType)[keyof typeof EmailTriageResponseType];
export const UserPlatform = {
    HIREDNOW: "HIREDNOW",
    PHOENIX: "PHOENIX"
} as const;
export type UserPlatform = (typeof UserPlatform)[keyof typeof UserPlatform];
export const UserRole = {
    CANDIDATE: "CANDIDATE",
    EMPLOYER: "EMPLOYER",
    SUPER_ADMIN: "SUPER_ADMIN"
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];
export const GroupPlan = {
    FREE: "FREE",
    PRO: "PRO"
} as const;
export type GroupPlan = (typeof GroupPlan)[keyof typeof GroupPlan];
export const EvalTriggerBasis = {
    ROLE_SUBMISSION: "ROLE_SUBMISSION",
    SESSION_COMPLETION: "SESSION_COMPLETION"
} as const;
export type EvalTriggerBasis = (typeof EvalTriggerBasis)[keyof typeof EvalTriggerBasis];
