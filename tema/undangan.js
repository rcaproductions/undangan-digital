/* Mesin undangan RCA Productions: dipakai semua tema.
   Data tiap undangan ada di window.D pada file tema masing-masing. */
{
const D = window.D;
const RCA_WA = "6285159088053";
const $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const F = Object.assign({sampul: "", pria: "", wanita: "", galeri: []}, D.foto);
const pair = D.urutan === "pria" ? [["pria", D.pria], ["wanita", D.wanita]] : [["wanita", D.wanita], ["pria", D.pria]];
const names = pair[0][1].panggil + " & " + pair[1][1].panggil;
const start = new Date(D.tanggal);
const dShort = D.acara[0].hari;
document.documentElement.classList.add("js");

["cNames", "hNames", "fNames"].forEach(i => $(i).textContent = names);
$("cDate").textContent = dShort; $("hDate").textContent = dShort;
$("ayat").textContent = "“" + D.ayat + "”"; $("ayatSrc").textContent = D.ayatSumber;

/* nama tamu: ?to=Budi+Santoso atau #Budi-Santoso */
const q = new URLSearchParams(location.search).get("to");
const hs = decodeURIComponent(location.hash.slice(1)).replace(/-/g, " ").trim();
const guest = (q || hs || "").trim();
if (guest) { $("guest").textContent = guest; $("rNama").value = guest; }

/* foto sampul */
if (F.sampul) { $("cover").classList.add("has-photo"); $("cover").style.setProperty("--cover-img", `url("${encodeURI(F.sampul)}")`); }

/* mempelai */
$("couple").innerHTML = pair.map(([k, p], i) => `<div class="person"><div class="ph${F[k] ? " photo" : ""}">${F[k] ? `<img src="${esc(F[k])}" alt="${esc(p.nama)}" loading="lazy">` : esc(p.panggil[0])}</div><h3>${esc(p.nama)}</h3><p>${esc(p.ortu)}</p>${p.ig ? `<a href="https://www.instagram.com/${esc(p.ig)}/">@${esc(p.ig)}</a>` : ""}</div>${i === 0 ? '<div class="script amp">&amp;</div>' : ""}`).join("");

/* acara */
$("events").innerHTML = D.acara.map(a => `<div class="ev"><h3>${esc(a.judul)}</h3><div class="day">${esc(a.hari)}</div><div class="time">${esc(a.jam)}</div><address><b>${esc(a.tempat)}</b><br>${esc(a.alamat)}</address><a class="btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.tempat + ", " + a.alamat)}">Buka peta</a></div>`).join("");

/* galeri + lightbox */
if (F.galeri.length) {
  $("gal").classList.add("photos");
  $("gal").innerHTML = F.galeri.map((src, i) => `<button type="button" data-i="${i}" aria-label="Perbesar foto ${i + 1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("");
  $("galNote")?.remove();
  const lb = document.createElement("div");
  lb.id = "lb"; lb.innerHTML = '<button type="button" id="lbX" aria-label="Tutup">×</button><img id="lbImg" alt="">';
  document.body.append(lb);
  $("gal").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $("lbImg").src = F.galeri[b.dataset.i]; lb.classList.add("on"); });
  lb.addEventListener("click", () => lb.classList.remove("on"));
  addEventListener("keydown", e => e.key === "Escape" && lb.classList.remove("on"));
}

/* amplop */
$("gifts").innerHTML = D.amplop.map((g, i) => `<div class="card" style="background:${g.warna}"><div class="bank">${esc(g.bank)}</div><div><div class="no">${esc(g.no)}</div><div>a.n. ${esc(g.an)}</div></div><button type="button" data-i="${i}">Salin nomor</button></div>`).join("");
$("gifts").addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return;
  try { await navigator.clipboard.writeText(D.amplop[b.dataset.i].no); b.textContent = "Tersalin"; }
  catch { b.textContent = D.amplop[b.dataset.i].no; }
  setTimeout(() => b.textContent = "Salin nomor", 2000);
});

/* kalender */
const fmt = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
$("cal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Pernikahan " + names) + "&dates=" + fmt(start) + "/" + fmt(new Date(start.getTime() + 6 * 36e5)) + "&location=" + encodeURIComponent(D.acara[0].tempat + ", " + D.acara[0].alamat);

/* hitung mundur */
const tick = () => {
  let ms = Math.max(0, start - Date.now());
  const u = [["hari", 864e5], ["jam", 36e5], ["menit", 6e4], ["detik", 1e3]].map(([l, v]) => { const n = Math.floor(ms / v); ms -= n * v; return [l, n]; });
  $("count").innerHTML = u.map(([l, n]) => `<div><b>${String(n).padStart(2, "0")}</b><span>${l}</span></div>`).join("");
};
tick(); setInterval(tick, 1000);

/* musik */
let ctx, timer, audio, playing = false;
const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33];
const pluck = (f, t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.7); };
const play = () => {
  try {
    if (D.musik) { audio = audio || Object.assign(new Audio(D.musik), {loop: true}); audio.play().catch(() => {}); }
    else { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); let i = 0; const step = () => { pluck(notes[i % notes.length], ctx.currentTime + .05); if (i % 4 === 0) pluck(notes[i % notes.length] / 2, ctx.currentTime + .05); i++; }; step(); timer = setInterval(step, 450); }
    playing = true; $("music").classList.add("on");
  } catch {}
};
const stop = () => { clearInterval(timer); if (audio) audio.pause(); playing = false; $("music").classList.remove("on"); };
$("music").addEventListener("click", () => playing ? stop() : play());

/* menu bawah */
const ic = {
  home: "M3 11l9-7 9 7v9h-6v-6H9v6H3z",
  profil: "M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z",
  acara: "M4 6h16v14H4zM4 10h16M9 3v5M15 3v5",
  galeri: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4",
  rsvp: "M4 5h16v11H9l-5 4z"
};
const items = [["home", "Home"], ["profil", "Mempelai"], ["acara", "Acara"], ["galeri", "Galeri"], ["rsvp", "Ucapan"]];
const bn = document.createElement("nav");
bn.id = "bnav"; bn.setAttribute("aria-label", "Navigasi undangan");
bn.innerHTML = items.map(([id, l]) => `<button type="button" data-t="${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${ic[id]}"/></svg><span>${l}</span></button>`).join("");
document.body.append(bn);
bn.addEventListener("click", e => { const b = e.target.closest("button"); if (b) $(b.dataset.t).scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); });
const setActive = id => bn.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.t === id));
setActive("home");
const navObs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), {rootMargin: "-45% 0px -50% 0px"});
items.forEach(([id]) => $(id) && navObs.observe($(id)));

/* animasi muncul saat scroll */
const rvObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rvObs.unobserve(e.target); } }), {rootMargin: "0px 0px -8% 0px"});
document.querySelectorAll("main section > *").forEach((el, i) => { el.classList.add("rv"); el.style.transitionDelay = (i % 4) * 70 + "ms"; rvObs.observe(el); });

$("open").addEventListener("click", () => {
  $("cover").classList.add("open"); document.body.classList.remove("locked"); document.body.classList.add("opened");
  $("music").style.display = "grid"; play();
});

/* RSVP & ucapan */
const KEY = "rsvp-" + D.id;
let wishes = [];
const ago = t => { const d = new Date(t); return isNaN(d) ? "" : d.toLocaleDateString("id-ID", {day: "numeric", month: "short", year: "numeric"}); };
const drawW = () => {
  $("wishes").innerHTML = (wishes.length ? `<div class="wcount">${wishes.length} ucapan</div>` : "") +
    wishes.map(w => `<div class="wish"><b>${esc(w.nama)}</b><span>${esc(w.hadir)}${w.waktu ? " · " + esc(ago(w.waktu)) : ""}</span><p>${esc(w.ucapan)}</p></div>`).join("");
};
const load = async () => {
  if (D.sheet) {
    try { const r = await fetch(D.sheet + "?id=" + encodeURIComponent(D.id)); const j = await r.json(); if (j.ok) { wishes = j.data; drawW(); return; } } catch {}
  }
  try { wishes = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  drawW();
};
load();
$("form").addEventListener("submit", async e => {
  e.preventDefault();
  const nama = $("rNama").value.trim(), ucapan = $("rUcapan").value.trim(), hadir = $("rYa").checked ? "Hadir" : "Tidak hadir", jumlah = hadir === "Hadir" ? $("rJumlah").value : "0";
  $("err").classList.remove("ok");
  if (!nama) { $("err").textContent = "Mohon isi nama Anda."; return; }
  const btn = e.submitter || $("form").querySelector("button[type=submit]");
  $("err").textContent = ""; btn.disabled = true;
  const w = {nama, hadir, jumlah, ucapan, waktu: new Date().toISOString()};
  if (D.sheet) {
    try { await fetch(D.sheet, {method: "POST", mode: "no-cors", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify({id: D.id, ...w})}); }
    catch { $("err").textContent = "Gagal mengirim. Periksa koneksi lalu coba lagi."; btn.disabled = false; return; }
  }
  if (ucapan) { wishes.unshift(w); if (!D.sheet) try { localStorage.setItem(KEY, JSON.stringify(wishes.slice(0, 50))); } catch {} drawW(); }
  if (!D.sheet || D.rsvpWa) {
    const msg = `Konfirmasi undangan ${names}\n\nNama: ${nama}\nKehadiran: ${hadir}${hadir === "Hadir" ? "\nJumlah: " + jumlah + " orang" : ""}\nUcapan: ${ucapan || "-"}`;
    const a = document.createElement("a"); a.href = "https://wa.me/" + D.waMempelai + "?text=" + encodeURIComponent(msg); a.target = "_blank"; a.rel = "noopener"; a.click();
  }
  $("rUcapan").value = ""; btn.disabled = false;
  $("err").textContent = "Terima kasih, konfirmasi Anda sudah terkirim."; $("err").classList.add("ok");
});

$("rca").href = "https://wa.me/" + RCA_WA + "?text=" + encodeURIComponent("Halo RCA Productions, saya mau pesan undangan digital seperti tema " + D.tema + ".");
}
