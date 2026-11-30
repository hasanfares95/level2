export async function onRequest(context) {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("text/html")) {
    return response;
  }

  const url = new URL(context.request.url);
  const cf = context.request.cf || {};
  const suburb = url.searchParams.get("suburb") || cf.city || "";
  const postcode = cf.postalCode || "";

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
