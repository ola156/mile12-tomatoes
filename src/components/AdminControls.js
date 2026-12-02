"use client";

import { useActionState, useState, useTransition } from "react";
import { setOrderStatus, setStock, updatePrice } from "@/app/admin/actions";
import { ORDER_STATUSES } from "@/lib/config";

export function PriceForm({ currentPrice }) {
  const [state, formAction, pending] = useActionState(updatePrice, null);

  return (
    <form action={formAction} className="space-y-3">
      <label
        htmlFor="price"
        className="block text-base font-semibold text-gray-800"
      >
        New price per crate (naira)
      </label>
      <input
        key={currentPrice}
        id="price"
        name="price"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        defaultValue={currentPrice}
        required
        className="h-20 w-full rounded-xl border-2 border-gray-300 px-4 text-center text-4xl font-extrabold text-gray-900 outline-none focus:border-tomato-600 focus:ring-4 focus:ring-tomato-100"
      />
      <button
        type="submit"
        disabled={pending}
        className="h-16 w-full rounded-xl bg-tomato-600 text-xl font-bold text-white active:bg-tomato-700 disabled:bg-gray-300"
      >
        {pending ? "Saving..." : "Save price"}
      </button>
      {state?.message && (
        <p
          role="status"
          className={`rounded-xl p-3 text-base font-semibold ${
            state.ok
              ? "bg-leaf-50 text-leaf-700"
              : "bg-tomato-50 text-tomato-700"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}

export function StockToggle({ inStock }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function toggle() {
    setError("");
    startTransition(async () => {
      const result = await setStock(!inStock);
      if (!result?.ok) setError(result?.message || "Could not update stock.");
    });
  }

  return (
    <div className="space-y-3">
      <p className="text-base font-semibold text-gray-800">
        Right now:{" "}
        <span className={inStock ? "text-leaf-700" : "text-tomato-700"}>
          {inStock ? "In Stock" : "Sold Out"}
        </span>
      </p>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        className={`h-16 w-full rounded-xl text-xl font-bold text-white disabled:bg-gray-300 ${
          inStock
            ? "bg-gray-900 active:bg-black"
            : "bg-leaf-600 active:bg-leaf-700"
        }`}
      >
        {pending
          ? "Saving..."
          : inStock
            ? "Mark as Sold Out"
            : "Mark as In Stock"}
      </button>
      {error && (
        <p role="alert" className="text-base font-semibold text-tomato-700">
          {error}
        </p>
      )}
    </div>
  );
}

const statusStyles = {
  new: "border-amber-400 bg-amber-50 text-amber-800",
  confirmed: "border-blue-400 bg-blue-50 text-blue-800",
  delivered: "border-leaf-600 bg-leaf-50 text-leaf-700",
  cancelled: "border-gray-400 bg-gray-100 text-gray-700",
};

export function StatusSelect({ id, status }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function onChange(event) {
    const next = event.target.value;
    setError("");
    startTransition(async () => {
      const result = await setOrderStatus(id, next);
      if (!result?.ok) setError(result?.message || "Could not update status.");
    });
  }

  return (
    <div>
      <select
        key={status}
        aria-label="Order status"
        defaultValue={status}
        onChange={onChange}
        disabled={pending}
        className={`h-12 w-full rounded-xl border-2 px-3 text-base font-bold capitalize ${
          statusStyles[status] || statusStyles.new
        }`}
      >
        {ORDER_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-1 text-sm font-semibold text-tomato-700">
          {error}
        </p>
      )}
    </div>
  );
}
