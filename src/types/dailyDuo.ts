export type PlayMode = 'random' | 'friend' | 'buddy' | 'bot';

export interface PlayOption {
  mode: PlayMode;
  title: string;
  subtitle: string;
}
