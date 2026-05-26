import { applyProfanityPolicy } from '@/utils/profanityFilter';
import type { SafetyReport, SafetyReportReason } from '@/types';

export interface SubmitSafetyReportInput {
  reporterId: string;
  reportedUserId: string;
  sessionId: string | null;
  reason: SafetyReportReason;
  details?: string;
}

export interface BlockUserInput {
  blockerId: string;
  blockedUserId: string;
}

export interface ModerateChatMessageInput {
  text: string;
  mode?: 'block' | 'mask';
}

export interface ModerationDecision {
  accepted: boolean;
  text: string;
  reason?: 'blocked';
}

export interface SafetyRepository {
  saveSafetyReport(input: SubmitSafetyReportInput): Promise<SafetyReport>;
}

function createInMemorySafetyRepository(): SafetyRepository {
  const reports: SafetyReport[] = [];
  return {
    async saveSafetyReport(input) {
      const report: SafetyReport = {
        id: `report-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        reporterId: input.reporterId,
        reportedUserId: input.reportedUserId,
        sessionId: input.sessionId,
        reason: input.reason,
        details: input.details?.trim() || null,
        createdAt: new Date().toISOString(),
        status: 'open',
      };
      reports.push(report);
      return report;
    },
  };
}

export interface SafetyService {
  submitSafetyReport(input: SubmitSafetyReportInput): Promise<SafetyReport>;
  moderateChatMessage(input: ModerateChatMessageInput): ModerationDecision;
  blockUser(input: BlockUserInput): Promise<void>;
}

export function createSafetyService(repository: SafetyRepository): SafetyService {
  return {
    async submitSafetyReport(input) {
      return repository.saveSafetyReport(input);
    },
    moderateChatMessage(input) {
      const policy = applyProfanityPolicy(input.text, input.mode ?? 'mask');
      if (!policy.ok) {
        return { accepted: false, text: policy.text, reason: 'blocked' };
      }
      return { accepted: true, text: policy.text };
    },
    async blockUser(_input) {
      // Backend contract stub: matcher/backend enforcement lands in a later phase.
    },
  };
}

const safetyRepository = createInMemorySafetyRepository();

export const safetyService = createSafetyService(safetyRepository);
