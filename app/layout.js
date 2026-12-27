import './globals.css'

export const metadata = {
  title: 'FileDrop',
  description: 'Upload & share file dengan link download langsung.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
