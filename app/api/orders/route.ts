import {api,createOrder} from "@/lib/server/commerce";
export async function POST(request:Request){return api(()=>createOrder(request),201);}
export const dynamic = "force-dynamic";
