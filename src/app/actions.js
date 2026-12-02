"use server";

import sql from "@/lib/db";
import { ORDER_RATE_LIMIT } from "@/lib/config";
import { formatNaira } from "@/lib/format";
import { isRateLimited } from "@/lib/ratelimit";
import { validateOrder } from "@/lib/validation";
import { buildOrderMessage, waLink } from "@/lib/whatsapp";

export async function placeOrder(formData) {
  try {
    // 1. Honeypot: real people never fill this hidden field
    if (String(formData.get("website") ?? "").trim() !== "") {
      return { ok: false, error: "Something went wrong. Please try again." };
    }

    // 2. Validate everything on the server
    const { ok, errors, values } = validateOrder({
      crates: formData.get("crates"),
      name: formData.get("name"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      deliveryDate: formData.get("deliveryDate"),
      notes: formData.get("notes"),
    });
    if (!ok) {
      return { ok: false, errors, error: "Please fix the highlighted fields." };
    }

    // 3. Rate limit per IP
    if (
      await isRateLimited(
        "order",
        ORDER_RATE_LIMIT.max,
        ORDER_RATE_LIMIT.windowSeconds
      )
    ) {
      return {
        ok: false,
        error:
          "Too many orders from your network. Please wait a few minutes or chat with us on WhatsApp.",
      };
    }

    // 4. Read the real price and stock from the database.
    //    The price is never taken from the browser.
    const rows =
      await sql`select price_per_crate, in_stock from settings where id = 1`;
    const settings = rows[0];
    if (!settings) {
      return {
        ok: false,
        error: "The shop is not ready yet. Please chat with us on WhatsApp.",
      };
    }

    if (!settings.in_stock) {
      return {
        ok: false,
        soldOut: true,
        error: "Sold out today. Check back tomorrow or chat on WhatsApp.",
      };
    }

    // Friendly check: tell the customer if the price moved while they typed
    const seen = formData.get("seenPrice");
    if (seen !== null && Number(seen) !== settings.price_per_crate) {
      return {
        ok: false,
        priceChanged: true,
        error: `The price just changed to ${formatNaira(
          settings.price_per_crate
        )} per crate. We updated the page. Please check your total and submit again.`,
      };
    }

    const unitPrice = settings.price_per_crate;
    const total = unitPrice * values.crates;

    // 5. Save the order with the locked price
    const inserted = await sql`
      insert into orders
        (code, name, phone, address, crates, unit_price, total, delivery_date, notes)
      values
        ('TM-' || nextval('order_seq'), ${values.name}, ${values.phone},
         ${values.address}, ${values.crates}, ${unitPrice}, ${total},
         ${values.deliveryDate}, ${values.notes || null})
      returning id, code
    `;
    const code = inserted[0].code;

    const order = {
      code,
      crates: values.crates,
      unitPrice,
      total,
      name: values.name,
      phone: values.phone,
      address: values.address,
      deliveryDate: values.deliveryDate,
      notes: values.notes,
    };

    const whatsappUrl = waLink(
      process.env.WHATSAPP_NUMBER,
      buildOrderMessage(order)
    );

    return { ok: true, order, whatsappUrl };
  } catch (error) {
    console.error("placeOrder failed:", error);
    return {
      ok: false,
      error:
        "We could not save your order. Please try again or chat with us on WhatsApp.",
    };
  }
}
