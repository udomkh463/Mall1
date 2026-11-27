import {api,saveAccount} from "@/lib/server/commerce";
export async function PUT(request:Request){return api(()=>saveAccount(request,"profile"));}
export const dynamic = "force-dynamic";
