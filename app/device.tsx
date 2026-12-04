import { router } from 'expo-router';
import {
  CircleHelp,
  Link2,
  Moon,
  Radio,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Unplug,
  Zap,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Field, RangeControl, Toggle } from '../src/components/controls';
import {
  Button,
  Card,
  Character,
  Label,
  SectionTitle,
  Shell,
  StatusPill,
} from '../src/components/ui';
import { useMochi } from '../src/store/mochi';
import { useTheme } from '../src/theme';

export default function Device() {
  const s = useMochi();
  const t = useTheme();
  const { width } = useWindowDimensions();
  const wide = width >= 1150;
  const [address, setAddress] = useState(s.address);
  const ready = s.demo || s.connection === 'connected';
  const connectionPanel = (
    <Card>
      <SectionTitle
        title={s.connection === 'connected' ? 'You’re connected' : 'Connect your Mochi'}
      />
      <Label muted style={{ fontSize: 12, marginBottom: 19 }}>
        Join the same Wi-Fi as your robot, or connect to its password-protected hotspot. Then enter
        its local IP.
      </Label>
      <Field
        label="Device IP address"
        value={address}
        onChangeText={setAddress}
        placeholder="192.168.4.1"
        numeric
      />
      <Button
        icon={s.connection === 'connected' ? Unplug : Link2}
        loading={s.connection === 'connecting'}
        disabled={s.busy}
        onPress={() => (s.connection === 'connected' ? s.disconnect() : void s.connect(address))}
        style={{ marginTop: 15 }}
      >
        {s.connection === 'connected' ? 'Disconnect Mochi' : 'Connect to Mochi'}
      </Button>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push('/welcome')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 17,
          gap: 6,
        }}
      >
        <CircleHelp size={13} color={t.muted} />
        <Label muted style={{ fontSize: 11 }}>
          A little help getting connected
        </Label>
      </Pressable>
    </Card>
  );
  return (
    <Shell
      title="A little connection."
      subtitle="Your world and Mochi’s, brought together over Wi-Fi."
    >
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 22, alignItems: 'stretch' }}>
        <View style={{ flex: 1, gap: 22 }}>
          <Card style={{ alignItems: 'center', padding: 24 }}>
            <View
              style={{
                width: 174,
                height: 154,
                borderRadius: 37,
                overflow: 'hidden',
                backgroundColor: t.hero,
                marginBottom: 15,
              }}
            >
              <Character style={{ width: 174, height: 174, top: -19 }} />
            </View>
            <Label style={{ fontSize: 23, fontWeight: '700', marginBottom: 7 }}>{s.name}</Label>
            <StatusPill />
            <View
              style={{
                width: '100%',
                marginTop: 21,
                borderTopWidth: 1,
                borderTopColor: t.line,
                paddingTop: 18,
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <View>
                <Label muted style={{ fontSize: 10 }}>
                  CONNECTION
                </Label>
                <Label style={{ fontSize: 12, marginTop: 3 }}>
                  {s.demo ? 'Interactive preview' : 'Local Wi-Fi'}
                </Label>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Label muted style={{ fontSize: 10 }}>
                  DEVICE ADDRESS
                </Label>
                <Label style={{ fontSize: 12, marginTop: 3 }}>
                  {s.demo ? 'No robot connected' : s.address}
                </Label>
              </View>
            </View>
          </Card>
          {(wide || !ready) && connectionPanel}
        </View>
        <View style={{ flex: 1.1, gap: 22 }}>
          <Card>
            <SectionTitle title="Set the little details" />
            <RangeControl
              icon={Sun}
              title="OLED brightness"
              min={0}
              max={100}
              step={5}
              value={s.settings.brightness}
              unit="%"
              disabled={!ready || s.busy}
              onChange={(value) => void s.command('brightness', value)}
            />
            <View style={{ height: 1, backgroundColor: t.line }} />
            <RangeControl
              icon={Zap}
              title="Animation speed"
              min={1}
              max={5}
              step={1}
              value={s.settings.speed}
              unit=" / 5"
              disabled={!ready || s.busy}
              onChange={(value) => void s.command('speed', value)}
            />
            <View style={{ height: 1, backgroundColor: t.line, marginTop: 4 }} />
            <Toggle
              icon={Sparkles}
              title="A mind of its own"
              description="Let Mochi cycle through expressions."
              value={s.settings.mode === 'auto'}
              onValueChange={(value) => void s.command('mode', value ? 'auto' : 'manual')}
              disabled={!ready || s.busy}
            />
            <View style={{ height: 1, backgroundColor: t.line }} />
            <Toggle
              icon={Moon}
              title="A little rest"
              description="Put the OLED into sleep mode."
              value={s.settings.sleeping}
              onValueChange={(value) => void s.command('sleep', value)}
              disabled={!ready || s.busy}
            />
          </Card>
          {!wide && ready && connectionPanel}
          <Card style={{ backgroundColor: t.tint, borderColor: 'transparent' }}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <Radio size={22} color={t.purple} />
              <View style={{ flex: 1 }}>
                <Label style={{ fontSize: 14, fontWeight: '600' }}>
                  Just a local little world.
                </Label>
                <Label muted style={{ fontSize: 12, marginTop: 7 }}>
                  Your phone talks directly to Mochi. No accounts, no cloud, no internet needed.
                </Label>
              </View>
            </View>
          </Card>
          <Card style={{ paddingVertical: 8 }}>
            <Toggle
              icon={SlidersHorizontal}
              title="Explore in demo mode"
              description="Try every control without a robot."
              value={s.demo}
              disabled={s.busy || s.connection === 'connecting'}
              onValueChange={s.setDemo}
            />
          </Card>
        </View>
      </View>
    </Shell>
  );
}
