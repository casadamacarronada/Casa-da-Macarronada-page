/* Casa da Macarronada — monte seu pedido e envie pelo WhatsApp.
   Sem dependências. As funções puras (preço, status, mensagem) também são
   exportadas para teste em Node, sem afetar o navegador. */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "559885047245";
  var TIME_ZONE = "America/Fortaleza";

  var PRICES = {
    tamanho: { pequena: 20, media: 25, grande: 30 },
    refrigerante: { nenhum: 0, latinha: 6, "1l": 10, "1_5l": 12, "2l": 15 },
    zona: { cidade: 6, arredores: 8 }
  };

  var LABELS = {
    tamanho: { pequena: "Pequena", media: "Média", grande: "Grande" },
    sabor: { carne: "Carne", frango: "Frango", mista: "Mista" },
    refrigerante: {
      nenhum: "Sem refrigerante",
      latinha: "Refrigerante latinha",
      "1l": "Refrigerante 1 litro",
      "1_5l": "Refrigerante 1,5 litro (consultar disponibilidade)",
      "2l": "Refrigerante 2 litros (consultar disponibilidade)"
    },
    zona: { cidade: "Dentro da cidade", arredores: "Arredores da cidade" },
    pagamento: { pix: "Pix", especie: "Espécie" }
  };

  function formatBRL(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  /* order: {tamanho, sabor, refrigerante, recebimento, zona} */
  function calculate(order) {
    var item = PRICES.tamanho[order.tamanho] || 0;
    var drink = PRICES.refrigerante[order.refrigerante] || 0;
    var fee = order.recebimento === "entrega" ? (PRICES.zona[order.zona] || 0) : 0;
    return { item: item, drink: drink, fee: fee, total: item + drink + fee };
  }

  /* Status pelo relógio da loja (America/Fortaleza), não pelo do visitante.
     Terça = fechado. Seg e qua–dom: entrega 18h–23h; após 23h, só retirada
     com confirmação; antes das 18h, fechado.
     Recesso de fim de ano 2026: fechado de 29 a 31/12, volta 01/01/2027
     às 18h (a regra abaixo só vale nessas datas e expira sozinha). */
  function isoDateInShop(date) {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(date || new Date());
    var ymd = {};
    parts.forEach(function (p) { ymd[p.type] = p.value; });
    return ymd.year + "-" + ymd.month + "-" + ymd.day;
  }

  /* Recesso de fim de ano 2026: fechado 29, 30 e 31/12. */
  function isRecess(date) {
    var iso = isoDateInShop(date);
    return iso >= "2026-12-29" && iso <= "2026-12-31";
  }

  function getStatus(date) {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE, weekday: "short", hour: "numeric", hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(date || new Date());
    var weekday = "", hour = 0, isoDate = "";
    var ymd = {};
    parts.forEach(function (p) {
      if (p.type === "weekday") weekday = p.value;
      if (p.type === "hour") hour = parseInt(p.value, 10) % 24;
      if (p.type === "year" || p.type === "month" || p.type === "day") ymd[p.type] = p.value;
    });
    isoDate = ymd.year + "-" + ymd.month + "-" + ymd.day;

    if (isoDate >= "2026-12-29" && isoDate <= "2026-12-31") {
      return {
        state: "closed",
        pill: "Recesso de fim de ano",
        banner: "🎆 Estamos de recesso de fim de ano: fechados de 29 a 31/12. Voltamos sexta, 01/01, às 18h, com entregas até às 23h. Feliz Ano Novo! 🍝"
      };
    }
    if (weekday === "Tue") {
      return {
        state: "closed",
        pill: "Terça fechado",
        banner: "🚫 Hoje é terça-feira e estamos fechados. Voltamos quarta, às 18h. Você pode montar o pedido para deixar pronto, mas a gente só confirma no próximo dia de funcionamento."
      };
    }
    if (hour >= 18 && hour < 23) {
      return {
        state: "open",
        pill: "Aberto · entregas até 23h",
        banner: "🟢 Estamos abertos! Entregas até às 23h. Monte seu pedido e envie pelo WhatsApp."
      };
    }
    if (hour >= 23) {
      return {
        state: "pickup",
        pill: "Só retirada c/ confirmação",
        banner: "🌙 As entregas de hoje já encerraram (até às 23h). Após esse horário, somente retirada — e só se nossa equipe confirmar no WhatsApp. Não saia de casa antes da confirmação, tá?"
      };
    }
    return {
      state: "closed",
      pill: "Fechado · abre às 18h",
      banner: "😴 Ainda estamos fechados. Abrimos hoje às 18h para entregas. Você já pode montar o pedido e deixar a mensagem pronta."
    };
  }

  function buildMessage(order, totals, status) {
    var lines = [];
    lines.push("Olá! Vim pelo site e quero fazer um pedido 🍝");
    lines.push("");
    if (order.nome) lines.push("*Nome:* " + order.nome);
    lines.push("*Pedido:*");
    lines.push("• Macarronada " + LABELS.tamanho[order.tamanho].toLowerCase() +
               " — " + LABELS.sabor[order.sabor].toLowerCase() + ": " + formatBRL(totals.item));
    if (order.refrigerante !== "nenhum") {
      lines.push("• " + LABELS.refrigerante[order.refrigerante] + ": " + formatBRL(totals.drink));
    } else {
      lines.push("• Sem refrigerante");
    }
    lines.push("");
    if (order.recebimento === "entrega") {
      lines.push("*Entrega:* " + LABELS.zona[order.zona] + " (" + formatBRL(totals.fee) + ")");
      lines.push("*Endereço:* " + order.endereco);
    } else {
      lines.push("*Retirada no local* (sem taxa) — Av. Clodomir Cardoso, 1909, Outeiro");
    }
    lines.push("*Pagamento:* " + LABELS.pagamento[order.pagamento]);
    if (order.observacao) lines.push("*Observação:* " + order.observacao);
    lines.push("");
    lines.push("*Total: " + formatBRL(totals.total) + "*");
    if (status && status.state === "pickup") {
      lines.push("");
      lines.push("Sei que após as 23h é somente retirada com confirmação de vocês. Podem confirmar, por favor?");
    } else if (status && status.state === "closed") {
      lines.push("");
      lines.push("Sei que estou fora do horário de atendimento. Aguardo a confirmação de vocês quando abrirem.");
    } else {
      lines.push("");
      lines.push("Aguardo a confirmação. Obrigado!");
    }
    return lines.join("\n");
  }

  function whatsappUrl(order, totals, status) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" +
      encodeURIComponent(buildMessage(order, totals, status));
  }

  /* Exporta para teste em Node; no navegador, module não existe. */
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      PRICES: PRICES, LABELS: LABELS, formatBRL: formatBRL,
      calculate: calculate, getStatus: getStatus, isRecess: isRecess,
      buildMessage: buildMessage, whatsappUrl: whatsappUrl
    };
  }
  if (typeof document === "undefined") return;

  /* ---------------- interface ---------------- */
  var form = document.getElementById("order-form");
  var summaryLines = document.getElementById("summary-lines");
  var summaryTotal = document.getElementById("summary-total");
  var summaryNote = document.getElementById("summary-note");
  var formError = document.getElementById("form-error");
  var deliveryFields = document.getElementById("delivery-fields");
  var addressInput = document.getElementById("endereco");

  function readOrder() {
    var data = new FormData(form);
    return {
      tamanho: data.get("tamanho") || "media",
      sabor: data.get("sabor") || "mista",
      refrigerante: data.get("refrigerante") || "nenhum",
      recebimento: data.get("recebimento") || "entrega",
      zona: data.get("zona") || "cidade",
      endereco: (data.get("endereco") || "").toString().trim(),
      nome: (data.get("nome") || "").toString().trim(),
      pagamento: data.get("pagamento") || "pix",
      observacao: (data.get("observacao") || "").toString().trim()
    };
  }

  function line(label, value, muted) {
    return "<li" + (muted ? ' class="muted"' : "") + "><span>" + label +
           "</span><strong>" + value + "</strong></li>";
  }

  function render() {
    var order = readOrder();
    var totals = calculate(order);
    var status = getStatus();

    deliveryFields.hidden = order.recebimento !== "entrega";

    var html = "";
    html += line("Macarronada " + LABELS.tamanho[order.tamanho].toLowerCase() +
                 " · " + LABELS.sabor[order.sabor].toLowerCase(), formatBRL(totals.item));
    html += order.refrigerante === "nenhum"
      ? line("Sem refrigerante", formatBRL(0), true)
      : line(LABELS.refrigerante[order.refrigerante], formatBRL(totals.drink));
    html += order.recebimento === "entrega"
      ? line("Entrega · " + LABELS.zona[order.zona].toLowerCase(), formatBRL(totals.fee))
      : line("Retirada no local", "sem taxa", true);
    summaryLines.innerHTML = html;
    summaryTotal.textContent = formatBRL(totals.total);

    summaryNote.textContent =
      status.state === "open" ? "Entregas hoje até às 23h. 🛵" :
      status.state === "pickup" ? "Após as 23h: só retirada, com confirmação da equipe. 🌙" :
      "Fora do horário agora — a confirmação vem quando abrirmos. 😴";

    return { order: order, totals: totals, status: status };
  }

  function renderStatus() {
    var status = getStatus();
    document.querySelectorAll("[data-status-banner]").forEach(function (el) {
      el.textContent = status.banner;
      el.setAttribute("data-state", status.state);
    });
    document.querySelectorAll("[data-status-pill]").forEach(function (el) {
      el.textContent = status.pill;
      el.setAttribute("data-state", status.state);
    });
  }

  form.addEventListener("change", function () {
    formError.hidden = true;
    addressInput.removeAttribute("aria-invalid");
    render();
  });
  form.addEventListener("input", render);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var current = render();
    var order = current.order;

    if (order.recebimento === "entrega" && order.endereco.length < 8) {
      formError.textContent = "Falta o endereço de entrega 📍 Escreve rua, número e bairro pra gente conseguir entregar — ou troca para retirada.";
      formError.hidden = false;
      addressInput.setAttribute("aria-invalid", "true");
      addressInput.focus();
      addressInput.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    window.open(whatsappUrl(order, current.totals, current.status), "_blank", "noopener");
  });

  /* CTA fixo do mobile some quando o formulário está na tela,
     para não cobrir o resumo nem o botão de enviar. */
  var mobileCta = document.getElementById("mobile-cta");
  var orderSection = document.getElementById("pedido");
  if (mobileCta && orderSection && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      mobileCta.classList.toggle("is-hidden", entries[0].isIntersecting);
    }, { rootMargin: "-15% 0px -15% 0px" }).observe(orderSection);
  }

  /* Popup de tela cheia do recesso: só aparece de 29 a 31/12/2026,
     uma vez por sessão; fechar libera o cardápio normalmente. */
  function initRecessPopup() {
    var popup = document.querySelector("[data-recess-popup]");
    if (!popup || !isRecess()) return;
    try {
      if (sessionStorage.getItem("recesso-popup-visto") === "1") return;
    } catch (e) { /* sem sessionStorage, mostra mesmo assim */ }
    popup.hidden = false;
    document.body.classList.add("popup-open");
    var closeBtn = popup.querySelector("[data-recess-close]");
    function close() {
      popup.hidden = true;
      document.body.classList.remove("popup-open");
      try { sessionStorage.setItem("recesso-popup-visto", "1"); } catch (e) {}
      document.removeEventListener("keydown", onKey);
    }
    function onKey(event) { if (event.key === "Escape") close(); }
    popup.querySelectorAll("[data-recess-close]").forEach(function (el) {
      el.addEventListener("click", close);
    });
    document.addEventListener("keydown", onKey);
    if (closeBtn) closeBtn.focus();
  }

  initRecessPopup();
  renderStatus();
  render();
  setInterval(function () { renderStatus(); render(); }, 60000);
})();
