"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { BUSINESS_NAME } from "@/lib/config";

export default function AdminLogin() {
  const [state, formAction, pending] = useActionState(login, null);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
      <div className="rounded-2xl border border-gray-200 p-6 shadow-sm">
        <p className="text-5xl" aria-hidden="true">
          🍅
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-gray-900">
          Admin login
        </h1>
        <p className="text-base text-gray-600">{BUSINESS_NAME}</p>

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-base font-semibold text-gray-800"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-xl border-2 border-gray-300 px-4 py-3.5 text-base outline-none focus:border-leaf-600 focus:ring-4 focus:ring-leaf-100"
            />
          </div>

          {state?.error && (
            <p
              role="alert"
              className="rounded-xl bg-tomato-50 p-3 text-base font-semibold text-tomato-700"
            >
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="h-14 w-full rounded-xl bg-leaf-600 text-lg font-bold text-white active:bg-leaf-700 disabled:bg-gray-300"
          >
            {pending ? "Checking..." : "Log in"}
          </button>
        </form>
      </div>
    </main>
  );
}
