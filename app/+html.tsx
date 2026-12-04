import { ScrollViewStyleReset } from 'expo-router/html';
import { PropsWithChildren } from 'react';
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#F6F4FC" />
        <meta
          name="description"
          content="A little friend, always by your side. Connect, personalize, and bring your Mochi desktop companion to life."
        />
        <title>Mochi Companion</title>
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
