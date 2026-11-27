import {api,saveOrderStatus} from "@/lib/server/commerce";
export async function PATCH(request:Request,context:{params:Promise<{id:string}>}){const {id}=await context.params;return api(()=>saveOrderStatus(request,id));}
export const dynamic = "force-dynamic";
