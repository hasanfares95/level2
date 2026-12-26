export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();

    // 1. Block hidden file scanners (.git, .env, etc.) silently
    if (url.pathname.startsWith("/.")) {
      return new Response("Not Found", { status: 404 });
    }

    // 2. Log call button clicks
    if (url.pathname === "/api/call-log" && request.method === "POST") {
      const data = await request.json().catch(() => ({}));
      const sydneyTime = new Date().toLocaleString("en-AU", {
        timeZone: "Australia/Sydney"
      });
      const search = data.pageSearch || "";
      const isGoogleAd = search.includes("gclid=") || search.includes("gad_source=");

      console.log("CALL CLICK:", JSON.stringify({
        time: sydneyTime,
        source: isGoogleAd ? "GOOGLE AD" : "Direct / Organic",
        host: hostname,
        pagePath: data.pagePath || "/",
        pageSuburb: data.pageSuburb || "Unknown",
        visitorSuburb: request.cf?.city || "Unknown",
        visitorPostcode: request.cf?.postalCode || "Unknown",
        button: data.buttonText || ""
      }));

      return new Response("ok", { status: 200 });
    }

    // 3. Serve matching static suburb page for any [suburb].level2electriciannsw.com.au link
    const rootDomain = "level2electriciannsw.com.au";
    if (
      hostname.endsWith("." + rootDomain) &&
      hostname !== "www." + rootDomain &&
      (url.pathname === "/" || url.pathname === "")
    ) {
      const subSlug = hostname.slice(0, -(rootDomain.length + 1));

      // Try clean URL first (e.g. /bexley), then .html fallback
      let res = await env.ASSETS.fetch(new Request(`https://${rootDomain}/${subSlug}`));
      if (!res.ok) {
        res = await env.ASSETS.fetch(new Request(`https://${rootDomain}/${subSlug}.html`));
      }

      if (res.ok) {
        return new Response(res.body, {
          status: 200,
          headers: res.headers
        });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
