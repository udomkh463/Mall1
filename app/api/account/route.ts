import {api,accountData} from "@/lib/server/commerce";
export async function GET(request:Request){return api(()=>accountData(request));}
export const dynamic = "force-dynamic";
