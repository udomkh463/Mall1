import { logoutTelegram, telegramApi } from '@/lib/server/telegram';
export async function POST(request: Request) { return telegramApi(() => logoutTelegram(request)); }
export const dynamic = 'force-dynamic';
