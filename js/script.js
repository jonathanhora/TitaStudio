"use strict";
(() => {
  // Número fictício: troque pelo WhatsApp do estúdio
  const WA = "https://wa.me/5511900000000?text=Ol%C3%A1%21%20Vi%20o%20site%20da%20Tit%C3%A3%20e%20quero%20agendar%20uma%20aula%20experimental.%20Quais%20hor%C3%A1rios%20t%C3%AAm%20vaga%20esta%20semana%3F";
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = WA;
    a.target = "_blank";
    a.rel = "noopener";
  });

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const initials = (n) => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("");

  // Depoimentos fictícios, escritos para este projeto conceitual
  const who = ([n, , since]) => `<figcaption class="who"><span class="av" aria-hidden="true">${esc(initials(n))}</span><span><b>${esc(n)}</b><small>${esc(since)}</small></span></figcaption>`;
  const feature = ["Renata Moura", "Eu tinha vergonha de academia lotada. Aqui são poucas pessoas e o professor sabe meu nome e lembra da minha lesão no joelho. Em três meses voltei a correr.", "Aluna desde 2023"];
  const reviews = [
    ["Caio Albuquerque", "Treino às 6h, antes do trabalho, e o horário é meu. Não tem fila pra aparelho nem gente esperando o banco.", "Aluno desde 2022"],
    ["Patrícia Nogueira", "O plano no app ajuda, mas o que muda tudo é ter alguém olhando a minha postura em cada série.", "Aluna desde 2024"],
    ["Diego Fontes", "Já tinha largado três academias. Essa é a primeira em que eu passei de seis meses sem faltar.", "Aluno desde 2023"],
    ["Lívia Saraiva", "Lugar limpo, silencioso e sem música alta. Saio do treino mais calma do que entrei.", "Aluna desde 2025"]
  ];
  const all = [feature, ...reviews];
  const card = (r, i) => `<figure class="q${i === 0 ? " q-blue" : ""}"><blockquote>${esc(r[1])}</blockquote>${who(r)}</figure>`;
  const set = all.map(card).join("");
  // Duas cópias da lista: a segunda fecha o loop e fica oculta para leitores de tela
  document.getElementById("track").innerHTML = `<div class="marquee-set">${set}</div><div class="marquee-set" aria-hidden="true">${set}</div>`;
  document.getElementById("sticker").innerHTML = `<blockquote>${esc("Melhor hora do meu dia")}</blockquote><figcaption>Marina Lopes, aluna</figcaption>`;

  const faq = [
    ["Preciso ter experiência?", "Não. Na primeira semana o professor avalia seus movimentos e monta o plano a partir do seu nível."],
    ["Quantas pessoas treinam juntas?", "No máximo oito por turma. Com esse número o professor acompanha cada série de perto."],
    ["Como funciona o plano no app?", "Cada treino aparece com séries, cargas e um vídeo curto de cada exercício. A cada quatro semanas a equipe revisa o plano com você."],
    ["Posso trocar de horário?", "Pode. Avise pelo WhatsApp com algumas horas de antecedência e a equipe coloca você em outra turma com vaga."],
    ["Onde fica o estúdio?", "Rua das Acácias, 210, Vila Aurora, São Paulo. Funciona de segunda a sexta, das 6h às 22h."]
  ];
  document.getElementById("acc").innerHTML = faq
    .map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}<svg aria-hidden="true"><use href="#i-plus"/></svg></summary><p>${esc(a)}</p></details>`)
    .join("");

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Avaliações: faixa contínua que também pode ser arrastada (toque ou mouse)
  const mq = document.querySelector(".marquee");
  const tr = document.getElementById("track");
  if (mq && tr && !reduce) {
    mq.classList.add("is-live");
    let x = 0, w = 0, v = 0, drag = false, hover = false, lastX = 0, lastT = 0, prev = performance.now();
    const speed = () => (innerWidth < 600 ? 34 : 44); // px por segundo
    const measure = () => { w = tr.firstElementChild.offsetWidth; };
    measure();
    addEventListener("resize", measure);
    if (document.fonts) document.fonts.ready.then(measure);
    const tick = (t) => {
      const dt = Math.min((t - prev) / 1000, 0.05);
      prev = t;
      if (!drag) {
        if (Math.abs(v) > 20) {
          x += v * dt;
          v *= Math.pow(0.04, dt); // desacelera depois do arraste
        } else {
          v = 0;
          if (!hover) x -= speed() * dt;
        }
      }
      if (w) x = (((x % w) + w) % w) - w;
      tr.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    mq.addEventListener("pointerdown", (e) => {
      drag = true; v = 0; lastX = e.clientX; lastT = performance.now();
      mq.classList.add("is-drag");
      mq.setPointerCapture(e.pointerId);
    });
    mq.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      x += dx;
      v = 0.7 * (dx / Math.max((now - lastT) / 1000, 0.008)) + 0.3 * v;
      lastX = e.clientX; lastT = now;
    });
    const end = () => {
      if (!drag) return;
      drag = false;
      mq.classList.remove("is-drag");
      if (performance.now() - lastT > 90) v = 0;
      v = Math.max(-2600, Math.min(2600, v));
    };
    mq.addEventListener("pointerup", end);
    mq.addEventListener("pointercancel", end);
    mq.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    mq.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hover = false; });
  }

  // Modalidades: prévia com foto que segue o cursor
  const peek = document.getElementById("peek");
  const mods = document.querySelector(".mods");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (peek && mods) {
    const box = peek.querySelector(".peek-img");
    const items = [...mods.querySelectorAll("[data-mod]")];
    const imgs = {};
    items.forEach((li) => {
      const img = document.createElement("img");
      img.src = `img/mod/${li.dataset.mod}.webp`;
      img.alt = "";
      img.decoding = "async";
      box.appendChild(img);
      imgs[li.dataset.mod] = img;
    });
    const title = peek.querySelector("b");
    const desc = peek.querySelector("span");
    const tag = peek.querySelector("small");
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const place = () => {
      cx += (tx - cx) * (reduce ? 1 : 0.12);
      cy += (ty - cy) * (reduce ? 1 : 0.12);
      peek.style.setProperty("--x", `${cx}px`);
      peek.style.setProperty("--y", `${cy}px`);
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5 ? requestAnimationFrame(place) : 0;
    };
    const target = (x, y) => {
      const r = mods.getBoundingClientRect();
      const w = peek.offsetWidth || 220;
      tx = Math.min(Math.max(x - r.left - w / 2, 8), r.width - w - 8);
      ty = y - r.top - 330;
      if (!raf) raf = requestAnimationFrame(place);
    };
    const show = (li) => {
      Object.values(imgs).forEach((im) => im.classList.remove("on"));
      imgs[li.dataset.mod].classList.add("on");
      title.textContent = li.dataset.label;
      desc.textContent = li.dataset.desc;
      tag.textContent = li.dataset.ai === "1" ? "Imagem ilustrativa" : "";
      peek.classList.add("on");
    };
    const hide = () => peek.classList.remove("on");
    items.forEach((li) => {
      li.addEventListener("pointerenter", (e) => {
        if (!fine.matches) return;
        if (!peek.classList.contains("on")) { target(e.clientX, e.clientY); cx = tx; cy = ty; place(); }
        show(li);
      });
      li.addEventListener("focus", () => {
        if (!fine.matches) return;
        const r = li.getBoundingClientRect();
        target(r.left + r.width / 2, r.top + 20); cx = tx; cy = ty; place();
        show(li);
      });
      li.addEventListener("blur", hide);
    });
    mods.addEventListener("pointermove", (e) => { if (fine.matches && peek.classList.contains("on")) target(e.clientX, e.clientY); });
    mods.querySelector(".mods-row").addEventListener("pointerleave", hide);
  }


  // Header: vira barra flutuante ao rolar, marca a seção atual e abre o menu no celular
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const links = [...document.querySelectorAll(".nav-links a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));
  const heroSpy = new IntersectionObserver(([en]) => { if (en.isIntersecting) links.forEach((a) => a.classList.remove("on")); }, { rootMargin: "-45% 0px -50% 0px" });
  heroSpy.observe(document.getElementById("topo"));

  const menuBtn = document.getElementById("menuBtn");
  const panel = document.getElementById("menuPanel");
  const setMenu = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    panel.hidden = !open;
    nav.classList.toggle("menu-open", open);
  };
  menuBtn.addEventListener("click", () => setMenu(panel.hidden));
  panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { setMenu(false); menuBtn.focus(); } });

  const mbar = document.getElementById("mbar");
  const heroObserver = new IntersectionObserver(([entry]) => mbar.classList.toggle("on", !entry.isIntersecting), { threshold: 0.1 });
  heroObserver.observe(document.getElementById("topo"));
})();
