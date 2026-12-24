import re

with open("template.html", "r", encoding="utf-8") as f:
    template = f.read()

with open("suburbs.txt", "r", encoding="utf-8") as f:
    suburbs = [line.strip() for line in f if line.strip()]

for suburb in suburbs:
    slug = re.sub(r"[^a-z0-9]+", "-", suburb.lower()).strip("-")
    html = template.replace("{{SUBURB}}", suburb).replace("{{SUBURB_UPPER}}", suburb.upper())
    with open(f"{slug}.html", "w", encoding="utf-8") as out:
        out.write(html)

print(f"Done! Created {len(suburbs)} suburb pages.")
