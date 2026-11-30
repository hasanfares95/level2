export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const assetResponse = await env.ASSETS.fetch(request);

    const contentType = assetResponse.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) {
      return assetResponse;
    }

    // 1. Read visitor IP location from Cloudflare's edge (or ?suburb= in URL)
    const cf = request.cf || {};
    let suburb = url.searchParams.get("suburb") || cf.city || "Sydney";

    // 2. Refine Cloudflare's IP coordinates to the exact suburb
    if (!url.searchParams.get("suburb") && cf.latitude && cf.longitude) {
      try {
        const geoUrl = `https://openstreetmap.org{cf.latitude}&lon=${cf.longitude}&zoom=16`;
        const geoRes = await fetch(geoUrl, {
          headers: {
            "User-Agent": "Level2ElectricianSite/1.0",
            "Accept-Language": "en"
          }
        });
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          const addr = geoData.address || {};
          suburb = addr.suburb || addr.town || addr.village || addr.neighbourhood || suburb;
        }
      } catch (e) {}
    }

    // 3. Inject the suburb into your HTML before sending it to the visitor
    const rewritten = new HTMLRewriter()
      .on("title", {
        element(el) {
          el.setInnerContent(`24/7 Level 2 Electrician in ${suburb}`);
        }
      })
      .on("#top-suburb, #hero-suburb, #form-suburb, #bottom-suburb", {
        element(el) {
          el.setInnerContent(suburb);
        }
      })
      .on("#cust-suburb", {
        element(el) {
          el.setAttribute("value", suburb);
        }
      })
      .transform(assetResponse);

    // 4. Disable caching so every visitor sees their own location
    const headers = new Headers(rewritten.headers);
    headers.set("Cache-Control", "no-store, no-cache, must-revalidate");

    return new Response(rewritten.body, {
      status: rewritten.status,
      headers
    });
  }
};
