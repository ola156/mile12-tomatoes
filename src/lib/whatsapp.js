import { formatDay, formatNaira } from "./format";

export function waLink(number, text) {
  const digits = String(number || "").replace(/\D/g, "");
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}

// 08012345678 -> 2348012345678
export function customerWhatsAppNumber(localPhone) {
  return "234" + String(localPhone).replace(/^0/, "");
}

export function buildOrderMessage(order) {
  const lines = [
    `*New order ${order.code}*`,
    `Crates: ${order.crates}`,
    `Price per crate: ${formatNaira(order.unitPrice)}`,
    `Total: ${formatNaira(order.total)} (pay on delivery)`,
    `Name: ${order.name}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}`,
    `Delivery date: ${formatDay(order.deliveryDate)}`,
  ];
  if (order.notes) lines.push(`Notes: ${order.notes}`);
  lines.push("", "Please confirm my delivery fee. Thank you.");
  return lines.join("\n");
}
