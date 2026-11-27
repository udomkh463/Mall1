import {api,getCart,saveCart} from "@/lib/server/commerce";
export async function GET(request:Request){return api(()=>getCart(request));}
export async function PUT(request:Request){return api(()=>saveCart(request));}
export const dynamic = "force-dynamic";
