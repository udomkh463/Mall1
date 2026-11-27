import {api, adminContentData, saveContent} from '@/lib/server/commerce';
export async function GET(request: Request) { return api(() => adminContentData(request)); }
export async function PUT(request: Request) { return api(() => saveContent(request)); }
export const dynamic = 'force-dynamic';
