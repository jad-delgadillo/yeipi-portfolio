export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://el.yeipi.co"
).replace(/\/$/, "");

// Cal.com booking link ("user/event"). NEXT_PUBLIC_CAL_LINK overrides it; an empty value shows the email form.
// Temporary: Jorge's calendar until JP has his own Cal.com account.
export const calLink = process.env.NEXT_PUBLIC_CAL_LINK ?? "jorge-delgadillo-zawyok/platiquemos";
