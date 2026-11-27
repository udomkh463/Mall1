import {api,saveSettings} from "@/lib/server/commerce";
export async function PUT(request:Request){return api(()=>saveSettings(request));}
export const dynamic = "force-dynamic";
