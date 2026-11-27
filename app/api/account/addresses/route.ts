import {api,saveAccount} from "@/lib/server/commerce";
export async function PUT(request:Request){return api(()=>saveAccount(request,"addresses"));}
export const dynamic = "force-dynamic";
