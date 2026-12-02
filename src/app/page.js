import OrderForm from "@/components/OrderForm";
import Price from "@/components/Price";
import StickyOrderBar from "@/components/StickyOrderBar";
import WhatsAppFab from "@/components/WhatsAppFab";
import { ChatIcon, CheckIcon, CrateArt, TomatoMark } from "@/components/icons";
import { BUSINESS_NAME, CRATE_INFO, LOCATION } from "@/lib/config";
import sql from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";

// The page is cached for speed. It is refreshed instantly when the owner
// changes the price, and at least once a minute as a safety net.
export const revalidate = 60;

const steps = [
  {
    title: "Place your order",
    text: "Choose how many crates you want and fill in your delivery details.",
  },
  {
    title: "Confirm on WhatsApp",
    text: "Send your order on WhatsApp. We confirm your delivery fee and time.",
  },
  {
    title: "Pay on delivery",
    text: "We bring your tomatoes to your door. You pay when they arrive.",
  },
];

const promises = [
  "Pay on delivery",
  "Straight from Mile 12",
  "Delivery fee confirmed on WhatsApp",
];

export default async function HomePage() {
  const rows =
    await sql`select price_per_crate, in_stock, updated_at from settings where id = 1`;
  const settings = rows[0];
  const price = settings.price_per_crate;
  const inStock = settings.in_stock;

  const chatLink = waLink(
    process.env.WHATSAPP_NUMBER,
    "Hello, I would like to ask about your tomatoes."
  );

  return (
    <>
      {/* Top bar */}
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-4">
        <a href="#top" className="flex min-w-0 items-center gap-3">
          <TomatoMark className="h-11 w-11 shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="block font-display text-sm font-extrabold text-ink sm:text-xl">
              {BUSINESS_NAME}
            </span>
          
          </span>
        </a>
        <a
          href={chatLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 shrink-0 items-center gap-2 rounded-full border-2 border-leaf-600 px-4 text-sm font-bold text-leaf-700 active:bg-leaf-50"
        >
          <ChatIcon className="h-4 w-4" />
          <span>WhatsApp</span>
        </a>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 pb-14 pt-6 md:grid-cols-2 md:gap-14 md:pb-20 md:pt-10">
          <div>
           

            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
              Fresh tomatoes by the crate, straight from Mile 12 Market.
            </h1>

            <p className="mt-5 max-w-md text-lg leading-relaxed text-gray-600">
              See today&apos;s price, place your order in a minute and pay when
              your tomatoes arrive.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {inStock ? (
                <>
                  <a
                    href="#order"
                    className="flex h-14 items-center justify-center rounded-xl bg-tomato-600 px-8 text-lg font-bold text-white active:bg-tomato-700"
                  >
                    Order crates
                  </a>
                  <a
                    href={chatLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-14 items-center justify-center gap-2 rounded-xl border-2 border-leaf-600 px-7 text-lg font-bold text-leaf-700 active:bg-leaf-50"
                  >
                    <ChatIcon className="h-5 w-5" />
                    Ask on WhatsApp
                  </a>
                </>
              ) : (
                <a
                  href={chatLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-14 items-center justify-center gap-2 rounded-xl bg-leaf-600 px-8 text-lg font-bold text-white active:bg-leaf-700"
                >
                  <ChatIcon className="h-5 w-5" />
                  Chat on WhatsApp
                </a>
              )}
            </div>

            <ul className="mt-8 space-y-2.5">
              {promises.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-base font-medium text-gray-700"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf-600 text-white">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Today's price card */}
          <section
            aria-labelledby="price-title"
            className="overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-[0_24px_60px_-24px_rgba(18,61,32,0.45)]"
          >
            <div className="relative bg-leaf-50 px-6 pb-3 pt-12">
              <span
                className={`absolute left-5 top-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-extrabold ${
                  inStock ? "bg-leaf-600 text-white" : "bg-ink text-white"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-white" />
                {inStock ? "In Stock" : "Sold Out"}
              </span>
              <CrateArt className="mx-auto w-full max-w-[320px]" />
            </div>

            <div className="p-6">
              <h2
                id="price-title"
                className="text-base font-semibold text-gray-500"
              >
                Today&apos;s Price
              </h2>
              <p className="mt-1 flex items-baseline gap-2">
                <Price
                  amount={price}
                  className="font-display text-6xl font-extrabold tracking-tight text-tomato-600 sm:text-7xl"
                />
                <span className="text-xl font-bold text-gray-700">per crate</span>
              </p>

              <p className="mt-5 rounded-xl bg-gray-50 px-4 py-3 text-base font-semibold text-ink">
                {CRATE_INFO}
              </p>
              <p className="mt-4 text-sm text-gray-500">
                Last updated: {formatDateTime(settings.updated_at)}
              </p>
            </div>
          </section>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          aria-labelledby="how-title"
          className="bg-leaf-900 px-5 py-14 text-white md:py-20"
        >
          <div className="mx-auto max-w-5xl">
            <h2
              id="how-title"
              className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
            >
              How it works
            </h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="rounded-2xl bg-white/10 p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white font-display text-xl font-extrabold text-leaf-900">
                    {index + 1}
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-white/80">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Order */}
        <section
          id="order"
          aria-labelledby="order-title"
          className="mx-auto grid max-w-5xl scroll-mt-4 gap-8 px-5 py-14 md:grid-cols-[1fr_1.25fr] md:gap-14 md:py-20"
        >
          <div>
            <h2
              id="order-title"
              className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
            >
              Order your crates
            </h2>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-gray-600">
              Fill in your details and send your order on WhatsApp. We confirm
              the delivery fee there before we bring anything.
            </p>

            <div className="mt-8 rounded-2xl bg-leaf-50 p-5">
              <p className="text-lg font-bold text-ink">
                Prefer to talk first?
              </p>
              <p className="mt-1 text-base text-gray-600">
                Chat with us and we will help you choose.
              </p>
              <a
                href={chatLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex h-14 items-center justify-center gap-2 rounded-xl bg-leaf-600 text-lg font-bold text-white active:bg-leaf-700"
              >
                <ChatIcon className="h-5 w-5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            {!inStock && (
              <div className="mb-6 rounded-2xl border-2 border-gray-300 bg-gray-50 p-5 text-center">
                <p className="text-lg font-bold text-gray-900">
                  Sold out today. Check back tomorrow or chat on WhatsApp.
                </p>
                <a
                  href={chatLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex h-14 items-center justify-center gap-2 rounded-xl bg-leaf-600 text-lg font-bold text-white active:bg-leaf-700"
                >
                  <ChatIcon className="h-5 w-5" />
                  Chat on WhatsApp
                </a>
              </div>
            )}

            <OrderForm pricePerCrate={price} inStock={inStock} />
          </div>
        </section>
      </main>

      <footer className="bg-ink px-5 pb-28 pt-12 text-white md:pb-12">
        <div className="mx-auto flex max-w-5xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-xl font-extrabold">
              {BUSINESS_NAME}
            </p>
            <p className="mt-1 text-base text-white/70">{LOCATION}</p>
            <p className="mt-3 max-w-xs text-sm text-white/60">
              Payment on delivery. Delivery fee confirmed on WhatsApp.
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-col gap-3 text-base font-semibold"
          >
            <a href="#order" className="text-white/90">
              Order crates
            </a>
            <a href="#how-it-works" className="text-white/90">
              How it works
            </a>
            <a
              href={chatLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/90"
            >
              Chat on WhatsApp
            </a>
          </nav>
        </div>
        <p className="mx-auto mt-10 max-w-5xl border-t border-white/10 pt-6 text-sm text-white/50">
          © {new Date().getFullYear()} {BUSINESS_NAME}
        </p>
      </footer>

      <StickyOrderBar price={price} inStock={inStock} chatHref={chatLink} />
      <WhatsAppFab href={chatLink} />
    </>
  );
}
