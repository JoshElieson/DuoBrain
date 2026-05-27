import { StyleSheet, View } from 'react-native';

import { PuzzleRoomScreen } from '@/screens';

export default function PuzzleRoomRoute() {
  return (
    <View style={styles.route}>
      <PuzzleRoomScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  route: { flex: 1 },
});

