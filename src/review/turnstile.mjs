// The Cloudflare Turnstile site key that the chemistry review form shows its spam check with. The
// site key is public; its secret is the TURNSTILE_SECRET_KEY variable of the Pages project.
//
// This is the "Quachem chemistry checks" widget (Managed mode), whose hostnames are quachem.org and
// quachem-website.pages.dev, so it also works on the Pages preview deployments.
//
// To test locally, where the widget's hostnames do not match, use Cloudflare's test site key
// 1x00000000000000000000AA with the test secret 1x0000000000000000000000000000000AA
// (https://developers.cloudflare.com/turnstile/troubleshooting/testing/).
export const TURNSTILE_SITE_KEY = "0x4AAAAAAGmmFUfTIaH9DePo";
