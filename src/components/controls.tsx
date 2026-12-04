import { Minus, Plus, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Switch, TextInput, View } from 'react-native';
import { useTheme } from '../theme';
import { Label } from './ui';

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  numeric = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  numeric?: boolean;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Label style={{ fontSize: 12, fontWeight: '600' }}>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.muted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={numeric ? 'numbers-and-punctuation' : 'default'}
        maxLength={numeric ? 64 : 28}
        style={{
          minHeight: 52,
          borderRadius: 15,
          backgroundColor: t.bg,
          borderWidth: 1,
          borderColor: t.line,
          paddingHorizontal: 16,
          color: t.text,
          fontSize: 14,
        }}
      />
    </View>
  );
}
export function Toggle({
  title,
  description,
  value,
  onValueChange,
  disabled = false,
  icon: Icon,
}: {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  icon: LucideIcon;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 15 }}>
      <View
        style={{
          backgroundColor: t.tint,
          width: 40,
          height: 40,
          borderRadius: 14,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={20} color={t.purple} />
      </View>
      <View style={{ flex: 1 }}>
        <Label style={{ fontSize: 13, fontWeight: '600' }}>{title}</Label>
        <Label muted style={{ fontSize: 10, marginTop: 3, lineHeight: 16 }}>
          {description}
        </Label>
      </View>
      <Switch
        accessibilityLabel={title}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: t.line, true: t.purple }}
        thumbColor="#fff"
      />
    </View>
  );
}
export function RangeControl({
  title,
  value,
  min,
  max,
  step,
  unit = '',
  icon: Icon,
  disabled,
  onChange,
}: {
  title: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  icon: LucideIcon;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const t = useTheme();
  const [trackWidth, setTrackWidth] = useState(1);
  const change = (next: number) =>
    onChange(Math.max(min, Math.min(max, Math.round((next - min) / step) * step + min)));
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <View style={{ paddingVertical: 17, gap: 17, opacity: disabled ? 0.45 : 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Icon size={18} color={t.purple} />
        <Label style={{ flex: 1, fontWeight: '600', fontSize: 13 }}>{title}</Label>
        <Label style={{ color: t.purple, fontWeight: '700', fontSize: 12 }}>
          {value}
          {unit}
        </Label>
      </View>
      <View style={{ flexDirection: 'row', gap: 13, alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${title.toLowerCase()}`}
          disabled={disabled || value <= min}
          onPress={() => change(value - step)}
          style={{ padding: 7, borderRadius: 11, backgroundColor: t.bg }}
        >
          <Minus size={15} color={t.muted} />
        </Pressable>
        <Pressable
          accessibilityRole="adjustable"
          accessibilityLabel={title}
          accessibilityValue={{ min, max, now: value }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) =>
            change(value + (e.nativeEvent.actionName === 'increment' ? step : -step))
          }
          disabled={disabled}
          onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
          onPress={(e) => change(min + (e.nativeEvent.locationX / trackWidth) * (max - min))}
          style={{ flex: 1, height: 30, justifyContent: 'center' }}
        >
          <View style={{ height: 5, backgroundColor: t.tint, borderRadius: 4 }}>
            <View
              style={{ height: 5, width: `${pct}%`, backgroundColor: t.purple, borderRadius: 4 }}
            />
          </View>
          <View
            style={{
              position: 'absolute',
              left: `${pct}%`,
              marginLeft: -8,
              width: 17,
              height: 17,
              borderRadius: 9,
              backgroundColor: t.purple,
              borderWidth: 3,
              borderColor: t.card,
              boxShadow: '0 1px 5px #48356433',
            }}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${title.toLowerCase()}`}
          disabled={disabled || value >= max}
          onPress={() => change(value + step)}
          style={{ padding: 7, borderRadius: 11, backgroundColor: t.bg }}
        >
          <Plus size={15} color={t.muted} />
        </Pressable>
      </View>
    </View>
  );
}
