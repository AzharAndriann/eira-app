import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, Sparkles, Wifi } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Character, IconButton, Label } from '../src/components/ui';
const steps = [
  {
    eyebrow: 'HELLO, LITTLE FRIEND',
    title: 'A little friend.\nA whole lot of heart.',
    description:
      'Meet Mochi, your tiny desktop companion. Here to make the everyday feel a little more special.',
  },
  {
    eyebrow: 'A LITTLE CONNECTION',
    title: 'Same Wi-Fi.\nCloser together.',
    description:
      'Power on your Mochi. In your phone’s Wi-Fi settings, join its protected hotspot or the same network as your robot.',
  },
  {
    eyebrow: 'MAKE IT YOURS',
    title: 'Big feelings.\nLittle expressions.',
    description:
      'Enter Mochi’s local IP, choose a happy little face, and watch your desktop friend come to life. No internet needed.',
  },
];
export default function Welcome() {
  const [step, setStep] = useState(0);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const current = steps[step];
  return (
    <View style={{ flex: 1, backgroundColor: '#EBE1F8' }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          paddingTop: Math.max(insets.top, 25),
          paddingBottom: Math.max(insets.bottom, 25),
        }}
      >
        <View style={{ width: '100%', maxWidth: 520, paddingHorizontal: 27, flex: 1 }}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <IconButton
              icon={ArrowLeft}
              label={step ? 'Previous step' : 'Back to home'}
              onPress={() => (step ? setStep(step - 1) : router.replace('/'))}
            />
            <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
              <Sparkles size={19} color="#9071D9" />
              <Label style={{ color: '#392B50', fontSize: 22, fontWeight: '700' }}>mochi.</Label>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace('/')}
              style={{ padding: 12 }}
            >
              <Label style={{ fontSize: 12, color: '#80669E' }}>Skip</Label>
            </Pressable>
          </View>
          <View
            style={{
              height: Math.min(width, 450),
              width: '100%',
              borderRadius: 40,
              overflow: 'hidden',
              marginTop: 24,
              marginBottom: 25,
            }}
          >
            <Character style={{ width: '100%', height: '100%' }} />
          </View>
          <View style={{ alignItems: 'center' }}>
            <Label style={{ fontSize: 9, fontWeight: '600', letterSpacing: 2, color: '#9071D9' }}>
              {current.eyebrow}
            </Label>
            <Label
              style={{
                fontSize: 32,
                lineHeight: 40,
                fontWeight: '700',
                letterSpacing: -1.2,
                textAlign: 'center',
                color: '#392B50',
                marginTop: 15,
              }}
            >
              {current.title}
            </Label>
            <Label
              style={{
                fontSize: 13,
                lineHeight: 23,
                textAlign: 'center',
                color: '#8B799F',
                marginTop: 15,
                maxWidth: 350,
              }}
            >
              {current.description}
            </Label>
            <View style={{ flexDirection: 'row', gap: 7, marginVertical: 25 }}>
              {steps.map((_, index) => (
                <View
                  key={index}
                  style={{
                    width: index === step ? 24 : 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: index === step ? '#9071D9' : '#CFC0E4',
                  }}
                />
              ))}
            </View>
          </View>
          <Button
            icon={step === 2 ? Wifi : ArrowRight}
            onPress={() => (step < 2 ? setStep(step + 1) : router.replace('/device'))}
          >
            {step === 2
              ? 'Connect my Mochi'
              : step === 0
                ? 'Say hello to Mochi'
                : 'A little closer'}
          </Button>
          {step === 2 && (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace('/')}
              style={{ alignItems: 'center', padding: 15 }}
            >
              <Label style={{ color: '#80669E', fontSize: 12 }}>Explore the demo first</Label>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
