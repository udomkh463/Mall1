import { api, adminTelegramData, updateTelegramSettings } from '@/lib/server/commerce';
export async function GET(request: Request) { return api(() => adminTelegramData(request)); }
export async function PUT(request: Request) { return api(() => updateTelegramSettings(request)); }
export const dynamic = 'force-dynamic';
