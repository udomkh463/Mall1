import {api,saveCoupons} from "@/lib/server/commerce";
export async function PUT(request:Request){return api(()=>saveCoupons(request));}
export const dynamic = "force-dynamic";
