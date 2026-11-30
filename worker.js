export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("text/html")) {
      return response;
    }

    const url = new URL(request.url);
    const suburb = url.searchParams.get("suburb") || (request.cf && request.cf.city) || "";
    const postcode = (request.cf && request.cf.postalCode) || "";

    if (!suburb) {
      return response;
    }

    const fullSuburb = postcode ? `${suburb} ${postcode}` : suburb;

    return new HTMLRewriter()
      .on("title", {
        element(el) {
          el.setInnerContent(`Level 2 Electrical in ${suburb} | Accredited Service Provider (ASP)`);
        }
      })
      .on("#header-location", {
        element(el) {
          el.setInnerContent(` in ${suburb}`);
        }
      })
      .on("#hero-location", {
        element(el) {
          el.setInnerContent(` in ${suburb}`);
        }
      })
      .on("#asp-badge", {
        element(el) {
          el.setInnerContent(`Accredited Service Provider (ASP Level 2) in ${suburb}`);
        }
      })
      .on("#suburb", {
        element(el) {
          el.setAttribute("value", fullSuburb);
        }
      })
      .transform(response);
  }
};
