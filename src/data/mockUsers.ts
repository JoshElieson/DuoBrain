import type { User } from "../types";

const now = "2026-05-25T18:30:00.000Z";

export const mockUsers: User[] = [
  {
    id: "user-amelia-01",
    displayName: "Amelia",
    language: "en",
    createdAt: "2026-03-02T12:00:00.000Z",
    lastActiveAt: now,
    settings: { notificationsOptIn: true },
  },
  {
    id: "user-jordan-02",
    displayName: "Jordan K.",
    language: "en",
    createdAt: "2026-04-10T09:15:00.000Z",
    lastActiveAt: now,
    settings: { notificationsOptIn: false },
  },
  {
    id: "user-sofia-03",
    displayName: "Sofía",
    language: "es",
    createdAt: "2026-05-01T16:45:00.000Z",
    lastActiveAt: "2026-05-25T17:55:00.000Z",
    settings: { notificationsOptIn: true },
  },
  {
    id: "user-bot-daily",
    displayName: "Duo Helper (bot)",
    language: "en",
    createdAt: "2026-01-01T00:00:00.000Z",
    lastActiveAt: now,
    settings: {},
  },
];
