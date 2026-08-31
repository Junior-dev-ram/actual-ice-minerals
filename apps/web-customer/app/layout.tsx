// app/layout.tsx
import './globals.css';
import Script from 'next/script';
import { Inter, Montserrat } from 'next/font/google';
import { AuthProvider } from '@/store/AuthContext';
import { CartProvider } from '@/store/CartContext';
import { OrderProvider } from '@/store/OrderContext';
import { Header } from '@/components/Layout/Header';
import { Footer } from '@/components/Layout/Footer';
import { MobileNavBar } from '@/components/Layout/MobileNavBar';
import { WhatsAppFloatingButton } from '@/components/UI/WhatsAppFloatingButton';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const montserrat = Montserrat({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--font-montserrat' });

export const metadata = {
  title: 'Actual Ice Mineral Company — Pure Mineral Water | Store Pickup, Takoradi',
  description: 'Pure, refreshing sachet water bags and dispenser bottle refills. Order online and pick up at our Kwesimintsim Highways plant, Takoradi.',
  keywords: 'Actual Man Water, Actual Ice Minerals, Takoradi water, Kwesimintsim water depot, sachet water Ghana, dispenser refill Takoradi, store pickup water',
  openGraph: {
    title: 'Actual Ice Mineral Company — Pure Mineral Water | Takoradi',
    description: 'Order pure sachet water bags and dispenser refills online. Pick up at our Kwesimintsim Highways plant in Takoradi.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable}`}>
      <head>
        <Script src="https://js.paystack.co/v1/inline.js" strategy="beforeInteractive" />
      </head>
      <body className="min-h-screen flex flex-col justify-between">
        <AuthProvider>
          <CartProvider>
            <OrderProvider>
              <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <Header />
                <main style={{ flex: 1 }}>
                  {children}
                </main>
                <Footer />
                <MobileNavBar />
                <WhatsAppFloatingButton />
              </div>
            </OrderProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
