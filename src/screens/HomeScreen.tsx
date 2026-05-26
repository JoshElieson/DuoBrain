import { APP_ROUTES } from '../navigation/routes';
import { PlaceholderScreen, defaultQuickLinks } from './PlaceholderScreen';

export function HomeScreen() {
  return (
    <PlaceholderScreen
      title="Today's Daily Duo"
      subtitle="One featured puzzle. One shared goal."
      description="Users will see today's puzzle metadata, difficulty, and options to match with a partner or invite a brain buddy."
      primaryAction={{ label: 'Start Matchmaking', route: APP_ROUTES.matchmaking }}
      secondaryAction={{ label: 'View Profile', route: APP_ROUTES.profile }}
      quickLinks={defaultQuickLinks}
    />
  );
}
