// The Cloudflare Turnstile site key that the chemistry review form shows its spam check with. The
// site key is public; its secret is the TURNSTILE_SECRET_KEY variable of the Pages project.
//
// REPLACE THIS before the form goes live: create a Turnstile widget for quachem.org in the
// Cloudflare dashboard (Turnstile > Add widget, Managed mode) and paste its site key here.
//
// The value below is Cloudflare's documented test site key that always passes
// (https://developers.cloudflare.com/turnstile/troubleshooting/testing/). It works on any host,
// localhost included, together with the test secret 1x0000000000000000000000000000000AA. With the
// production secret, its tokens fail verification, so the form cannot be used until the real
// key is here.
export const TURNSTILE_SITE_KEY = "1x00000000000000000000AA";
