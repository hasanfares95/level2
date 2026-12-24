export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/call-log" && request.method === "POST") {
      const data = await request.json().catch(() => ({}));
      const sydneyTime = new Date().toLocaleString("en-AU", {
        timeZone: "Australia/Sydney"
      });

      console.log("CALL CLICK:", JSON.stringify({
        time: sydneyTime,
        pagePath: data.pagePath || "/",
        pageSuburb: data.pageSuburb || "Unknown",
        visitorSuburb: request.cf?.city || "Unknown",
        visitorPostcode: request.cf?.postalCode || "Unknown",
        button: data.buttonText || ""
      }));

      return new Response("ok", { status: 200 });
    }

    return env.ASSETS.fetch(request);
  }
};
