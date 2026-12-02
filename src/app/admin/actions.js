"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  LOGIN_RATE_LIMIT,
  MAX_PRICE,
  MIN_PRICE,
  ORDER_STATUSES,
} from "@/lib/config";
import sql from "@/lib/db";
import { formatNaira } from "@/lib/format";
import { isRateLimited } from "@/lib/ratelimit";
import {
  createSession,
  destroySession,
  isAdmin,
  passwordMatches,
  requireAdmin,
} from "@/lib/session";

export async function login(prevState, formData) {
  if (
    await isRateLimited(
      "login",
      LOGIN_RATE_LIMIT.max,
      LOGIN_RATE_LIMIT.windowSeconds
    )
  ) {
    return {
      error: "Too many attempts. Please wait 15 minutes and try again.",
    };
  }

  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    return { error: "Wrong password. Please try again." };
  }

  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin");
}

export async function updatePrice(prevState, formData) {
  if (!(await isAdmin())) {
    return {
      ok: false,
      message: "Your session ended. Please refresh the page and log in again.",
    };
  }

  const raw = String(formData.get("price") ?? "").replace(/[,\s₦]/g, "");
  if (!/^\d+$/.test(raw)) {
    return { ok: false, message: "Please enter the price as numbers only." };
  }

  const price = parseInt(raw, 10);
  if (price < MIN_PRICE || price > MAX_PRICE) {
    return {
      ok: false,
      message: `Price must be between ${formatNaira(MIN_PRICE)} and ${formatNaira(
        MAX_PRICE
      )}.`,
    };
  }

  try {
    const rows = await sql`select price_per_crate from settings where id = 1`;
    if (rows[0]?.price_per_crate === price) {
      return {
        ok: true,
        message: `The price is already ${formatNaira(price)}.`,
      };
    }

    await sql.transaction([
      sql`update settings set price_per_crate = ${price}, updated_at = now() where id = 1`,
      sql`insert into price_history (price) values (${price})`,
    ]);

    revalidatePath("/");
    revalidatePath("/admin");

    return {
      ok: true,
      message: `Price updated to ${formatNaira(price)}. Customers can see it now.`,
    };
  } catch (error) {
    console.error("updatePrice failed:", error);
    return { ok: false, message: "Could not save the price. Please try again." };
  }
}

export async function setStock(inStock) {
  await requireAdmin();
  if (typeof inStock !== "boolean") {
    return { ok: false, message: "Invalid value." };
  }

  try {
    await sql`update settings set in_stock = ${inStock}, updated_at = now() where id = 1`;
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    console.error("setStock failed:", error);
    return { ok: false, message: "Could not update stock. Please try again." };
  }
}

export async function setOrderStatus(id, status) {
  await requireAdmin();
  if (!Number.isInteger(id) || !ORDER_STATUSES.includes(status)) {
    return { ok: false, message: "Invalid order or status." };
  }

  try {
    await sql`update orders set status = ${status} where id = ${id}`;
    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    console.error("setOrderStatus failed:", error);
    return { ok: false, message: "Could not update the status." };
  }
}
