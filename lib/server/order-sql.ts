import type { Order, OrderStatus } from "./types";
import { aggregateStock } from "./validation";

export type Statement = { sql: string; args: (string | number)[] };

/** All statements must run in a single D1 batch / database transaction. */
export function orderStatements(order: Order, idempotencyKey: string, initialStock: Map<number, number>): Statement[] {
  const quantities=[...aggregateStock(order.items)],statements:Statement[]=[];
  for(const [productId] of quantities)statements.push({sql:"INSERT OR IGNORE INTO inventory(product_id,stock) VALUES(?,?)",args:[productId,initialStock.get(productId)!]});
  const stockCondition=quantities.map(()=>"EXISTS(SELECT 1 FROM inventory WHERE product_id=? AND stock>=?)").join(" AND ");
  statements.push({sql:`INSERT OR IGNORE INTO orders(id,number,user_id,idempotency_key,status,payload,total_cents,created_at,updated_at) SELECT ?,?,?,?,?,?,?,?,? WHERE ${stockCondition}`,args:[order.id,order.number,order.userId,idempotencyKey,order.status,JSON.stringify(order),Math.round(order.total*100),order.createdAt,order.updatedAt,...quantities.flat()]});
  for(const [productId,quantity] of quantities)statements.push({sql:"UPDATE inventory SET stock=stock-? WHERE product_id=? AND EXISTS(SELECT 1 FROM orders WHERE id=?)",args:[quantity,productId,order.id]});
  statements.push({sql:"DELETE FROM carts WHERE user_id=? AND EXISTS(SELECT 1 FROM orders WHERE id=?)",args:[order.userId,order.id]});
  return statements;
}

export function statusStatements(order: Order, target: OrderStatus, updatedAt: string): Statement[] {
  const statements:Statement[]=[];
  if(target==="cancelled")for(const [productId,quantity] of aggregateStock(order.items))statements.push({sql:"UPDATE inventory SET stock=stock+? WHERE product_id=? AND EXISTS(SELECT 1 FROM orders WHERE id=? AND status=?)",args:[quantity,productId,order.id,order.status]});
  statements.push({sql:"UPDATE orders SET status=?,updated_at=? WHERE id=? AND status=?",args:[target,updatedAt,order.id,order.status]});
  return statements;
}
