// 테이블을 만든다. 이미 있으면 그대로 둔다. 실행: npm run db:init
import { readFileSync } from "node:fs";
import pg from "pg";

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL?.replace("sslmode=require", "sslmode=verify-full"),
  enableChannelBinding: true,
});
await client.connect();
try {
  await client.query(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  console.log("테이블 준비 완료");
} finally {
  await client.end();
}
