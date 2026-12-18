"use server";

import { redirect } from "next/navigation";
import {
  createSession,
  destroySession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";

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
  const result = getDb()
    .prepare("INSERT OR IGNORE INTO users (username, password_hash) VALUES (?, ?)")
    .run(username, passwordHash);

  if (result.changes === 0) {
    return { username, error: "이미 사용 중인 아이디입니다." };
  }

  await createSession(Number(result.lastInsertRowid));
  redirect("/");
}

export async function login(_: AuthState, formData: FormData): Promise<AuthState> {
  const { username, password } = read(formData);
  const user = getDb()
    .prepare("SELECT id, password_hash FROM users WHERE username = ?")
    .get(username);

  if (
    !user ||
    password.length > 100 ||
    !(await verifyPassword(password, String(user.password_hash)))
  ) {
    return { username, error: "아이디 또는 비밀번호가 올바르지 않습니다." };
  }

  await createSession(Number(user.id));
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
