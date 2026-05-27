import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { mockUsers } from '../data/mockUsers';
import { socialService } from '../services/socialService';
import type { BrainBuddyRelationship, User } from '../types';

const [currentUser] = mockUsers;

interface BuddyWithProfile {
  relationship: BrainBuddyRelationship;
  user: User;
}

interface BrainBuddiesContextValue {
  currentUser: User;
  buddies: BuddyWithProfile[];
  loading: boolean;
  isBuddy: (partnerId: string) => boolean;
  addBuddy: (partnerId: string) => Promise<void>;
  removeBuddy: (partnerId: string) => Promise<void>;
  refreshBuddies: () => Promise<void>;
}

const BrainBuddiesContext = createContext<BrainBuddiesContextValue | undefined>(undefined);

export function BrainBuddiesProvider({ children }: { children: React.ReactNode }) {
  const [relationships, setRelationships] = useState<BrainBuddyRelationship[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshBuddies = useCallback(async () => {
    const rows = await socialService.listBrainBuddies(currentUser.id);
    setRelationships(rows.map(({ buddy: _buddy, ...relationship }) => relationship));
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshBuddies();
  }, [refreshBuddies]);

  const buddies = useMemo(
    () =>
      relationships
        .filter((item) => item.userId === currentUser.id)
        .map((relationship) => ({
          relationship,
          user: mockUsers.find((u) => u.id === relationship.buddyUserId)!,
        }))
        .sort((a, b) => {
          const aDate = a.relationship.lastPlayedTogetherAt ?? a.relationship.createdAt;
          const bDate = b.relationship.lastPlayedTogetherAt ?? b.relationship.createdAt;
          return new Date(bDate).getTime() - new Date(aDate).getTime();
        }),
    [relationships],
  );

  const isBuddy = (partnerId: string) =>
    relationships.some((item) => item.userId === currentUser.id && item.buddyUserId === partnerId);

  const addBuddy = async (partnerId: string) => {
    if (isBuddy(partnerId)) return;
    await socialService.addBrainBuddy({ userId: currentUser.id, buddyUserId: partnerId });
    await refreshBuddies();
  };

  const removeBuddy = async (partnerId: string) => {
    if (!isBuddy(partnerId)) return;
    await socialService.removeBrainBuddy({ userId: currentUser.id, buddyUserId: partnerId });
    await refreshBuddies();
  };

  return (
    <BrainBuddiesContext.Provider
      value={{ currentUser, buddies, loading, isBuddy, addBuddy, removeBuddy, refreshBuddies }}
    >
      {children}
    </BrainBuddiesContext.Provider>
  );
}

export function useBrainBuddies() {
  const context = useContext(BrainBuddiesContext);
  if (!context) throw new Error('useBrainBuddies must be used within BrainBuddiesProvider');
  return context;
}
