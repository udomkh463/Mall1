import {api, contentData} from '@/lib/server/commerce';
export async function GET() { return api(() => contentData()); }
export const dynamic = 'force-dynamic';
