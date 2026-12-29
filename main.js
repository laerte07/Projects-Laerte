// Laerte Invest — Sales page "Investidor Inteligente com IA"
// GSAP 3.13 (CDN) orquestra hero + reveals + contadores; SplitText anima o
// título do hero palavra por palavra (máscara). O resto é vanilla JS para
// funcionar mesmo se o CDN falhar. Sem dependências além do GSAP.

(function () {
  "use strict";

  // Marca <html> como .js (o acordeão do FAQ só recolhe com JS ativo;
  // sem JS, as respostas ficam visíveis).
  document.documentElement.classList.add("js");

  // prefers-reduced-motion: com guarda — matchMedia não existe em
  // alguns ambientes (navegadores muito antigos, webviews); sem a guarda,
  // a falta dele derrubaria o script inteiro.
  var prefersReduced = false;
  try {
    prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {
    prefersReduced = false;
  }

  // ---------------------------------------------------------------------------
  // CRONÔMETRO DE URGÊNCIA
  // Prazo em que a oferta/preço de fato termina. Formato ISO com fuso horário,
  // ex.: '2027-01-15T23:59:59-03:00'.
  // SÓ preencha com uma data REAL — um dia em que a oferta de fato acaba.
  // Enquanto OFFER_ENDS_AT estiver vazio, o cronômetro fica ESCONDIDO e a
  // página não mostra nenhuma urgência. Sem data real, não ative.
  // ---------------------------------------------------------------------------
  var OFFER_ENDS_AT = '';

  var countdownEl = document.getElementById("countdown");
  var endTime = OFFER_ENDS_AT ? Date.parse(OFFER_ENDS_AT) : NaN;

  if (countdownEl && !isNaN(endTime)) {
    var daysEl = document.getElementById("cd-days");
    var hoursEl = document.getElementById("cd-hours");
    var minutesEl = document.getElementById("cd-minutes");
    var secondsEl = document.getElementById("cd-seconds");

    var pad = function (n) {
      return String(n).padStart(2, "0");
    };

    var tick = function () {
      var diff = endTime - Date.now();
      if (diff <= 0) {
        // Prazo encerrado: esconde o cronômetro de novo.
        countdownEl.hidden = true;
        clearInterval(timerId);
        return;
      }
      var totalSeconds = Math.floor(diff / 1000);
      var days = Math.floor(totalSeconds / 86400);
      var hours = Math.floor((totalSeconds % 86400) / 3600);
      var minutes = Math.floor((totalSeconds % 3600) / 60);
      var seconds = totalSeconds % 60;
      if (daysEl) daysEl.textContent = pad(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minutesEl) minutesEl.textContent = pad(minutes);
      if (secondsEl) secondsEl.textContent = pad(seconds);
    };

    countdownEl.hidden = false;
    tick();
    var timerId = setInterval(tick, 1000);
  }

  // Ano corrente no rodapé
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // FAQ em acordeão: uma pergunta aberta por vez
  var items = document.querySelectorAll(".faq-item");

  items.forEach(function (item) {
    var button = item.querySelector(".faq-q");
    if (!button) return;

    button.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");

      items.forEach(function (other) {
        other.classList.remove("open");
        var otherButton = other.querySelector(".faq-q");
        if (otherButton) otherButton.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  // ---------------------------------------------------------------------------
  // MÓDULOS EXPANSÍVEIS — clique no cabeçalho recolhe/expande as aulas.
  // Sem JS, os módulos ficam sempre expandidos (o conteúdo existe sem JS).
  // ---------------------------------------------------------------------------
  var modules = document.querySelectorAll(".module");

  var setBodyHeight = function (module, open) {
    var body = module.querySelector(".module-body");
    if (!body) return;
    body.style.maxHeight = open ? body.scrollHeight + "px" : "0px";
  };

  modules.forEach(function (module) {
    var toggle = module.querySelector(".module-toggle");
    var body = module.querySelector(".module-body");
    if (!toggle || !body) return;

    // Altura exata no carregamento para a transição ser suave.
    setBodyHeight(module, true);

    toggle.addEventListener("click", function () {
      var isCollapsed = module.classList.toggle("collapsed");
      toggle.setAttribute("aria-expanded", String(!isCollapsed));
      setBodyHeight(module, !isCollapsed);
    });
  });

  // Recalcula as alturas abertas quando a janela muda de tamanho.
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      modules.forEach(function (module) {
        if (!module.classList.contains("collapsed")) setBodyHeight(module, true);
      });
    }, 150);
  });

  // ---------------------------------------------------------------------------
  // SCROLL (vanilla, funciona mesmo sem GSAP): barra de progresso, sombra do
  // topo e CTA flutuante. Só transform/opacity — nada de layout por frame.
  // ---------------------------------------------------------------------------
  var progressFill = document.getElementById("progressFill");
  var topbar = document.getElementById("topbar");
  var stickyCta = document.getElementById("stickyCta");
  var hero = document.querySelector(".hero");
  var finalCta = document.querySelector(".final-cta");
  var ticking = false;

  var updateScroll = function () {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;

    // Barra de progresso (scaleX, transform apenas)
    if (progressFill) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(y / max, 1) : 0;
      progressFill.style.transform = "scaleX(" + p + ")";
    }

    if (topbar) topbar.classList.toggle("scrolled", y > 24);

    // CTA flutuante: aparece depois do hero, some perto do CTA final.
    if (stickyCta && hero && finalCta) {
      var heroBottom = hero.offsetTop + hero.offsetHeight;
      var finalTop = finalCta.getBoundingClientRect().top;
      var show = y > heroBottom - 120 && finalTop > window.innerHeight * 0.9;
      stickyCta.classList.toggle("visible", show);
      stickyCta.setAttribute("aria-hidden", String(!show));
      document.body.classList.toggle("sticky-visible", show);
    }
  };

  var onScroll = function () {
    if (!ticking) {
      window.requestAnimationFrame(updateScroll);
      ticking = true;
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateScroll();

  // ---------------------------------------------------------------------------
  // GSAP — hero, reveals ao rolar e contadores.
  // Desligado se o CDN falhar ou se o usuário prefere movimento reduzido:
  // nesse caso o conteúdo fica todo visível e estático (nada escondido).
  // ---------------------------------------------------------------------------
  if (window.gsap && window.ScrollTrigger && !prefersReduced) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    gsap.defaults({ duration: 0.7, ease: "power3.out" });

    // --- Timeline do hero: eyebrow → título → subtítulo → CTAs → preço → fatos
    var heroTl = gsap.timeline({ defaults: { duration: 0.7, ease: "power3.out" } });
    heroTl.from(".hero .eyebrow", { y: 16, autoAlpha: 0, duration: 0.5 }, "intro");

    // Título com SplitText (gsap-plugins): palavras sobem de trás de uma
    // máscara, uma a uma — a entrada de título da referência. Sem SplitText
    // (CDN parcial), cai para o fade/slide simples.
    if (window.SplitText) {
      var heroSplit = SplitText.create(".hero h1", { type: "words", mask: "words" });
      heroTl.from(heroSplit.words, { yPercent: 110, duration: 0.7, stagger: 0.08 }, "intro+=0.12");
    } else {
      heroTl.from(".hero h1", { y: 28, autoAlpha: 0, duration: 0.8 }, "intro+=0.12");
    }

    heroTl
      .from(".hero-sub", { y: 20, autoAlpha: 0 }, "intro+=0.28")
      .from(".hero-cta > *", { y: 16, autoAlpha: 0, stagger: 0.08 }, "intro+=0.42")
      .from(".hero-price", { y: 16, autoAlpha: 0 }, "intro+=0.55")
      .from(".hero-facts li", { y: 12, autoAlpha: 0, stagger: 0.06 }, "intro+=0.65")
      .from(".scroll-cue", { autoAlpha: 0, duration: 0.5 }, "intro+=0.9")
      // Contadores animados do hero (6 módulos, 13 aulas, 7 dias — valores
      // reais). Escopo: só os do hero — os dos stats animam ao entrar na tela.
      .fromTo(
        ".hero-facts [data-count]",
        { innerText: 0 },
        {
          innerText: function (i, el) {
            return parseInt(el.getAttribute("data-count"), 10);
          },
          duration: 1,
          ease: "power2.out",
          snap: { innerText: 1 },
          stagger: 0.08,
        },
        "intro+=0.7"
      );

    // --- Reveals ao rolar: uma entrada por tipo de elemento, não o mesmo
    // fade em tudo (módulos sobem, depoimentos escalam, "incluído" vem da
    // esquerda). Só transform + opacity, uma vez cada (once: true).
    var revealEls = document.querySelectorAll(
      ".section h2, .section-sub, .module, .included li, .audience li, " +
        ".honest-note, .testimonial, .faq-item, .final-cta-inner > *, .footer p, " +
        ".stat, .display-copy > *, .steps li, .how-visual, .flow-text"
    );

    revealEls.forEach(function (el) {
      if (el.classList.contains("testimonial")) {
        gsap.set(el, { autoAlpha: 0, scale: 0.96, y: 14 });
      } else if (el.closest(".included")) {
        gsap.set(el, { autoAlpha: 0, x: -24 });
      } else if (el.classList.contains("how-visual")) {
        gsap.set(el, { autoAlpha: 0, scale: 0.97 });
      } else {
        gsap.set(el, { autoAlpha: 0, y: 28 });
      }
    });

    ScrollTrigger.batch(revealEls, {
      start: "top 88%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          x: 0,
          scale: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.07,
          overwrite: true,
        });
      },
    });

    // --- Linha Ultramar que cresce sob o título de cada seção
    document.querySelectorAll(".section h2").forEach(function (h2) {
      ScrollTrigger.create({
        trigger: h2,
        start: "top 85%",
        once: true,
        onEnter: function () {
          h2.classList.add("in-view");
        },
      });
    });

    // --- Contadores dos stats gigantes: animam quando entram na tela
    // (não no carregamento, como os do hero — os stats estão abaixo da dobra).
    document.querySelectorAll(".stat-big[data-count]").forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: function () {
          gsap.fromTo(
            el,
            { innerText: 0 },
            { innerText: target, duration: 1, ease: "power2.out", snap: { innerText: 1 } }
          );
        },
      });
    });

    // --- Display gigante: linhas deslizam com o scroll (scrub) e o orbe gira.
    // gsap-utils: distribute espaça o deslocamento de cada linha a partir
    // do centro — a linha do meio quase não move, as pontas deslizam mais.
    var displayLines = document.querySelectorAll(".display-line");
    if (displayLines.length) {
      var lineShift = gsap.utils.distribute({ base: -48, amount: 96, from: "center" });
      displayLines.forEach(function (line, i) {
        gsap.fromTo(
          line,
          { x: lineShift(i, line, displayLines) },
          {
            x: 0,
            ease: "none",
            scrollTrigger: {
              trigger: ".display",
              start: "top bottom",
              end: "top 25%",
              scrub: 1,
            },
          }
        );
      });
      gsap.to(".display-orb", {
        rotation: 40,
        yPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: ".display",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });
    }

    // Recalcula as posições depois que as fontes carregarem.
    window.addEventListener("load", function () {
      ScrollTrigger.refresh();
    });
  }
  // ---------------------------------------------------------------------------
  // POEIRA BRANCA E AZUL — pontinhos discretos no hero (canvas leve, vanilla JS:
  // funciona mesmo sem GSAP). Estáticos; o movimento vem só do parallax.
  // ---------------------------------------------------------------------------
  var heroEl = document.querySelector(".hero");
  var dustCanvas = document.getElementById("dustCanvas");

  if (dustCanvas && heroEl) {
    var dustCtx = dustCanvas.getContext("2d");

    var drawDust = function () {
      var w = heroEl.offsetWidth;
      var h = heroEl.offsetHeight;
      if (!w || !h || !dustCtx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      dustCanvas.width = Math.round(w * dpr);
      dustCanvas.height = Math.round(h * dpr);
      dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dustCtx.clearRect(0, 0, w, h);
      var count = w < 640 ? 34 : 64;
      for (var i = 0; i < count; i++) {
        var x = Math.random() * w;
        var y = Math.random() * h;
        var r = 0.5 + Math.random() * 1.3;
        var a = (0.12 + Math.random() * 0.38).toFixed(2);
        dustCtx.beginPath();
        dustCtx.arc(x, y, r, 0, Math.PI * 2);
        dustCtx.fillStyle =
          Math.random() < 0.65
            ? "rgba(255,255,255," + a + ")"
            : "rgba(40,29,219," + a + ")";
        dustCtx.fill();
      }
    };

    drawDust();
    var dustResizeTimer = null;
    window.addEventListener("resize", function () {
      if (dustResizeTimer) clearTimeout(dustResizeTimer);
      dustResizeTimer = setTimeout(drawDust, 200);
    });
  }

  // ---------------------------------------------------------------------------
  // FUNDO INTERATIVO — o brilho, o feixe, a poeira e a marca d'água do hero
  // reagem ao mouse com parallax suave (gsap.quickTo: um único tween por
  // propriedade, sem criar tween novo a cada mousemove — ver gsap-performance).
  // Só com ponteiro fino (desktop) e sem movimento reduzido; no celular e
  // sem GSAP o fundo fica estático.
  // ---------------------------------------------------------------------------
  var finePointer = false;
  try {
    finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: fine)").matches;
  } catch (e) {
    finePointer = false;
  }

  if (heroEl && window.gsap && !prefersReduced && finePointer) {
    var glowX = gsap.quickTo(".hero-glow", "x", { duration: 0.9, ease: "power3" });
    var glowY = gsap.quickTo(".hero-glow", "y", { duration: 0.9, ease: "power3" });
    var beamX = gsap.quickTo(".hero-beam", "x", { duration: 1.1, ease: "power3" });
    var wmX = gsap.quickTo(".hero-watermark", "x", { duration: 1.2, ease: "power3" });
    var wmY = gsap.quickTo(".hero-watermark", "y", { duration: 1.2, ease: "power3" });
    var dustX = gsap.quickTo(".hero-dust-wrap", "x", { duration: 1, ease: "power3" });
    var dustY = gsap.quickTo(".hero-dust-wrap", "y", { duration: 1, ease: "power3" });

    // gsap-utils: mapRange converte a posição do mouse (-0.5..0.5) em
    // deslocamento real, e clamp trava os limites — parallax com amplitude
    // maior que a versão tímida (glow 64px, poeira 40px).
    var mapGlowX = gsap.utils.mapRange(-0.5, 0.5, -64, 64);
    var mapGlowY = gsap.utils.mapRange(-0.5, 0.5, -36, 36);
    var mapSmallX = gsap.utils.mapRange(-0.5, 0.5, -24, 24);

    heroEl.addEventListener("mousemove", function (e) {
      var rect = heroEl.getBoundingClientRect();
      var nx = gsap.utils.clamp(-0.5, 0.5, (e.clientX - rect.left) / rect.width - 0.5);
      var ny = gsap.utils.clamp(-0.5, 0.5, (e.clientY - rect.top) / rect.height - 0.5);
      glowX(mapGlowX(nx));
      glowY(mapGlowY(ny));
      beamX(mapSmallX(nx));
      wmX(-mapSmallX(nx) * 1.5);
      wmY(-mapSmallX(ny));
      dustX(mapSmallX(nx) * 1.6);
      dustY(mapSmallX(ny));
    });

    heroEl.addEventListener("mouseleave", function () {
      glowX(0);
      glowY(0);
      beamX(0);
      wmX(0);
      wmY(0);
      dustX(0);
      dustY(0);
    });
  }
})();
