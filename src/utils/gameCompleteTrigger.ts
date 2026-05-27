/** Temporary dev trigger until real game win detection exists. */
export function isGameCompleteChatCommand(body: string): boolean {
  return body.trim().toLowerCase() === 'complete game';
}
