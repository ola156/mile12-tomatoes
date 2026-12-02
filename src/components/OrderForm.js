"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { placeOrder } from "@/app/actions";
import { MAX_CRATES, MAX_DAYS_AHEAD } from "@/lib/config";
import { addDays, formatDay, formatNaira, todayInLagos } from "@/lib/format";
import { validateOrder } from "@/lib/validation";
import Price from "./Price";
import { ChatIcon, CheckIcon } from "./icons";

const inputBase =
  "w-full rounded-xl border-2 bg-white px-4 py-3.5 text-base text-gray-900 outline-none placeholder:text-gray-400 focus:ring-4";

function inputClass(hasError) {
  return hasError
    ? `${inputBase} border-tomato-600 focus:border-tomato-600 focus:ring-tomato-100`
    : `${inputBase} border-gray-300 focus:border-leaf-600 focus:ring-leaf-100`;
}

function Field({ id, label, error, optional, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-base font-semibold text-gray-800"
      >
        {label}
        {optional && (
          <span className="font-normal text-gray-500"> (optional)</span>
        )}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-sm font-semibold text-tomato-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function OrderForm({ pricePerCrate, inStock }) {
  const router = useRouter();

  const [crates, setCrates] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(null);
  const [dates, setDates] = useState({ min: "", max: "" });

  useEffect(() => {
    const today = todayInLagos();
    setDates({ min: today, max: addDays(today, MAX_DAYS_AHEAD) });
  }, []);

  useEffect(() => {
    if (success) {
      document
        .getElementById("order")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [success]);

  const total = crates * pricePerCrate;

  function changeCrates(next) {
    const value = Number.isNaN(next) ? 1 : next;
    setCrates(Math.min(MAX_CRATES, Math.max(1, value)));
  }

  function resetForm() {
    setSuccess(null);
    setCrates(1);
    setName("");
    setPhone("");
    setAddress("");
    setDeliveryDate("");
    setNotes("");
    setErrors({});
    setFormError("");
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (pending || !inStock) return;
    setFormError("");

    const check = validateOrder({
      crates,
      name,
      phone,
      address,
      deliveryDate,
      notes,
    });
    if (!check.ok) {
      setErrors(check.errors);
      setFormError("Please fix the highlighted fields.");
      return;
    }
    setErrors({});

    const formData = new FormData();
    formData.set("crates", String(crates));
    formData.set("name", name);
    formData.set("phone", phone);
    formData.set("address", address);
    formData.set("deliveryDate", deliveryDate);
    formData.set("notes", notes);
    formData.set("website", website);
    formData.set("seenPrice", String(pricePerCrate));

    setPending(true);
    try {
      const result = await placeOrder(formData);

      if (result.ok) {
        setSuccess(result);
        // Try to open WhatsApp now. If the phone blocks it,
        // the success screen has a big WhatsApp button.
        try {
          window.open(result.whatsappUrl, "_blank");
        } catch {
          // ignore
        }
        return;
      }

      if (result.errors) setErrors(result.errors);
      setFormError(result.error || "Something went wrong. Please try again.");
      if (result.priceChanged || result.soldOut) router.refresh();
    } catch {
      setFormError(
        "Network problem. Please check your connection and try again."
      );
    } finally {
      setPending(false);
    }
  }

  if (success) {
    const o = success.order;
    return (
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-leaf-600 text-white">
          <CheckIcon className="h-8 w-8" />
        </span>
        <h3 className="mt-4 font-display text-3xl font-extrabold text-ink">
          Order received
        </h3>
        <p className="mt-4 text-base text-gray-600">Your order ID is</p>
        <p className="mx-auto mt-2 inline-block rounded-xl border-2 border-dashed border-leaf-600 bg-leaf-50 px-6 py-3 font-mono text-3xl font-extrabold tracking-wider text-ink">
          {o.code}
        </p>

        <dl className="mt-6 divide-y divide-gray-100 rounded-2xl border border-gray-200 text-left text-base">
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-gray-600">Crates</dt>
            <dd className="font-semibold">{o.crates}</dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-gray-600">Price per crate</dt>
            <dd className="font-semibold">{formatNaira(o.unitPrice)}</dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-gray-600">Delivery date</dt>
            <dd className="font-semibold">{formatDay(o.deliveryDate)}</dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="font-semibold text-gray-800">Total to pay</dt>
            <dd className="font-extrabold text-tomato-600">
              {formatNaira(o.total)}
            </dd>
          </div>
        </dl>

        <p className="mt-6 text-base text-gray-700">
          Tap the button below to send your order on WhatsApp. We will confirm
          your delivery fee there. You pay on delivery.
        </p>

        <a
          href={success.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex h-16 w-full items-center justify-center gap-2 rounded-xl bg-leaf-600 text-xl font-bold text-white active:bg-leaf-700"
        >
          <ChatIcon className="h-6 w-6" />
          Send order on WhatsApp
        </a>

        <button
          type="button"
          onClick={resetForm}
          className="mt-3 h-14 w-full rounded-xl border-2 border-gray-300 bg-white text-base font-semibold text-gray-800 active:bg-gray-100"
        >
          Place another order
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <fieldset
        disabled={!inStock || pending}
        className={`space-y-5 ${!inStock ? "opacity-60" : ""}`}
      >
        {/* Honeypot field. Hidden from people, bots fill it. */}
        <div
          aria-hidden="true"
          className="absolute left-[-9999px] h-0 w-0 overflow-hidden"
        >
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <h3 className="font-display text-xl font-extrabold text-ink">
          Your order
        </h3>

        <Field id="crates" label="Number of crates" error={errors.crates}>
          <div
            className={`flex h-14 items-stretch overflow-hidden rounded-xl border-2 bg-white focus-within:ring-4 ${
              errors.crates
                ? "border-tomato-600 focus-within:ring-tomato-100"
                : "border-gray-300 focus-within:border-leaf-600 focus-within:ring-leaf-100"
            }`}
          >
            <button
              type="button"
              aria-label="Remove one crate"
              onClick={() => changeCrates(crates - 1)}
              disabled={crates <= 1}
              className="w-16 shrink-0 bg-gray-100 text-3xl font-bold text-ink active:bg-gray-200 disabled:text-gray-300"
            >
              −
            </button>
            <input
              id="crates"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_CRATES}
              value={crates}
              onChange={(e) => changeCrates(parseInt(e.target.value, 10))}
              className="min-w-0 flex-1 bg-white text-center font-display text-2xl font-extrabold text-ink outline-none"
            />
            <button
              type="button"
              aria-label="Add one crate"
              onClick={() => changeCrates(crates + 1)}
              disabled={crates >= MAX_CRATES}
              className="w-16 shrink-0 bg-gray-100 text-3xl font-bold text-ink active:bg-gray-200 disabled:text-gray-300"
            >
              +
            </button>
          </div>
        </Field>

        <div className="flex items-end justify-between gap-4 rounded-2xl bg-leaf-900 p-5 text-white">
          <div>
            <p className="text-sm font-semibold text-white/70">Your total</p>
            <p className="mt-1 text-sm text-white/70">
              {crates} × {formatNaira(pricePerCrate)}
            </p>
          </div>
          <Price
            amount={total}
            className="font-display text-4xl font-extrabold tracking-tight"
          />
        </div>

        <h3 className="pt-3 font-display text-xl font-extrabold text-ink">
          Delivery details
        </h3>

        <Field id="name" label="Full name" error={errors.name}>
          <input
            id="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={inputClass(!!errors.name)}
          />
        </Field>

        <Field id="phone" label="Phone number" error={errors.phone}>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="08012345678"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={20}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className={inputClass(!!errors.phone)}
          />
        </Field>

        <Field id="address" label="Delivery address" error={errors.address}>
          <textarea
            id="address"
            rows={3}
            autoComplete="street-address"
            placeholder="House number, street, area, city"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            maxLength={300}
            aria-invalid={!!errors.address}
            aria-describedby={errors.address ? "address-error" : undefined}
            className={inputClass(!!errors.address)}
          />
        </Field>

        <Field
          id="deliveryDate"
          label="Preferred delivery date"
          error={errors.deliveryDate}
        >
          <input
            id="deliveryDate"
            type="date"
            min={dates.min || undefined}
            max={dates.max || undefined}
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            aria-invalid={!!errors.deliveryDate}
            aria-describedby={
              errors.deliveryDate ? "deliveryDate-error" : undefined
            }
            className={inputClass(!!errors.deliveryDate)}
          />
        </Field>

        <Field id="notes" label="Notes" optional error={errors.notes}>
          <textarea
            id="notes"
            rows={2}
            placeholder="Anything we should know?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={300}
            className={inputClass(!!errors.notes)}
          />
        </Field>

        <div className="flex gap-3 rounded-xl bg-leaf-50 p-4 text-base font-medium text-leaf-800">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf-600 text-white">
            <CheckIcon className="h-3.5 w-3.5" />
          </span>
          <p>
            Payment on delivery. Delivery fee depends on your location and will
            be confirmed on WhatsApp.
          </p>
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-xl bg-tomato-50 p-4 text-base font-semibold text-tomato-700"
          >
            {formError}
          </p>
        )}

        <button
          type="submit"
          className="h-16 w-full rounded-xl bg-tomato-600 text-xl font-bold text-white active:bg-tomato-700 disabled:bg-gray-300 disabled:text-gray-500"
        >
          {pending ? "Saving your order..." : "Place order"}
        </button>
        <p className="text-center text-sm text-gray-500">
          After you place your order, WhatsApp opens so you can send us your
          order details.
        </p>
      </fieldset>
    </form>
  );
}
