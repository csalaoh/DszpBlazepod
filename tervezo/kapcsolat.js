/* Belépés, mentés, átnézés. A kulcs a böngészőnek szánt, nyilvános kulcs: a hozzáférést az adatbázis szabályai (RLS) korlátozzák. */
const SB_URL = "https://rbeefxvcqpdwvojaxxwh.supabase.co", SB_KEY = "sb_publishable_VJ2EAAbmN-8KFh4j5qMkDA_JLABMdpz";
const $ = i => document.getElementById(i), T = window.TERV;
const esc = s => (s ?? "").toString().replace(/[&<>"']/g, m => "&#" + m.charCodeAt(0) + ";");
const chk = ({ data, error }) => { if (error) throw error; return data; };
const hibaSz = e => { const m = e?.message || String(e); return /fetch|network/i.test(m) ? "Nincs kapcsolat a szerverrel. Ellenőrizd az internetet, és próbáld újra." : /JWT|row-level|permission/i.test(m) ? "Lejárt a belépésed. Töltsd újra az oldalt, a félkész terved megmarad." : m; };
const nap = d => new Date(d).toLocaleDateString("hu-HU", { month: "short", day: "numeric" });
const KEZD = { sablon: "sema", ures: "szabad" }[new URLSearchParams(location.search).get("kezd")];
const param = new URLSearchParams(location.search).get("terv"), ID = /^\d+$/.test(param || "") ? +param : null;
const ALL = { bekuldve: ["Átnézésre vár", ""], kesz: ["A kollégák is látják", "jo"], vissza: ["Nem került ki", ""] };
const MEZOK = "id,nev,helyszin,podok,gyerek,megj,valasz,statusz,user_id,created_at,updated_at,profiles(full_name,email)";
const ki = t => t.profiles?.full_name || (t.profiles?.email || "").split("@")[0] || "Egy kolléga";
let sb, me, sor = null, kuldott = "", alap = "", kulcs = "";

/* A felolvasott mondatok a zárt tárban vannak, és csak az első lejátszáskor töltődnek le. A böngésző megjegyzi, így nem jön le minden alkalommal. */
const HANG = "hang/tervezo-hang.mp3", HANGTAR = "bp-tervezo-hang-1";
T.hang = async () => {
  let tar = null; try { tar = await caches.open(HANGTAR); const r = await tar.match("/" + HANG); if (r) return await r.arrayBuffer(); } catch { /* privát ablakban nincs ilyen tár */ }
  const b = chk(await sb.storage.from("blazepod").download(HANG));
  try { await tar?.put("/" + HANG, new Response(b, { headers: { "Content-Type": "audio/mpeg" } })); } catch { /* nem fér el, nem baj */ }
  return b.arrayBuffer();
};
const olvas = () => { try { return JSON.parse(localStorage.getItem(kulcs)); } catch { return null; } };
const ment = () => { if (sor || !kulcs) return; const j = JSON.stringify(T.get()); try { if (j === alap || j === kuldott) localStorage.removeItem(kulcs); else localStorage.setItem(kulcs, j); } catch { /* betelt vagy tiltott tár */ } };
const uzen = (s, baj) => { $("kesz").hidden = false; $("kesz").textContent = s; $("kesz").style.background = baj ? "#FBE9E7" : ""; };
/* Kétlépéses gomb a visszavonhatatlan lépésekhez. */
const biztos = (b, s) => { if (b.dataset.biztos) return true; const r = b.textContent; b.dataset.biztos = "1"; b.textContent = s; setTimeout(() => { if (b.isConnected && b.dataset.biztos) { delete b.dataset.biztos; b.textContent = r; } }, 6000); return false; };
const ed = () => me.role === "szerkeszto";

async function listak() {
  const L = chk(await sb.from("bp_terv").select(MEZOK).order("created_at", { ascending: false }).limit(300)), sorH = (t, sajat) => `<li><div class="ti"><b>${esc(t.nev)}</b><small>${sajat ? "" : esc(ki(t)) + ", "}${nap(t.created_at)} · ${esc(t.helyszin)}, ${+t.podok} pod, ${+t.gyerek} gyerek</small></div>${sajat ? `<span class="all ${ALL[t.statusz][1]}">${ALL[t.statusz][0]}</span>` : ""}<a class="kis" href="?terv=${+t.id}">${sajat ? "Megnézem" : "Átnézem"}</a>${sajat && t.statusz !== "kesz" ? `<button class="kis" data-torol="${+t.id}">Visszavonom</button>` : ""}${sajat && t.valasz ? `<p>Üzenet: ${esc(t.valasz)}</p>` : ""}</li>`;
  const var0 = ed() ? L.filter(t => t.statusz === "bekuldve").reverse() : [], en = L.filter(t => t.user_id === me.id && !(ed() && t.statusz === "bekuldve"));
  $("listak").innerHTML = [[`Átnézésre vár: ${var0.length}`, var0, false], ["Saját terveim", en, true]].map(([c, l, s]) => l.length ? `<section><h2>${c}</h2><ul class="tl">${l.map(t => sorH(t, s)).join("")}</ul></section>` : "").join("");
}
$("listak").addEventListener("click", async e => {
  const b = e.target.closest("[data-torol]"); if (!b || !biztos(b, "Biztosan törlöm")) return; b.disabled = true;
  try { chk(await sb.from("bp_terv").delete().eq("id", +b.dataset.torol)); await listak(); } catch (x) { b.disabled = false; b.textContent = hibaSz(x); }
});

T.kuld = async () => {
  const j = JSON.stringify(T.get()), b = $("kuld"), felirat = b.textContent; if (j === kuldott) return uzen("Ezt a tervet már beküldted. Ha változtatsz rajta, újra elküldheted.");
  b.disabled = true; b.textContent = "Küldöm…";
  try {
    const a = T.adat(); chk(await sb.from("bp_terv").insert({ ...a, terv: JSON.parse(j) })); kuldott = j; ment();
    uzen(ed() ? `Mentve: „${a.nev}”. Fent, az átnézésre várók között találod.` : `Köszönjük! A „${a.nev}” megérkezett Lacihoz. Fent, a saját terveid között látod, hol tart.`); listak().catch(() => {});
  } catch (e) { uzen("Nem sikerült elküldeni. " + hibaSz(e), true); } finally { b.disabled = false; b.textContent = felirat; }
};

/* Mentett terv megnyitása: a szerkesztő javíthatja és dönt róla, a többiek megnézhetik és átvehetik. */
async function megnyit() {
  sor = chk(await sb.from("bp_terv").select(MEZOK + ",terv").eq("id", ID).maybeSingle());
  if (!sor) { $("lap").hidden = false; $("lap").innerHTML = '<p>Ez a terv nem érhető el. Lehet, hogy közben visszavonták, vagy még nincs átnézve.</p><a class="kis" href="./">Új tervet készítek</a>'; return; }
  T.set(sor.terv); $("cim").textContent = sor.nev; document.title = sor.nev + " · DSZP Blazepod"; alap = JSON.stringify(T.get());
  const E = ed(); document.body.classList.add(E ? "atnezes" : "nezo"); if (!E) $("app").querySelectorAll("select").forEach(x => x.tabIndex = -1); $("lap").hidden = false;
  $("lap").innerHTML = `<p><b>${esc(ki(sor))}</b> terve, ${nap(sor.created_at)} ${sor.statusz === "bekuldve" ? "Átnézésre vár, a kollégák még nem látják." : sor.statusz === "vissza" ? "Nem került ki a kollégákhoz." : "A kollégák is látják."}${sor.megj ? `\nMegjegyzés: ${esc(sor.megj)}` : ""}${sor.valasz && (E || sor.user_id === me.id) ? `\nÜzenet a beküldőnek: ${esc(sor.valasz)}` : ""}</p>${E ? "" : '<button class="kis" id="atvesz">Átveszem, és átalakítom magamnak</button>'}<a class="kis" href="./">Új tervet készítek</a>`;
  if (!E) { $("atvesz").onclick = e => { if (olvas() && !biztos(e.target, "A félkész terved elvész. Mégis átveszem")) return; const j = T.get(); j.megj = ""; if (j.F.pods.length) j.F.lepes = 5; try { localStorage.setItem(kulcs, JSON.stringify(j)); location.href = "./"; } catch { e.target.textContent = "A böngésződ nem enged menteni, ezért ez itt nem megy."; } }; return; }
  $("kuldc").textContent = "Átnézés"; const k = sor.statusz === "kesz";
  $("dontes").hidden = false; $("dontes").innerHTML = `<label class="f" style="margin:0">Üzenet a beküldőnek<textarea id="valasz" maxlength="600" placeholder="Nem kötelező. Például: messzebb tettem a podokat, hogy elférjenek">${esc(sor.valasz)}</textarea></label>${k ? '<button class="zold" data-st="kesz">Mentem a javítást</button><button class="kis" data-st="vissza">Leveszem, a kollégák ne lássák</button>' : '<button class="zold" data-st="kesz">Jóváhagyom, lássák a kollégák</button><button class="kis" data-st="bekuldve">Mentem, még nem döntök</button><button class="kis" data-st="vissza">Nem teszem ki</button>'}`;
  $("dontes").onclick = async e => {
    const b = e.target.closest("[data-st]"); if (!b) return; const st = b.dataset.st, G = [...$("dontes").querySelectorAll("button")]; if (!T.adat().podok) return uzen("Legalább egy pod kell a tervbe.", true); G.forEach(x => x.disabled = true);
    try {
      const j = T.get(), r = chk(await sb.from("bp_terv").update({ ...T.adat(), terv: j, valasz: $("valasz").value.trim() || null, statusz: st, updated_at: new Date().toISOString() }).eq("id", sor.id).eq("updated_at", sor.updated_at).select("id"));
      if (!r.length) throw new Error("Ezt a tervet közben módosították vagy visszavonták. Töltsd újra az oldalt.");
      alap = JSON.stringify(j); await megnyit(); uzen({ kesz: "Kész, a kollégák mostantól látják a főoldalon.", bekuldve: "Elmentettem. A kollégák még nem látják.", vissza: "Elmentettem. A kollégák nem látják, a beküldő az üzenetedet igen." }[st]);
    } catch (x) { uzen("Nem sikerült menteni. " + hibaSz(x), true); } finally { G.forEach(x => x.disabled = false); }
  };
}
addEventListener("beforeunload", e => { if (sor && ed() && JSON.stringify(T.get()) !== alap) e.preventDefault(); });

(async () => {
  try {
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm");
    sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
    const u = (await sb.auth.getSession()).data.session?.user;
    if (!u) return location.replace("../#tervezo" + (ID ? "-" + ID : ""));
    me = chk(await sb.from("profiles").select("id,full_name,role").eq("id", u.id).single()); kulcs = "bp-terv-" + me.id;
    if (ID) await megnyit();
    else {
      alap = JSON.stringify(T.get()); const d = olvas();
      if (d) try { T.set(d); $("lap").hidden = false; $("lap").innerHTML = '<p>Ott folytatod, ahol legutóbb abbahagytad.</p><button class="kis" id="ujra">Inkább újat kezdek</button>'; $("ujra").onclick = () => { T.ujra(); ment(); $("lap").hidden = true; }; } catch { T.ujra(); }
      setInterval(ment, 3000); addEventListener("pagehide", ment); await listak();
    }
    $("var").hidden = true; $("oldal").hidden = false; dispatchEvent(new Event("resize"));
    /* Az „Új ötlet” gombjairól jövet rögtön a választott kezdés nyílik meg. A félkész üres lapos terv közben megmarad. */
    if (KEZD && !ID) { $("mod").querySelector(`[data-v=${KEZD}]`).click(); history.replaceState(null, "", "./"); $("mod").scrollIntoView({ block: "start" }); }
  } catch (e) { console.error(e); $("var").textContent = "Nem sikerült betölteni a tervezőt. " + hibaSz(e); }
})();
