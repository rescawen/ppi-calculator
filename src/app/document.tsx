import stylesUrl from "../index.css?url"

export const Document: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <html lang="en">
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>PPI Calculator</title>
      <meta
        name="description"
        content="Calculate pixel density (PPI), physical size, dot pitch and aspect ratio of any display, and compare devices."
      />
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <link rel="stylesheet" href={stylesUrl} />
      <link rel="modulepreload" href="/src/client.tsx" />
    </head>
    <body>
      {children}
      <script>{"import('/src/client.tsx')"}</script>
    </body>
  </html>
)
