"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginWithEmail } from "@/lib/accountStorage";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setNotice("请输入可识别的邮箱地址。");
      return;
    }

    loginWithEmail(normalizedEmail);
    setNotice("登录成功，正在进入检测工作台。");
    router.push("/check");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 max-w-xl rounded-lg border border-line bg-white p-5 shadow-sm"
    >
      <label className="block">
        <span className="text-sm font-semibold text-ink">邮箱</span>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="请输入邮箱，例如：demo@example.com"
          className="mt-2 w-full rounded-md border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-stone-400 focus:border-teal focus:ring-2 focus:ring-teal/15"
        />
      </label>

      <button
        type="submit"
        className="mt-5 rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
      >
        邮箱登录
      </button>

      {notice ? (
        <p className="mt-4 rounded-md bg-mist px-3 py-2 text-sm text-stone-600">
          {notice}
        </p>
      ) : null}

      <p className="mt-4 text-sm leading-7 text-stone-600">
        当前为 MVP 演示版本：不需要密码，不发送邮件或短信，登录状态只保存在本机浏览器
        localStorage 中。
      </p>
    </form>
  );
}
