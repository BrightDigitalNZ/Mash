import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// The HTML shell for the web export. Hidden from search engines, sized for phones.
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover, user-scalable=no" />
        <meta name="robots" content="noindex, nofollow, noarchive" />
        <meta name="theme-color" content="#18210E" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Crux" />
        <title>Crux prototype</title>
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: `
          html, body, #root { height: 100%; background: #18210E; }
          body { overflow: hidden; -webkit-tap-highlight-color: transparent; overscroll-behavior: none; }
          #root { display: flex; }
          input, textarea { outline: none; }
        ` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
