import { useMochi } from './store/mochi';
export const palette = {
  light: {
    bg: '#F6F4FC',
    card: '#FFFFFF',
    text: '#29243E',
    muted: '#8B859E',
    line: '#EDE9F6',
    purple: '#9071D9',
    tint: '#EEE7FB',
    nav: '#FFFFFF',
    green: '#47A88B',
    hero: '#E8DDF9',
  },
  dark: {
    bg: '#171422',
    card: '#231E31',
    text: '#F4EFFC',
    muted: '#A69BB9',
    line: '#352C45',
    purple: '#B599F5',
    tint: '#382C4E',
    nav: '#211B2E',
    green: '#77C8A8',
    hero: '#3C2E53',
  },
};
export function useTheme() {
  return palette[useMochi((s) => s.theme)];
}
