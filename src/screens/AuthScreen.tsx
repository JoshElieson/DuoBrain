import { APP_ROUTES } from '../navigation/routes';
import { PlaceholderScreen } from './PlaceholderScreen';

export function AuthScreen() {
  return (
    <PlaceholderScreen
      title="Sign in (Placeholder)"
      subtitle="Auth flow lands here next phase"
      description="This screen is intentionally static. Real sign in/up and session logic will be implemented in a later phase."
      primaryAction={{ label: 'Go to Home', route: APP_ROUTES.home }}
      secondaryAction={{ label: 'Back to Welcome', route: APP_ROUTES.welcome }}
    />
  );
}
