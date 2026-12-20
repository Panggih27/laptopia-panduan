// Pencarian sederhana di sisi browser: memeriksa judul, ringkasan, dan teks tiap halaman.
(() => {
  const input = document.getElementById("q");
  const list = document.getElementById("hasil");
  if (!input || !list) return;
  let index = null;
  const load = () => index || (index = fetch("assets/search-index.json").then((r) => r.json()).catch(() => []));
  const norm = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  const show = async () => {
    const words = norm(input.value).split(/\s+/).filter((w) => w.length > 1);
    if (!words.length) { list.hidden = true; list.innerHTML = ""; return; }
    const pages = await load();
    const scored = pages.map((p) => {
      const title = norm(p.title), summary = norm(p.summary), text = norm(p.text);
      let score = 0;
      for (const w of words) {
        if (title.includes(w)) score += 5; else if (summary.includes(w)) score += 3; else if (text.includes(w)) score += 1; else return null;
      }
      return { p, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8);
    list.innerHTML = scored.length
      ? scored.map(({ p }) => `<li><a href="${p.url}"><strong></strong><small></small></a></li>`).join("")
      : "<li><a href=\"#\" tabindex=\"-1\"><small>Tidak ada yang cocok.</small></a></li>";
    scored.forEach(({ p }, i) => { const a = list.children[i].firstElementChild; a.firstElementChild.textContent = p.title; a.lastElementChild.textContent = `${p.group} · ${p.summary}`; });
    list.hidden = false;
  };
  input.addEventListener("input", show);
  input.addEventListener("keydown", (e) => { if (e.key === "Escape") { list.hidden = true; input.blur(); } });
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) list.hidden = true; });
})();
