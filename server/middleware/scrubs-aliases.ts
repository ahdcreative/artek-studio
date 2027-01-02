const SCRUB_ALIASES = ['/boutique', '/showroom', '/shop', '/apparel', '/lookbook'] as const;

export default defineEventHandler((event) => {
    const url = getRequestURL(event);
    const lowerPath = url.pathname.toLowerCase();

    for (const alias of SCRUB_ALIASES) {
        if (lowerPath === alias || lowerPath === `${alias}/`) {
            return sendRedirect(event, `/scrubs${url.search}`, 301);
        }
        if (lowerPath.startsWith(`${alias}/`)) {
            const rest = url.pathname.slice(alias.length);
            return sendRedirect(event, `/scrubs${rest}${url.search}`, 301);
        }
    }
});