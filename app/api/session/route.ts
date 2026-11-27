import {api, sessionData} from '@/lib/server/commerce';
export async function GET(request: Request) { return api(async () => sessionData(request)); }
export const dynamic = 'force-dynamic';
