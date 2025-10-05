// app/layout.js
import './globals.css'

export const metadata = {
  title: 'My Personal Blog',
  description: 'A personal blogging platform',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}