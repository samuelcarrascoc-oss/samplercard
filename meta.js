// Banner de portada: cartas de los decks más jugados (data/decks_top.json, datos de Limitless). Sin datos, queda solo el texto.
fetch("data/decks_top.json", { cache: "no-cache" }).then((r) => r.json()).then((t) => {
  const foto = (k) => { const [s, n] = k.split("/"); return `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/tpci/${s}/${s}_${n.padStart(3, "0")}_R_EN_SM.png`; };
  document.getElementById("meta-bajada").textContent = `Mira los ${t.total} decks Standard más jugados: cómo funcionan, contra quién ganan y qué cartas tenemos.`;
  document.getElementById("meta-pista").innerHTML = t.decks.slice(0, 5).map((d) => `<img src="${foto(d.carta)}" alt="">`).join("");
}).catch(() => {});
