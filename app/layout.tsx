import type { Metadata } from 'next';
import './globals.css';
import {SiteContentProvider} from './content-provider';
import {SessionProvider} from './session-provider';
import TelegramMiniAppAutoLogin from './telegram-miniapp-auto-login';
export const metadata: Metadata = {
 title: '169 Mall · គេហទំព័រគំរូ',
 description: 'ហាងអនឡាញភាសាខ្មែរ — ទំនិញទូទៅ គ្រឿងអគ្គិសនី គ្រឿងបំពាក់ និងរបស់ប្រើប្រាស់ប្រចាំថ្ងៃ។ កំណែសាកល្បង។',
 icons: {icon:'/reference/storeLogo.jpg',shortcut:'/reference/storeLogo.jpg'},
 formatDetection: {
  telephone: false,
  date: false,
  email: false,
  address: false,
 },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="km" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <SiteContentProvider>
          <SessionProvider>
            <TelegramMiniAppAutoLogin />
            {children}
          </SessionProvider>
        </SiteContentProvider>
      </body>
    </html>
  );
}
