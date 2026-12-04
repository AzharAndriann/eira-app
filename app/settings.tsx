import { router } from 'expo-router';
import {
  ArrowRight,
  Check,
  Heart,
  Moon,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import { Modal, View, useWindowDimensions } from 'react-native';
import { Field, Toggle } from '../src/components/controls';
import { Button, Card, Face, IconButton, Label, SectionTitle, Shell } from '../src/components/ui';
import { useMochi } from '../src/store/mochi';
import { useTheme } from '../src/theme';

export default function Settings() {
  const s = useMochi();
  const t = useTheme();
  const { width } = useWindowDimensions();
  const [name, setName] = useState(s.name);
  const [owner, setOwner] = useState(s.owner);
  const [confirm, setConfirm] = useState<'reset' | 'restart' | null>(null);
  const [saved, setSaved] = useState(false);
  const [resetting, setResetting] = useState(false);
  const save = () => {
    if (!name.trim() || !owner.trim()) return;
    s.preferences({ name: name.trim(), owner: owner.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };
  const perform = async () => {
    const action = confirm;
    setConfirm(null);
    if (action === 'reset') {
      setResetting(true);
      try {
        await s.reset();
        setName(useMochi.getState().name);
      } finally {
        setResetting(false);
      }
    } else if (action === 'restart') await s.command('restart');
  };
  return (
    <Shell
      title="Make it feel like you."
      subtitle="Little details that make this friendship yours."
    >
      <View style={{ flexDirection: width >= 1150 ? 'row' : 'column', gap: 22 }}>
        <View style={{ flex: 1, gap: 22 }}>
          <Card>
            <View style={{ alignItems: 'center', paddingVertical: 8, marginBottom: 23 }}>
              <View
                style={{
                  width: 86,
                  height: 86,
                  backgroundColor: t.tint,
                  borderRadius: 32,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
              >
                <Face size={91} />
              </View>
              <Label style={{ fontSize: 22, fontWeight: '700' }}>
                {s.name} & {s.owner}
              </Label>
              <Label muted style={{ fontSize: 12, marginTop: 4 }}>
                A little friendship, a world of possibilities.
              </Label>
            </View>
            <View style={{ gap: 18 }}>
              <Field
                label="Your name"
                value={owner}
                onChangeText={setOwner}
                placeholder="What should Mochi call you?"
              />
              <Field
                label="Companion name"
                value={name}
                onChangeText={setName}
                placeholder="Mochi"
              />
              <Label muted style={{ fontSize: 10, marginTop: -10 }}>
                A nickname saved on this phone.
              </Label>
              <Button
                icon={saved ? Check : Save}
                disabled={!name.trim() || !owner.trim() || resetting}
                onPress={save}
              >
                {saved ? 'Little details saved' : 'Save changes'}
              </Button>
            </View>
          </Card>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Heart size={24} color={t.purple} />
            <View style={{ flex: 1 }}>
              <Label style={{ fontSize: 14, fontWeight: '600' }}>Your favorite faces</Label>
              <Label muted style={{ fontSize: 11, marginTop: 4 }}>
                {s.favorites.length} expressions close to your heart.
              </Label>
            </View>
            <IconButton
              icon={ArrowRight}
              label="Manage favorite expressions"
              onPress={() => router.push('/expressions?filter=favorites')}
            />
          </Card>
        </View>
        <View style={{ flex: 1, gap: 22 }}>
          <Card>
            <SectionTitle title="Your kind of atmosphere" />
            <Toggle
              icon={Moon}
              title="A softer, darker world"
              description="Switch to the evening palette."
              value={s.theme === 'dark'}
              onValueChange={(value) => s.preferences({ theme: value ? 'dark' : 'light' })}
            />
          </Card>
          <Card>
            <SectionTitle title="A fresh little start" />
            <Label muted style={{ fontSize: 12, marginBottom: 18 }}>
              A reset restores brightness, animation speed, manual mode, and your favorite
              expressions.
            </Label>
            <Button
              secondary
              icon={RotateCcw}
              loading={resetting}
              disabled={s.busy || (!s.demo && s.connection !== 'connected')}
              onPress={() => setConfirm('reset')}
            >
              Restore default settings
            </Button>
            <View style={{ height: 1, backgroundColor: t.line, marginVertical: 20 }} />
            <Label style={{ fontSize: 13, fontWeight: '600', marginBottom: 5 }}>
              Mochi needs a moment?
            </Label>
            <Label muted style={{ fontSize: 11, marginBottom: 15 }}>
              Restart the robot. We’ll reconnect when it’s ready.
            </Label>
            <Button
              secondary
              icon={RefreshCw}
              loading={s.busy}
              disabled={resetting || (!s.demo && s.connection !== 'connected')}
              onPress={() => setConfirm('restart')}
            >
              Restart {s.name}
            </Button>
          </Card>
          <Card
            style={{
              backgroundColor: t.tint,
              borderColor: 'transparent',
              alignItems: 'center',
              padding: 25,
            }}
          >
            <Sparkles size={25} color={t.purple} />
            <Label style={{ fontSize: 16, fontWeight: '700', marginTop: 12 }}>
              Mochi Companion
            </Label>
            <Label muted style={{ fontSize: 11, marginTop: 5 }}>
              Version 1.0.0 · Made for little connections.
            </Label>
            <Label muted style={{ fontSize: 11, marginTop: 12, textAlign: 'center' }}>
              Your preferences stay on your phone.{`\n`}Your moments stay between you and Mochi.
            </Label>
          </Card>
        </View>
      </View>
      <Modal
        transparent
        visible={confirm !== null}
        animationType="fade"
        onRequestClose={() => setConfirm(null)}
      >
        <View
          style={{ flex: 1, backgroundColor: '#17102288', justifyContent: 'center', padding: 25 }}
        >
          <Card style={{ maxWidth: 420, width: '100%', alignSelf: 'center', padding: 28 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Label style={{ fontSize: 20, fontWeight: '700' }}>
                {confirm === 'reset' ? 'A fresh little start?' : 'Take a little breather?'}
              </Label>
              <IconButton icon={X} label="Cancel" onPress={() => setConfirm(null)} />
            </View>
            <Label muted style={{ fontSize: 13, marginVertical: 18 }}>
              {confirm === 'reset'
                ? 'This restores the device controls, companion nickname, and favorites to their defaults. Your name and appearance preference stay saved.'
                : 'Mochi will briefly disconnect while the robot restarts.'}
            </Label>
            <Button
              icon={confirm === 'reset' ? RotateCcw : RefreshCw}
              onPress={() => void perform()}
            >
              {confirm === 'reset' ? 'Restore defaults' : 'Restart Mochi'}
            </Button>
            <Button secondary onPress={() => setConfirm(null)} style={{ marginTop: 10 }}>
              Keep things as they are
            </Button>
          </Card>
        </View>
      </Modal>
    </Shell>
  );
}
