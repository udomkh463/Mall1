import {api,saveProduct} from "@/lib/server/commerce";
export async function PUT(request:Request,context:{params:Promise<{id:string}>}){const {id}=await context.params;return api(()=>saveProduct(request,id));}
export const dynamic = "force-dynamic";
