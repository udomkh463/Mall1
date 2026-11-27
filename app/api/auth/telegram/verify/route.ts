import { telegramApi, verifyTelegramLogin } from '@/lib/server/telegram';
export async function POST(request: Request) { return telegramApi(() => verifyTelegramLogin(request)); }
export const dynamic = 'force-dynamic';
