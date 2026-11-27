import {api,storeData} from "@/lib/server/commerce";
export async function GET(){return api(()=>storeData());}
export const dynamic = "force-dynamic";
