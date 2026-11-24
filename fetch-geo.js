const https = require("https");
const fs   = require("fs");
const path = require("path");

const url = "https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/NUTS_RG_20M_2021_4326_LEVL_2.geojson";
const outDir  = path.join(__dirname, "public", "data");
const outFile = path.join(outDir, "portugal-regions.geojson");

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

https.get(url, res => {
  let raw = "";
  res.on("data", c => raw += c);
  res.on("end", () => {
    const all = JSON.parse(raw);
    const pt  = all.features.filter(f => f.properties && f.properties.CNTR_CODE === "PT");
    const out = { type: "FeatureCollection", features: pt };
    fs.writeFileSync(outFile, JSON.stringify(out), "utf8");
    console.log("OK: " + pt.length + " regions saved");
    pt.forEach(f => console.log(" -", f.properties.NUTS_NAME || f.properties.NAME_LATN, "|", f.properties.NUTS_ID));
  });
}).on("error", e => { console.error("ERR", e.message); process.exit(1); });
