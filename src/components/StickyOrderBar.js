import Price from "./Price";

// A bar fixed to the bottom of the screen on phones, so the price and the
// order button are always one tap away.
export default function StickyOrderBar({ price, inStock, chatHref }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-4">
        <div className="leading-tight">
          <Price
            amount={price}
            className="font-display text-2xl font-extrabold text-tomato-600"
          />
          <p className="text-xs font-medium text-gray-500">per crate today</p>
        </div>
        {inStock ? (
          <a
            href="#order"
            className="flex h-12 flex-1 items-center justify-center rounded-xl bg-tomato-600 text-base font-bold text-white active:bg-tomato-700"
          >
            Order crates
          </a>
        ) : (
          <a
            href={chatHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 flex-1 items-center justify-center rounded-xl bg-gray-900 text-base font-bold text-white"
          >
            Sold out today
          </a>
        )}
      </div>
    </div>
  );
}
