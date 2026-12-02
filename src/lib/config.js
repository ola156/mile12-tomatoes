// Change the business name here. The whole site updates.
export const BUSINESS_NAME = "Mile 12 Alhaji Tomatoes";

export const LOCATION = "Mile 12 Market, Lagos";
export const SITE_DESCRIPTION =
  "Order fresh tomatoes by the crate from Mile 12 Market, Lagos. See today's price, order in one minute and pay on delivery.";
export const CRATE_INFO = "1 crate = 6 to 7 paint rubbers";
export const TIMEZONE = "Africa/Lagos";

export const MAX_CRATES = 200;
export const MIN_PRICE = 1000;
export const MAX_PRICE = 1000000;
export const MAX_DAYS_AHEAD = 60;

// Rate limits per IP address (many phones share one IP on mobile networks,
// so keep these generous)
export const ORDER_RATE_LIMIT = { max: 8, windowSeconds: 900 };
export const LOGIN_RATE_LIMIT = { max: 5, windowSeconds: 900 };

export const ORDER_STATUSES = ["new", "confirmed", "delivered", "cancelled"];
