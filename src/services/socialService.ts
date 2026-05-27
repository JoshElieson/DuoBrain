import { mockBrainBuddies } from '@/data/mockBrainBuddies';
import { mockUsers } from '@/data/mockUsers';
import type { BrainBuddyRelationship, PartnerRating, User } from '@/types';

export interface SubmitPartnerRatingInput {
  sessionId: string;
  raterId: string;
  rateeId: string;
  score: number;
}

export interface AddBrainBuddyInput {
  userId: string;
  buddyUserId: string;
}

export interface RemoveBrainBuddyInput {
  userId: string;
  buddyUserId: string;
}

export interface SocialRepository {
  listBrainBuddies(userId: string): Promise<BrainBuddyRelationship[]>;
  addBrainBuddy(input: AddBrainBuddyInput): Promise<BrainBuddyRelationship>;
  removeBrainBuddy(input: RemoveBrainBuddyInput): Promise<boolean>;
  savePartnerRating(input: SubmitPartnerRatingInput): Promise<PartnerRating>;
}

function createInMemorySocialRepository(): SocialRepository {
  const brainBuddies: BrainBuddyRelationship[] = [...mockBrainBuddies];
  const partnerRatings: PartnerRating[] = [];

  return {
    async listBrainBuddies(userId) {
      return brainBuddies.filter((item) => item.userId === userId);
    },
    async addBrainBuddy(input) {
      const existing = brainBuddies.find(
        (item) => item.userId === input.userId && item.buddyUserId === input.buddyUserId,
      );
      if (existing) return existing;

      const now = new Date().toISOString();
      const relationship: BrainBuddyRelationship = {
        id: `buddy-${input.userId}-${input.buddyUserId}`,
        userId: input.userId,
        buddyUserId: input.buddyUserId,
        createdAt: now,
        lastPlayedTogetherAt: now,
      };
      brainBuddies.push(relationship);
      return relationship;
    },
    async removeBrainBuddy(input) {
      const index = brainBuddies.findIndex(
        (item) => item.userId === input.userId && item.buddyUserId === input.buddyUserId,
      );
      if (index === -1) return false;
      brainBuddies.splice(index, 1);
      return true;
    },
    async savePartnerRating(input) {
      const rating: PartnerRating = {
        id: `rating-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        sessionId: input.sessionId,
        raterId: input.raterId,
        rateeId: input.rateeId,
        score: Math.max(1, Math.min(5, Math.round(input.score))),
        createdAt: new Date().toISOString(),
      };
      partnerRatings.push(rating);
      return rating;
    },
  };
}

export interface SocialService {
  submitPartnerRating(input: SubmitPartnerRatingInput): Promise<PartnerRating>;
  addBrainBuddy(input: AddBrainBuddyInput): Promise<BrainBuddyRelationship>;
  removeBrainBuddy(input: RemoveBrainBuddyInput): Promise<boolean>;
  listBrainBuddies(userId: string): Promise<Array<BrainBuddyRelationship & { buddy: User }>>;
}

export function createSocialService(repository: SocialRepository): SocialService {
  return {
    async submitPartnerRating(input) {
      return repository.savePartnerRating(input);
    },
    async addBrainBuddy(input) {
      return repository.addBrainBuddy(input);
    },
    async removeBrainBuddy(input) {
      return repository.removeBrainBuddy(input);
    },
    async listBrainBuddies(userId) {
      const relationships = await repository.listBrainBuddies(userId);
      return relationships
        .map((relationship) => {
          const buddy = mockUsers.find((user) => user.id === relationship.buddyUserId);
          if (!buddy) return null;
          return { ...relationship, buddy };
        })
        .filter((item): item is BrainBuddyRelationship & { buddy: User } => item !== null)
        .sort((a, b) => {
          const aDate = a.lastPlayedTogetherAt ?? a.createdAt;
          const bDate = b.lastPlayedTogetherAt ?? b.createdAt;
          return new Date(bDate).getTime() - new Date(aDate).getTime();
        });
    },
  };
}

const socialRepository = createInMemorySocialRepository();

export const socialService = createSocialService(socialRepository);
