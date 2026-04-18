import './globals.css'
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import { Toaster } from 'react-hot-toast'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import CartDrawer from '@/components/layout/CartDrawer'
import Chatbot from '@/components/layout/Chatbot'
import { ThemeProvider } from '@/context/ThemeContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'ElectroMart - Premium Electronics Marketplace',
  description: 'Your premier destination for cutting-edge electronics. Shop the latest gadgets, laptops, smartphones, and more.',
  keywords: 'electronics, gadgets, laptops, smartphones, tablets, cameras, gaming',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased bg-background text-foreground transition-colors duration-300`}>
        <ThemeProvider>
          <Providers>
            <Toaster 
              position="top-right"
              toastOptions={{
                className: 'bg-card text-card-foreground rounded-xl shadow-lg border border-border',
                style: {
                  background: 'hsl(var(--card))',
                  color: 'hsl(var(--card-foreground))',
                  border: '1px solid hsl(var(--border))',
                },
              }}
            />
            <Header />
            <CartDrawer />
            <Chatbot />
            <main className="min-h-screen pt-16 md:pt-20 bg-background transition-colors duration-300">
              {children}
            </main>
            <Footer />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}