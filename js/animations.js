"use strict";
/* Animações da Titã · GSAP + ScrollTrigger + CustomEase
   Regras (unslop, ajustadas para um ritmo mais suave): uma curva de saída longa, cubic-bezier(.16, 1, .3, 1);
   entradas de 0,9 a 1,1 s com sobreposição; subida de 18 px; 80 ms entre itens; nada em loop sem motivo,
   sem parallax e sem quique. Só uma entrada no carregamento (o hero).
   Princípios do guia da Uxcel aplicados: easing, offset e ação sobreposta (o CTA chega por último),
   mascaramento (títulos), transformação (a faixa azul se abre)
   e um dolly zoom leve nas fotos dos cards.
   Tudo roda uma vez e é desligado para quem prefere menos movimento. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.CustomEase) gsap.registerPlugin(CustomEase);
  const EASE = window.CustomEase ? CustomEase.create("fx", ".16, 1, .3, 1") : "expo.out";
  const EASE_IO = window.CustomEase ? CustomEase.create("fxio", ".65, 0, .35, 1") : "power2.inOut";
  const D = { fast: 0.4, enter: 0.9, mask: 1.1 };
  const RISE = 18;
  const STAG = 0.08;

  gsap.defaults({ ease: EASE, duration: D.enter });

  /* Entrada com fromTo + clearProps: termina sempre visível e devolve o elemento ao CSS (hover etc.) */
  /* Devolve o elemento ao CSS: alguns têm rotate próprio no CSS que o GSAP não pode sobrescrever */
  const clean = (els) => els.forEach((el) => { el.removeAttribute("style"); el._gsap && (el._gsap.uncache = 1); });
  const reveal = (targets, vars = {}, from = {}) =>
    gsap.fromTo(targets,
      { autoAlpha: 0, y: RISE, ...from },
      { autoAlpha: 1, y: 0, ...vars, onComplete() { clean(this.targets()); } });

  const mask = (targets, vars = {}) =>
    gsap.fromTo(targets,
      { clipPath: "inset(0 0 100% 0)", y: RISE * 2, autoAlpha: 0 },
      { clipPath: "inset(0 0 0% 0)", y: 0, autoAlpha: 1, duration: D.mask, clearProps: "all", ...vars });

  const once = (trigger, start = "top 88%") => ({ trigger, start, once: true });

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    document.documentElement.classList.add("anim");

    /* Hero: a única entrada no carregamento.
       Título por máscara, linha a linha → divisor se desenha → texto → botões por último */
    const lines = gsap.utils.toArray(".hero h1 span");
    lines.forEach((ln) => {
      const inner = document.createElement("span");
      inner.className = "ln-in";
      inner.textContent = ln.textContent;
      ln.textContent = "";
      ln.appendChild(inner);
    });
    const hero = gsap.timeline();
    hero
      .add(reveal(".nav-shell", { duration: D.enter }, { y: -RISE }), 0)
      .fromTo(".hero h1 .ln-in", { yPercent: 105 }, { yPercent: 0, duration: D.mask * 1.1, stagger: 0.12, clearProps: "all" }, 0.15)
      .fromTo(".hero .spark", { scaleX: 0 }, { scaleX: 1, duration: D.enter, transformOrigin: "0 50%", clearProps: "all" }, "-=0.6")
      .add(reveal(".hero-sub"), "-=0.55")
      .add(reveal(".hero-actions > *", { stagger: STAG }), "-=0.6");
    if (getComputedStyle(document.querySelector(".hero-seal")).display !== "none") hero.add(reveal(".hero-seal", {}, { scale: 0.9 }), 0.1);

    /* Flutuantes: chegam em sequência junto com o texto, sem ficar balançando depois */
    const floats = gsap.utils.toArray(".floats .fl").filter((el) => getComputedStyle(el).display !== "none");
    if (floats.length) hero.add(reveal(floats, { stagger: STAG * 1.2 }, { y: RISE * 1.2 }), 0.2);

    /* Mudança de valor: o "8" conta */

    /* Modalidades: onda curta */
    reveal(".mods-row li", { stagger: 0.04, scrollTrigger: once(".mods", "top 92%") });

    /* Cards do espaço: entrada + dolly zoom leve na foto */
    gsap.utils.toArray(".card").forEach((card, i) => {
      const tl = gsap.timeline({ scrollTrigger: once(".cards", "top 85%"), delay: i * STAG * 1.5 });
      tl.add(reveal(card))
        .fromTo(card.querySelector("img"), { scale: 1.08 }, { scale: 1, duration: 1.6, clearProps: "all" }, "<");
    });

    /* Diferenciais */
    reveal(".feats-row li", { stagger: STAG, scrollTrigger: once(".feats", "top 90%") });

    /* Método: palavra por máscara; a faixa azul se abre da esquerda (transformação); texto e foto depois */
    gsap.utils.toArray(".row").forEach((row) => {
      /* ritmo mais rápido nesta seção */
      const blue = row.classList.contains("row-blue");
      const tl = gsap.timeline({ scrollTrigger: once(row, "top 90%") });
      if (blue) {
        tl.fromTo(row, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.6, ease: EASE_IO, clearProps: "clipPath" });
      }
      tl.add(mask(row.querySelector(".word"), { duration: 0.6 }), blue ? "-=0.3" : 0)
        .add(reveal(row.querySelectorAll(".row-side > *"), { duration: 0.5, stagger: 0.05 }, { y: 12 }), "-=0.45");
    });

    /* Títulos de seção por máscara */
    gsap.utils.toArray(".people-head h2, .faq h2, .visit h2").forEach((h) => mask(h, { scrollTrigger: once(h, "top 86%") }));

    /* Avaliações: a grande, os cards, e o adesivo por último (sem quique) */
    const pt = gsap.timeline({ scrollTrigger: once(".marquee", "top 85%") });
    pt.add(reveal(".marquee"))
      .add(reveal(".sticker", {}, { scale: 0.94 }), "-=0.6");

    /* Dúvidas */
    reveal(".acc details", { stagger: STAG, scrollTrigger: once(".acc", "top 86%") });

    /* Visita */
    const vt = gsap.timeline({ scrollTrigger: once(".visit", "top 70%") });
    vt.add(reveal(".visit-side > *", { stagger: STAG }), 0.2)
      .add(reveal(".visit-seal", {}, { scale: 0.96, y: 0 }), 0.2);

    return () => {
      document.documentElement.classList.remove("anim");
      document.querySelectorAll(".hero h1 .ln-in").forEach((inner) => { inner.parentNode.textContent = inner.textContent; });
    };
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
