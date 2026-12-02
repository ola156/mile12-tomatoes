import Link from "next/link";
import AdminLogin from "@/components/AdminLogin";
import {
  PriceForm,
  StatusSelect,
  StockToggle,
} from "@/components/AdminControls";
import { BUSINESS_NAME, ORDER_STATUSES } from "@/lib/config";
import sql from "@/lib/db";
import { formatDateTime, formatDay, formatNaira } from "@/lib/format";
import { isAdmin } from "@/lib/session";
import { customerWhatsAppNumber, waLink } from "@/lib/whatsapp";
import { logout } from "./actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage({ searchParams }) {
  if (!(await isAdmin())) {
    return <AdminLogin />;
  }

  const params = await searchParams;
  const status = ORDER_STATUSES.includes(params?.status)
    ? params.status
    : "all";

  const [settingsRows, historyRows, orders, todayRows, statusRows] =
    await Promise.all([
      sql`select price_per_crate, in_stock, updated_at from settings where id = 1`,
      sql`select id, price, changed_at from price_history order by changed_at desc, id desc limit 20`,
      sql`
        select id, code, name, phone, address, crates, unit_price, total,
               delivery_date::text as delivery_date, notes, status, created_at
        from orders
        where (${status}::text = 'all' or status = ${status}::text)
        order by created_at desc, id desc
        limit 200
      `,
      sql`
        select count(*)::int as n
        from orders
        where (created_at at time zone 'Africa/Lagos')::date
              = (now() at time zone 'Africa/Lagos')::date
      `,
      sql`select status, count(*)::int as n from orders group by status`,
    ]);

  const settings = settingsRows[0];
  const todayCount = todayRows[0].n;
  const counts = Object.fromEntries(statusRows.map((r) => [r.status, r.n]));
  const totalCount = statusRows.reduce((sum, r) => sum + r.n, 0);

  const filters = [
    { key: "all", label: "All", count: totalCount },
    ...ORDER_STATUSES.map((s) => ({
      key: s,
      label: s.charAt(0).toUpperCase() + s.slice(1),
      count: counts[s] || 0,
    })),
  ];

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 pb-16 pt-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Admin</h1>
          <p className="text-sm text-gray-600">{BUSINESS_NAME}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex h-11 items-center rounded-xl border-2 border-gray-300 px-4 text-sm font-semibold text-gray-800"
          >
            View site
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="h-11 rounded-xl bg-gray-900 px-4 text-sm font-semibold text-white"
            >
              Log out
            </button>
          </form>
        </div>
      </header>

      {/* Price */}
      <section className="rounded-2xl border border-gray-200 p-5 shadow-sm">
        <h2 className="text-lg font-extrabold text-gray-900">Price</h2>
        <p className="mb-4 mt-1 text-base text-gray-600">
          Today&apos;s price is{" "}
          <span className="font-extrabold text-tomato-600">
            {formatNaira(settings.price_per_crate)}
          </span>{" "}
          per crate. Last updated {formatDateTime(settings.updated_at)}.
        </p>
        <PriceForm currentPrice={settings.price_per_crate} />
      </section>

      {/* Stock */}
      <section className="rounded-2xl border border-gray-200 p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-extrabold text-gray-900">Stock</h2>
        <StockToggle inStock={settings.in_stock} />
      </section>

      {/* Orders */}
      <section>
        <h2 className="text-lg font-extrabold text-gray-900">Orders</h2>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-tomato-50 p-4">
            <p className="text-sm font-semibold text-tomato-700">
              Received today
            </p>
            <p className="text-4xl font-extrabold text-tomato-600">
              {todayCount}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-800">
              Waiting (status new)
            </p>
            <p className="text-4xl font-extrabold text-amber-700">
              {counts.new || 0}
            </p>
          </div>
        </div>

        <nav
          aria-label="Filter orders by status"
          className="mt-4 flex flex-wrap gap-2"
        >
          {filters.map((f) => (
            <Link
              key={f.key}
              href={f.key === "all" ? "/admin" : `/admin?status=${f.key}`}
              className={`flex h-11 items-center rounded-full border-2 px-4 text-sm font-bold ${
                status === f.key
                  ? "border-leaf-600 bg-leaf-600 text-white"
                  : "border-gray-300 bg-white text-gray-800"
              }`}
            >
              {f.label} ({f.count})
            </Link>
          ))}
        </nav>

        {orders.length === 0 ? (
          <p className="mt-5 rounded-2xl bg-gray-50 p-6 text-center text-base text-gray-600">
            No orders to show.
          </p>
        ) : (
          <ul className="mt-5 space-y-4">
            {orders.map((o) => {
              const message = `Hello ${o.name}, this is ${BUSINESS_NAME}. About your order ${o.code} for ${o.crates} crate${
                o.crates > 1 ? "s" : ""
              }, total ${formatNaira(o.total)}.`;
              return (
                <li
                  key={o.id}
                  className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xl font-extrabold text-gray-900">
                        {o.code}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDateTime(o.created_at)}
                      </p>
                    </div>
                    <p className="text-right text-2xl font-extrabold text-leaf-700">
                      {formatNaira(o.total)}
                    </p>
                  </div>

                  <dl className="mt-3 space-y-1.5 text-base">
                    <div className="flex gap-2">
                      <dt className="w-24 shrink-0 text-gray-500">Name</dt>
                      <dd className="font-semibold">{o.name}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-24 shrink-0 text-gray-500">Phone</dt>
                      <dd>
                        <a
                          href={`tel:${o.phone}`}
                          className="font-bold text-tomato-600 underline"
                        >
                          {o.phone}
                        </a>
                      </dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-24 shrink-0 text-gray-500">Crates</dt>
                      <dd className="font-semibold">
                        {o.crates} at {formatNaira(o.unit_price)}
                      </dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-24 shrink-0 text-gray-500">Address</dt>
                      <dd className="whitespace-pre-wrap">{o.address}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-24 shrink-0 text-gray-500">Deliver on</dt>
                      <dd className="font-semibold">
                        {formatDay(o.delivery_date)}
                      </dd>
                    </div>
                    {o.notes && (
                      <div className="flex gap-2">
                        <dt className="w-24 shrink-0 text-gray-500">Notes</dt>
                        <dd className="whitespace-pre-wrap">{o.notes}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <StatusSelect id={o.id} status={o.status} />
                    <a
                      href={waLink(customerWhatsAppNumber(o.phone), message)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-12 items-center justify-center rounded-xl bg-leaf-600 text-base font-bold text-white active:bg-leaf-700"
                    >
                      💬 WhatsApp
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Price history */}
      <section className="rounded-2xl border border-gray-200 p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-extrabold text-gray-900">
          Price history
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead>
              <tr className="border-b border-gray-200 text-sm text-gray-500">
                <th className="py-2 pr-4 font-semibold">Date and time</th>
                <th className="py-2 font-semibold">Price per crate</th>
              </tr>
            </thead>
            <tbody>
              {historyRows.map((h) => (
                <tr key={h.id} className="border-b border-gray-100">
                  <td className="py-2.5 pr-4">{formatDateTime(h.changed_at)}</td>
                  <td className="py-2.5 font-bold">{formatNaira(h.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
