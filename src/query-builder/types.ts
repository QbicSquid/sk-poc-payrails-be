import type { ColumnType } from "kysely";
export type Generated<T> = T extends ColumnType<infer S, infer I, infer U>
  ? ColumnType<S, I | undefined, U>
  : ColumnType<T, T | undefined, T>;
export type Timestamp = ColumnType<Date, Date | string, Date | string>;

import type { SessionDiscardedReason, Initiator, ScenarioUIComponent, EvalStatus, InvitationResponseAction, Status, ScenarioType, ContentType, CampaignStatus, GroupRole, EmailTriageResponseType, UserPlatform, UserRole, GroupPlan, EvalTriggerBasis } from "./enums";

export type ApiCatalog = {
    id: string;
    name: string;
    createdAt: Generated<Timestamp>;
    version: string;
    endpoint: string;
    scenarioType: ScenarioType;
};
export type Campaign = {
    id: string;
    createdAt: Generated<Timestamp>;
    createdById: string;
    status: CampaignStatus;
    roleId: string;
    description: string;
    name: string;
    displayName: Generated<string>;
    groupId: string | null;
    updatedAt: Timestamp;
    durationHours: Generated<number>;
    isEvalEnabled: Generated<boolean>;
    isValidateCandidates: Generated<boolean>;
    isResultsPostToATS: Generated<boolean>;
    maxApplications: Generated<number>;
    reapplyCooldownDays: number | null;
    evalTriggerBasis: Generated<EvalTriggerBasis>;
    isRoleSubmittable: Generated<boolean>;
    evalPipelineVersion: Generated<number>;
};
export type CampaignRecommendationRule = {
    id: string;
    campaignId: string | null;
    recommendationLogic: unknown;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
};
export type CampaignResults = {
    id: string;
    campaign_id: string;
    user_id: string;
    email: string;
    recommendation: string;
    demonstrated_proficiency: number;
    ai_flag: string | null;
    session_id_one: string | null;
    created_at: Generated<Timestamp>;
    updated_at: Generated<Timestamp>;
    application_no: Generated<number>;
    order_index: Generated<number>;
    additional_scores: unknown | null;
};
export type CampaignScoreDetails = {
    id: string;
    campaign_results_id: string;
    email: string;
    scenario: string;
    scenario_type: string;
    session_id: string;
    score: number;
    session_details: unknown;
    feedback: unknown | null;
    created_at: Generated<Timestamp>;
    updated_at: Generated<Timestamp>;
    order_index: Generated<number>;
    additional_scores: unknown | null;
};
export type Company = {
    id: string;
    createdAt: Generated<Timestamp>;
    name: string;
};
export type EmailLibrary = {
    id: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    name: string;
    body: string;
    subject: string;
    instructionId: number;
    isRemoved: Generated<boolean>;
};
export type ExternalApiConfig = {
    id: string;
    createdAt: Generated<Timestamp>;
    companyId: string;
    apiKey: string;
};
export type FinetuneModel = {
    id: string;
    name: string;
    createdAt: Generated<Timestamp>;
    openAIModelID: string | null;
    fineTuneId: string | null;
    syntheticDataId: string;
    updatedAt: Timestamp;
    status: Generated<Status>;
    createdById: string;
};
export type Group = {
    id: string;
    name: string;
    createdAt: Generated<Timestamp>;
    companyId: string;
    updatedAt: Timestamp;
    plan: Generated<GroupPlan>;
};
export type Instruction = {
    instruction: string | null;
    rubrics: string | null;
    createdAt: Generated<Timestamp>;
    instructionId: Generated<number>;
    scenarioId: string;
    isActivated: Generated<boolean>;
    isFineTune: Generated<boolean>;
    relatedUIComponents: Generated<ScenarioUIComponent[]>;
    isBannerRequired: Generated<boolean>;
    bannerContent: string | null;
    bannerHeading: string | null;
    stepSize: number | null;
    subject: string | null;
    triageActions: unknown[];
};
export type Invitation = {
    id: string;
    token: Generated<string>;
    createdAt: Generated<Timestamp>;
    createdById: string;
    isActive: Generated<boolean>;
    roleId: string;
    campaignId: string;
};
export type InvitationResonse = {
    id: string;
    userId: string;
    createdAt: Generated<Timestamp>;
    inviteId: string;
    action: InvitationResponseAction;
};
export type LeadGenLibrary = {
    id: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    name: string;
    companyDescription: string;
    targetCustomerDescription: string;
    exampleTargetCustomers: unknown;
    additionalConsiderations: string;
    leadAssessmentFactors: string;
    numberOfLeadsExpected: number;
    scoreCutoff: number;
    introductoryText: string;
    instructionId: number;
};
export type MLConfig = {
    id: string;
    name: Generated<string>;
    /**
     * @deprecated These columns are deprecated and should not be used for new scenarios.
     */
    actorModelName: Generated<string>;
    /**
     * @deprecated These columns are deprecated and should not be used for new scenarios.
     */
    critiqueModelName: Generated<string>;
    /**
     * @deprecated These columns are deprecated and should not be used for new scenarios.
     */
    actorPrompt: string | null;
    /**
     * @deprecated These columns are deprecated and should not be used for new scenarios.
     */
    critquePrompt: string | null;
    /**
     * @deprecated These columns are deprecated and should not be used for new scenarios.
     */
    conditionPrompt: string | null;
    /**
     * @deprecated These columns are deprecated and should not be used for new scenarios.
     */
    emotionPrompt: string | null;
    voiceAgent: Generated<unknown>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    deletedAt: Timestamp | null;
};
export type MLConfigsOnScenarios = {
    id: string;
    scenarioId: string;
    mlConfigId: string;
    isActivated: Generated<boolean>;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
};
export type PendingCompanyUser = {
    id: string;
    createdAt: Generated<Timestamp>;
    email: string;
    groupId: string;
    groupRole: GroupRole;
    updatedAt: Timestamp;
    isDeclined: Generated<boolean>;
};
export type PendingResponse = {
    id: string;
    inviteToken: string;
    email: string;
    createdAt: Generated<Timestamp>;
    metadata: unknown | null;
};
export type Role = {
    roleId: string;
    phoenixLadderId: number | null;
    companyId: string;
    createdAt: Generated<Timestamp>;
    name: string;
    description: string | null;
    cardDescription: Generated<string>;
    roleImageKey: Generated<string>;
    sampleEmployerlogos: Generated<string[]>;
    sectorId: string | null;
    tags: Generated<string[]>;
    instructions: Generated<string>;
    skills: Generated<unknown[]>;
    managedBy: Generated<UserRole>;
    platform: Generated<UserPlatform>;
};
export type RolesOnGroups = {
    id: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    roleId: string;
    groupId: string;
};
export type RolesOnScenarios = {
    roleId: string;
    scenarioId: string;
    assignedAt: Generated<Timestamp>;
    id: Generated<string>;
};
export type Scenario = {
    id: string;
    name: string;
    createdAt: Generated<Timestamp>;
    roleId: string | null;
    description: Generated<string>;
    scenarioImageKey: Generated<string>;
    shortDescription: Generated<string>;
    initialMessage: Generated<string>;
    initiatedBy: Generated<Initiator>;
    tags: Generated<string[]>;
    type: Generated<ScenarioType>;
    endpointId: string | null;
    maxDurationMins: Generated<number>;
    maxAttemptCount: Generated<number>;
    orderIndex: Generated<number>;
    agent: unknown | null;
    createdById: string | null;
};
export type ScenariosOnGroups = {
    id: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    scenarioId: string;
    groupId: string;
};
export type Sector = {
    id: string;
    name: string;
    createdAt: Generated<Timestamp>;
};
export type Session = {
    userId: string;
    id: string;
    createdAt: Generated<Timestamp>;
    timedOut: Timestamp | null;
    scenarioId: string;
    rolesOnScenariosId: string | null;
    isCompleted: Generated<boolean>;
    usersOnRolesId: string | null;
    discardedReason: SessionDiscardedReason | null;
};
export type SessionResponse = {
    id: string;
    sessionId: string;
    contentType: ContentType;
    content: unknown;
    isFromAgent: boolean;
    createdAt: Generated<Timestamp>;
    metadata: unknown | null;
};
export type SpeechInput = {
    id: string;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp;
    name: string;
    statement: string;
    instructionId: number;
};
export type SyntheticData = {
    id: string;
    name: string;
    prompt: string;
    context: string;
    initCount: number;
    createdAt: Generated<Timestamp>;
    createdById: string;
    aiRole: string;
    userRole: string;
    status: Generated<Status>;
    syntheticData: unknown | null;
    inferrenceData: unknown | null;
    updatedAt: Timestamp;
};
export type UploadQuestion = {
    id: string;
    statement: string;
    createdAt: Generated<Timestamp>;
    instructionId: number;
};
export type User = {
    id: string;
    name: string;
    email: string;
    city: string | null;
    country: string | null;
    postalCode: string | null;
    createdAt: Generated<Timestamp>;
    updatedAt: Timestamp | null;
    platform: Generated<UserPlatform>;
    role: Generated<UserRole>;
};
export type UserCompanyIntention = {
    id: string;
    createdAt: Generated<Timestamp>;
    updateAt: Timestamp;
    userId: string;
    companyName: string | null;
};
export type UsersOnGroups = {
    id: string;
    createdAt: Generated<Timestamp>;
    userId: string;
    groupId: string;
    groupRole: GroupRole;
    isActive: Generated<boolean>;
    updatedAt: Timestamp;
};
export type UsersOnRoles = {
    id: string;
    userId: string;
    roleId: string;
    assignedAt: Generated<Timestamp>;
    completedAt: Timestamp | null;
    expiredAt: Timestamp | null;
    expiresAt: Timestamp | null;
    isRoleExpirationChanged: Generated<boolean>;
    campaignId: string;
    invitationId: string;
    evalStatus: Generated<EvalStatus>;
    applicationNo: Generated<number>;
    metadata: unknown | null;
};
export type DB = {
    ApiCatalog: ApiCatalog;
    Campaign: Campaign;
    CampaignRecommendationRule: CampaignRecommendationRule;
    CampaignResults: CampaignResults;
    CampaignScoreDetails: CampaignScoreDetails;
    Company: Company;
    EmailLibrary: EmailLibrary;
    ExternalApiConfig: ExternalApiConfig;
    FinetuneModel: FinetuneModel;
    Group: Group;
    Instruction: Instruction;
    Invitation: Invitation;
    InvitationResonse: InvitationResonse;
    LeadGenLibrary: LeadGenLibrary;
    MLConfig: MLConfig;
    MLConfigsOnScenarios: MLConfigsOnScenarios;
    PendingCompanyUser: PendingCompanyUser;
    PendingResponse: PendingResponse;
    Role: Role;
    RolesOnGroups: RolesOnGroups;
    RolesOnScenarios: RolesOnScenarios;
    Scenario: Scenario;
    ScenariosOnGroups: ScenariosOnGroups;
    Sector: Sector;
    Session: Session;
    SessionResponse: SessionResponse;
    SpeechInput: SpeechInput;
    SyntheticData: SyntheticData;
    UploadQuestion: UploadQuestion;
    User: User;
    UserCompanyIntention: UserCompanyIntention;
    UsersOnGroups: UsersOnGroups;
    UsersOnRoles: UsersOnRoles;
};
