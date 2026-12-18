import "server-only";
import { Pool, type QueryResultRow } from "pg";

const globalForDb = globalThis as unknown as { pool?: Pool };

function createPool() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL이 없습니다. .env 파일을 확인하세요.");

  const pool = new Pool({
    // pg는 require를 verify-full로 처리한다. 명시해서 경고를 없앤다.
    connectionString: url.replace("sslmode=require", "sslmode=verify-full"),
    enableChannelBinding: true,
    max: 5,
  });
  // 유휴 연결이 서버에서 끊겨도 프로세스가 종료되지 않게 한다.
  pool.on("error", (error) => console.error("DB 연결 오류:", error.message));
  return pool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  const pool = (globalForDb.pool ??= createPool());
  return (await pool.query<T>(text, params)).rows;
}

// 주소로 받은 값이 INTEGER 컬럼의 id로 쓸 수 있는지 확인한다.
export function isId(value: number) {
  return Number.isInteger(value) && value > 0 && value <= 2147483647;
}
