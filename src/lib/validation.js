import { MAX_CRATES, MAX_DAYS_AHEAD } from "./config";
import { addDays, todayInLagos } from "./format";

const PHONE_RE = /^0(70|80|81|90|91)\d{8}$/;

function clean(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

// Turns +234 80..., 234 80..., 080... into the local format 080XXXXXXXX
export function normalizePhone(raw) {
  let p = String(raw ?? "").replace(/[\s\-().]/g, "");
  if (p.startsWith("+234")) {
    const rest = p.slice(4);
    p = rest.startsWith("0") ? rest : "0" + rest;
  } else if (p.startsWith("234")) {
    const rest = p.slice(3);
    p = rest.startsWith("0") ? rest : "0" + rest;
  }
  return p;
}

export function validateOrder(input) {
  const errors = {};

  const name = clean(input.name).replace(/\s+/g, " ");
  const phone = normalizePhone(clean(input.phone));
  const address = clean(input.address);
  const notes = clean(input.notes);
  const deliveryDate = clean(input.deliveryDate);
  const crates = Number(input.crates);

  if (!Number.isInteger(crates) || crates < 1 || crates > MAX_CRATES) {
    errors.crates = `Please choose between 1 and ${MAX_CRATES} crates.`;
  }

  if (name.length < 2 || name.length > 80) {
    errors.name = "Please enter your full name.";
  }

  if (!PHONE_RE.test(phone)) {
    errors.phone =
      "Enter a valid Nigerian phone number, like 08012345678 or +2348012345678.";
  }

  if (address.length < 10 || address.length > 300) {
    errors.address =
      "Please enter your full delivery address (at least 10 characters).";
  }

  const today = todayInLagos();
  const latest = addDays(today, MAX_DAYS_AHEAD);
  const dateOk =
    /^\d{4}-\d{2}-\d{2}$/.test(deliveryDate) &&
    new Date(`${deliveryDate}T00:00:00Z`).toISOString().slice(0, 10) ===
      deliveryDate;
  if (!dateOk) {
    errors.deliveryDate = "Please pick a delivery date.";
  } else if (deliveryDate < today) {
    errors.deliveryDate = "Delivery date must be today or later.";
  } else if (deliveryDate > latest) {
    errors.deliveryDate = `Please pick a date within the next ${MAX_DAYS_AHEAD} days.`;
  }

  if (notes.length > 300) {
    errors.notes = "Notes are too long. Please keep it under 300 characters.";
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    values: { name, phone, address, crates, deliveryDate, notes },
  };
}
