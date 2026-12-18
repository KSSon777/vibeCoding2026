"use server";

import { redirect } from "next/navigation";
import {
  createSession,
  destroySession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { query } from "@/lib/db";

export type AuthState = { error?: string; username?: string };

function read(formData: FormData) {
  return {
    username: String(formData.get("username") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
}

export async function signup(_: AuthState, formData: FormData): Promise<AuthState> {
  const { username, password } = read(formData);

  if (!/^[A-Za-z0-9_]{4,20}$/.test(username)) {
    return { username, error: "아이디는 영문, 숫자, 밑줄(_) 4~20자로 입력하세요." };
  }
  if (password.length < 6 || password.length > 100) {
    return { username, error: "비밀번호는 6~100자로 입력하세요." };
  }

  const passwordHash = await hashPassword(password);
  const [created] = await query<{ id: number }>(
    `INSERT INTO users (username, password_hash) VALUES ($1, $2)
     ON CONFLICT DO NOTHING RETURNING id`,
    [username, passwordHash],
  );

  if (!created) {
    return { username, error: "이미 사용 중인 아이디입니다." };
  }

  await createSession(created.id);
  redirect("/");
}

export async function login(_: AuthState, formData: FormData): Promise<AuthState> {
  const { username, password } = read(formData);
  const [user] = await query<{ id: number; password_hash: string }>(
    "SELECT id, password_hash FROM users WHERE lower(username) = lower($1)",
    [username],
  );

  if (
    !user ||
    password.length > 100 ||
    !(await verifyPassword(password, user.password_hash))
  ) {
    return { username, error: "아이디 또는 비밀번호가 올바르지 않습니다." };
  }

  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
