// Laerte Invest — Sales page "Investidor Inteligente com IA"
// JS mínimo: acordeão do FAQ + ano do rodapé. Sem dependências externas.

(function () {
  "use strict";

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
})();
