/**
 * Cloudflare Pages Function: POST /api/contact
 *
 * Required environment secrets in Cloudflare Pages dashboard:
 *   - TELEGRAM_BOT_TOKEN
 *   - TELEGRAM_CHAT_ID
 */

const JSON_HEADERS = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
};

function jsonResponse(payload, status = 200) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: JSON_HEADERS,
    });
}

function cleanText(value, maxLen = 500) {
    if (typeof value !== "string") return "";
    return value.replace(/\r\n/g, "\n").trim().slice(0, maxLen);
}

function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

export async function onRequestPost(context) {
    const { request, env } = context;

    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
        return jsonResponse(
            { ok: false, error: "Server configuration is incomplete." },
            500
        );
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
    }

    // Simple honeypot check for spam bots
    if (cleanText(body.website_hp, 100)) {
        return jsonResponse({ ok: true });
    }

    const name = cleanText(body.name, 120);
    const contact = cleanText(body.contact, 120);
    const service = cleanText(body.service, 120);
    const plan = cleanText(body.plan, 120);
    const siteUrl = cleanText(body.site_url, 250);
    const social = cleanText(body.social, 200);
    const message = cleanText(body.message, 1500);
    const lang = cleanText(body.lang, 10) || "fa";

    if (!name || !contact || !service) {
        return jsonResponse(
            { ok: false, error: "Missing required fields." },
            400
        );
    }

    const lines = [
        "📩 <b>درخواست مشاوره جدید — soheilabbasnia.ir</b>",
        "",
        `👤 <b>نام:</b> ${escapeHtml(name)}`,
        `📞 <b>تماس / تلگرام:</b> ${escapeHtml(contact)}`,
        `🛠 <b>نوع خدمت:</b> ${escapeHtml(service)}`,
    ];

    if (plan) lines.push(`💼 <b>پلن انتخاب‌شده:</b> ${escapeHtml(plan)}`);
    if (siteUrl) lines.push(`🌐 <b>آدرس سایت:</b> ${escapeHtml(siteUrl)}`);
    if (social) lines.push(`📱 <b>شبکه‌های اجتماعی:</b> ${escapeHtml(social)}`);
    if (message) {
        lines.push("", `📝 <b>توضیحات:</b>`, escapeHtml(message));
    }
    lines.push("", `🌍 <i>Language: ${escapeHtml(lang)}</i>`);

    const telegramEndpoint = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`;

    const tgResp = await fetch(telegramEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text: lines.join("\n"),
            parse_mode: "HTML",
            disable_web_page_preview: true,
        }),
    });

    if (!tgResp.ok) {
        return jsonResponse(
            { ok: false, error: "Failed to deliver message." },
            502
        );
    }

    return jsonResponse({ ok: true });
}
