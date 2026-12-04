import { router } from 'expo-router';
import { Button, Card, Face, Label, Shell } from '../src/components/ui';
export default function NotFound() {
  return (
    <Shell title="A little detour." subtitle="Let’s find our way back to Mochi.">
      <Card style={{ alignItems: 'center', gap: 20 }}>
        <Face expression="surprised" size={120} />
        <Label>This little corner doesn’t exist yet.</Label>
        <Button onPress={() => router.replace('/')}>Back to our little world</Button>
      </Card>
    </Shell>
  );
}
