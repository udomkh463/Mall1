import { createTelegramChallenge, telegramApi } from '@/lib/server/telegram';
export async function POST(request: Request) { return telegramApi(() => createTelegramChallenge(request)); }
export const dynamic = 'force-dynamic';
