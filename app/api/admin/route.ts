import {api,adminData} from "@/lib/server/commerce";
export async function GET(request:Request){return api(()=>adminData(request));}
export const dynamic = "force-dynamic";
