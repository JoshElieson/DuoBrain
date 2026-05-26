import { APP_ROUTES } from '../navigation/routes';
import { PlaceholderScreen } from './PlaceholderScreen';

export function ProfileScreen() {
  return (
    <PlaceholderScreen
      title="Your Profile"
      subtitle="Display name, language, and settings"
      description="Profile editing and account preferences will be added later. This keeps navigation and layout stable for future work."
      primaryAction={{ label: 'See Brain Buddies', route: APP_ROUTES.brainBuddies }}
      secondaryAction={{ label: 'Back to Home', route: APP_ROUTES.home }}
    />
  );
}
