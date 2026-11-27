import { telegramApi, telegramConfigResponse } from '@/lib/server/telegram';
export async function GET() { return telegramApi(telegramConfigResponse); }
export const dynamic = 'force-dynamic';
