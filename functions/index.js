/**
 * Cloudflare Pages Function: GET /
 * Geo-redirects visitors based on Cloudflare country header (request.cf.country)
 * with Accept-Language fallback for local/unknown requests.
 *
 * IR (Iran) or Persian browser preference -> /fa/
 * Everyone else -> /en/
 */
export async function onRequestGet(context) {
    const { request } = context;
    const url = new URL(request.url);
    const forced = (url.searchParams.get("lang") || "").toLowerCase();

    if (forced === "fa") {
        return Response.redirect(new URL("/fa/", url.origin), 302);
    }
    if (forced === "en") {
        return Response.redirect(new URL("/en/", url.origin), 302);
    }

    const country = (
        (request.cf && request.cf.country) ||
        request.headers.get("CF-IPCountry") ||
        ""
    ).toUpperCase();

    const acceptLang = (request.headers.get("Accept-Language") || "").toLowerCase();
    const prefersPersian = acceptLang.startsWith("fa") || acceptLang.includes(",fa");

    const target = country === "IR" || (!country && prefersPersian) ? "/fa/" : "/en/";

    return new Response(null, {
        status: 302,
        headers: {
            Location: new URL(target, url.origin).toString(),
            "Cache-Control": "private, max-age=0, no-store",
            Vary: "CF-IPCountry, Accept-Language",
        },
    });
}
