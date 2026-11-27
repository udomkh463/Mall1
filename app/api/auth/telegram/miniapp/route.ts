import { telegramApi, signInFromTelegramMiniApp } from '@/lib/server/telegram';

export async function POST(request: Request) {
  return telegramApi(() => signInFromTelegramMiniApp(request));
}
export const dynamic = 'force-dynamic';
