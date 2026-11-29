(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  // menu do celular
  var bm = $(".abrir-menu"), nav = document.getElementById("nav");
  if (bm && nav) {
    bm.addEventListener("click", function () { var a = nav.classList.toggle("aberto"); bm.setAttribute("aria-expanded", a); });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("aberto"); bm.setAttribute("aria-expanded", "false"); }); });
  }

  // ------------------------------------------------------------------ triagem guiada
  var dlg = document.getElementById("triagem"), dadosEl = document.getElementById("tr-dados");
  if (!dlg || !dadosEl) return;
  var D = JSON.parse(dadosEl.textContent);
  var WA = "https://wa.me/" + D.wa + "?text=";
  var TXT_DIRETO = "Olá! Vim pelo site do escritório e gostaria de atendimento.";
  var TXT_EQUIPE = "Olá! Vim pelo site e gostaria de falar com a equipe do escritório.";
  var TXT_URGENTE = "Olá! Tenho uma situação urgente e preciso falar com a equipe do escritório.";
  $$("[data-wa-direto]").forEach(function (a) { a.href = WA + encodeURIComponent(TXT_DIRETO); });
  $$("[data-equipe]").forEach(function (a) { a.href = WA + encodeURIComponent(TXT_EQUIPE); });

  var corpo = $("#tr-corpo", dlg), btVoltar = $(".tr-voltar", dlg), barra = $(".tr-progresso i", dlg);
  var S, pilha;
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var seta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var CLIENTE = [["andamento", "Andamento do processo"], ["documento", "Enviar documento"], ["agendamento", "Agendamento"], ["outro", "Outro assunto"]];
  var PRAZO = [["nao", "Não"], ["audiencia", "Sim, tenho audiência marcada"], ["intimacao", "Sim, recebi intimação ou prazo"], ["nao_sei", "Não sei"]];
  var URG = [["criminal", "Prisão, delegacia ou situação criminal"], ["audiencia", "Audiência próxima"], ["prazo", "Prazo informado"], ["outra", "Outra urgência"]];

  function novo(area) { S = { tipo: null, area: area || null, detalhe: null, assuntos: [], prazo: null, data: "", nome: "", resumo: "", cliente: null, urg: null, preset: !!area }; pilha = []; }
  function dataBR(v) { if (!v) return ""; var p = v.split("-"); return p.length === 3 ? p[2] + "/" + p[1] : v; }
  function nomeArea() { return S.area && S.area !== "nao_sei" ? D.areas[S.area].nome : "ainda não sei qual"; }
  function rot(lista, v) { for (var i = 0; i < lista.length; i++) if (lista[i][0] === v) return lista[i][1]; return ""; }

  function mensagem() {
    var n = S.nome.trim(), ola = "Olá" + (n ? ", sou " + n : "") + ".";
    var dt = S.data ? dataBR(S.data) : "";
    if (S.tipo === "cliente") return ola + " Já sou cliente do escritório e iniciei o contato pelo site. Assunto: " + rot(CLIENTE, S.cliente) + ". Gostaria de falar com a equipe.";
    if (S.tipo === "urgente") {
      var u = { criminal: " na área criminal", audiencia: " (audiência próxima" + (dt ? ", em " + dt : "") + ")", prazo: " (prazo informado" + (dt ? ", até " + dt : "") + ")", outra: "" }[S.urg] || "";
      return ola + " Iniciei o contato pelo site e tenho uma situação urgente" + u + ". Preciso falar com a equipe.";
    }
    var m = [ola, "Iniciei o atendimento pelo site.", "Área: " + (S.area && S.area !== "nao_sei" ? D.areas[S.area].nome : "ainda não sei qual") + "."];
    var ass = S.assuntos.length ? S.assuntos.join(", ").toLowerCase() : "";
    if (S.area === "trabalhista" && S.detalhe && S.detalhe !== "nao_sei") m.push("Procuro orientação " + (S.detalhe === "empresa" ? "como empresa" : "como trabalhador(a)") + (ass ? " sobre " + ass : "") + ".");
    else if (S.area === "previdenciario" && S.detalhe && S.detalhe !== "nao_sei") m.push({ pedido: "Quero fazer um pedido de benefício", negativa: "Recebi uma negativa do INSS", revisao: "Quero revisar ou planejar um benefício" }[S.detalhe] + (ass ? " (" + ass + ")" : "") + ".");
    else if (S.area === "superiores" && S.detalhe && S.detalhe !== "nao_sei") m.push(S.detalhe === "decisao" ? "Já existe uma decisão no processo." : "Há um recurso em andamento.");
    else if (ass) m.push("Assunto: " + ass + ".");
    if (S.prazo === "audiencia") m.push("Tenho audiência marcada" + (dt ? " para " + dt : "") + ".");
    if (S.prazo === "intimacao") m.push("Recebi intimação ou prazo" + (dt ? " com data de " + dt : "") + ".");
    m.push("Gostaria de falar com a equipe.");
    return m.join(" ");
  }

  function opcoes(lista, campo, cls) {
    return '<div class="tr-opcoes">' + lista.map(function (o) {
      return '<button type="button" class="tr-op ' + (cls || "") + '" data-v="' + o[0] + '"' + (S[campo] === o[0] ? ' aria-pressed="true"' : "") + ">" + esc(o[1]) + (o[2] ? "<small>" + esc(o[2]) + "</small>" : "") + seta + "</button>";
    }).join("") + "</div>";
  }

  var PASSOS = {
    inicio: { p: 10, html: function () {
      return '<h2 id="tr-titulo">Como podemos ajudar?</h2><p class="tr-ajuda">Escolha uma opção. Leva menos de um minuto e você pode falar com a equipe a qualquer momento.</p>' +
        opcoes([["novo", "Quero atendimento para um novo caso"], ["cliente", "Já sou cliente"], ["urgente", "Tenho uma situação urgente"]], "tipo"); },
      ao: function (v) { S.tipo = v; return v === "novo" ? (S.area ? proxDetalhe() : "area") : v; } },
    area: { p: 25, html: function () {
      var l = Object.keys(D.areas).map(function (k) { return [k, D.areas[k].nome]; }); l.push(["nao_sei", "Não sei qual escolher"]);
      return '<h2 id="tr-titulo">Qual é a área do seu caso?</h2><p class="tr-ajuda">Se tiver dúvida, escolha “Não sei qual escolher”: a equipe orienta.</p>' + opcoes(l, "area"); },
      ao: function (v) { if (S.area !== v) { S.detalhe = null; S.assuntos = []; } S.area = v; return proxDetalhe(); } },
    detalhe: { p: 45, html: function () {
      var A = D.areas[S.area], l = A.opcoes.slice(); l.push(["nao_sei", "Não sei"]);
      return '<p class="tr-rotulo">' + esc(A.nome) + '</p><h2 id="tr-titulo">' + esc(A.pergunta) + "</h2>" +
        (S.area === "criminal" ? '<p class="tr-aviso">Por discrição, essa resposta só serve para encaminhar à pessoa certa: ela não vai no texto do WhatsApp.</p>' : "") + opcoes(l, "detalhe"); },
      ao: function (v) { S.detalhe = v; return D.areas[S.area].assuntos.length ? "assunto" : "prazo"; } },
    assunto: { p: 55, html: function () {
      var A = D.areas[S.area];
      return '<p class="tr-rotulo">' + esc(A.nome) + '</p><h2 id="tr-titulo">Sobre o que é? <small class="nota">(opcional)</small></h2><p class="tr-ajuda">Marque um ou mais temas, ou siga sem marcar.</p><div class="tr-chips">' +
        A.assuntos.map(function (t) { return '<button type="button" class="tr-chip" aria-pressed="' + (S.assuntos.indexOf(t) >= 0) + '">' + esc(t) + "</button>"; }).join("") +
        '</div><div class="tr-acoes"><button type="button" class="bt-ouro" data-seguir>Continuar ' + seta + "</button></div>"; },
      ligar: function () {
        $$(".tr-chip", corpo).forEach(function (b) { b.onclick = function () { var t = b.textContent, i = S.assuntos.indexOf(t); if (i >= 0) S.assuntos.splice(i, 1); else S.assuntos.push(t); b.setAttribute("aria-pressed", i < 0); }; });
        $("[data-seguir]", corpo).onclick = function () { ir("prazo"); }; } },
    prazo: { p: 70, html: function () {
      return '<h2 id="tr-titulo">Há audiência, intimação ou prazo informado?</h2>' + opcoes(PRAZO, "prazo") +
        '<div class="tr-data"' + (S.prazo === "audiencia" || S.prazo === "intimacao" ? "" : " hidden") + '><label class="tr-campo"><span>Data informada (opcional)</span><input type="date" id="tr-data" value="' + esc(S.data) + '">' +
        '<small>Só registramos a data que você recebeu. O escritório não calcula prazos por aqui.</small></label><div class="tr-acoes"><button type="button" class="bt-ouro" data-seguir>Continuar ' + seta + "</button></div></div>"; },
      ao: function (v) { S.prazo = v; if (v === "audiencia" || v === "intimacao") { $(".tr-data", corpo).hidden = false; $$(".tr-op", corpo).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === v); }); $("#tr-data", corpo).focus(); return null; } S.data = ""; return "nome"; },
      ligar: function () { var bt = $("[data-seguir]", corpo); if (bt) bt.onclick = function () { S.data = $("#tr-data", corpo).value; ir("nome"); }; } },
    cliente: { p: 40, html: function () {
      return '<h2 id="tr-titulo">Qual é o assunto?</h2><p class="tr-ajuda">Vamos encaminhar você à equipe. Informações do processo só são passadas depois da confirmação da sua identidade pelo escritório.</p>' + opcoes(CLIENTE, "cliente"); },
      ao: function (v) { S.cliente = v; return "nome"; } },
    urgente: { p: 30, html: function () {
      return '<h2 id="tr-titulo">Fale agora com o escritório</h2><p class="tr-ajuda">Em caso de prisão, delegacia, audiência próxima ou prazo, use os botões abaixo. Não é preciso responder às perguntas.</p>' +
        '<div class="tr-acoes"><a class="bt-ouro" href="tel:' + D.tel + '">Ligar para o escritório</a><a class="bt-linha" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(TXT_URGENTE) + '">Abrir WhatsApp</a></div>' +
        '<p class="tr-aviso tr-urgente">O retorno depende da disponibilidade da equipe. Se houver risco imediato à vida ou à integridade de alguém, ligue 190.</p>' +
        '<p class="tr-rotulo">Se preferir, conte rapidamente o tipo de urgência</p>' + opcoes(URG, "urg", "urgente"); },
      ao: function (v) { S.urg = v; return v === "audiencia" || v === "prazo" ? "urg_data" : "nome"; } },
    urg_data: { p: 55, html: function () {
      return '<h2 id="tr-titulo">Qual é a data informada?</h2><label class="tr-campo"><span>Data (opcional)</span><input type="date" id="tr-data" value="' + esc(S.data) + '"></label>' +
        '<div class="tr-acoes"><button type="button" class="bt-ouro" data-seguir>Continuar ' + seta + "</button></div>"; },
      ligar: function () { $("[data-seguir]", corpo).onclick = function () { S.data = $("#tr-data", corpo).value; ir("nome"); }; } },
    nome: { p: 85, html: function () {
      return '<h2 id="tr-titulo">Como podemos chamar você?</h2><label class="tr-campo"><span>Primeiro nome</span><input id="tr-nome" autocomplete="given-name" maxlength="40" value="' + esc(S.nome) + '"></label>' +
        '<label class="tr-campo"><span>Resumo curto <small>(opcional)</small></span><textarea id="tr-resumo" rows="3" maxlength="300" placeholder="Em uma ou duas frases, o que aconteceu?">' + esc(S.resumo) + "</textarea>" +
        "<small>O resumo não vai sozinho para o WhatsApp: você decide se cola na conversa. Deixe documentos, dados de saúde e detalhes sensíveis para o atendimento com a equipe.</small></label>" +
        '<div class="tr-acoes"><button type="button" class="bt-ouro" data-seguir>Revisar mensagem ' + seta + "</button></div>"; },
      ligar: function () {
        var i = $("#tr-nome", corpo); setTimeout(function () { i.focus(); }, 50);
        var seguir = function () { var n = i.value.trim().split(/\s+/)[0] || ""; if (n.length < 2) { i.setAttribute("aria-invalid", "true"); i.focus(); return; } S.nome = n; S.resumo = $("#tr-resumo", corpo).value.trim(); ir("fim"); };
        $("[data-seguir]", corpo).onclick = seguir; i.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); seguir(); } }; } },
    fim: { p: 100, html: function () {
      var linhas = [["Nome", S.nome, "nome"]];
      if (S.tipo === "novo") {
        linhas.push(["Área", nomeArea(), "area"]);
        if (S.detalhe && S.area !== "nao_sei") linhas.push(["Situação", S.detalhe === "nao_sei" ? "Não sei" : rot(D.areas[S.area].opcoes, S.detalhe), "detalhe"]);
        if (S.assuntos.length) linhas.push(["Tema", S.assuntos.join(", "), "assunto"]);
        linhas.push(["Audiência ou prazo", rot(PRAZO, S.prazo) + (S.data ? " · " + dataBR(S.data) : ""), "prazo"]);
      } else if (S.tipo === "cliente") linhas.push(["Assunto", rot(CLIENTE, S.cliente), "cliente"]);
      else linhas.push(["Urgência", rot(URG, S.urg) + (S.data ? " · " + dataBR(S.data) : ""), "urgente"]);
      var msg = mensagem();
      return '<h2 id="tr-titulo">Confira antes de continuar</h2><dl class="tr-resumo">' + linhas.map(function (l) {
        return "<div><dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1]) + '</dd><button type="button" data-editar="' + l[2] + '" aria-label="Editar ' + esc(l[0]) + '">editar</button></div>'; }).join("") + "</dl>" +
        '<p class="tr-rotulo">Mensagem que vai aparecer no seu WhatsApp</p><p class="tr-previa" id="tr-previa">' + esc(msg) + "</p>" +
        (S.resumo ? '<p class="tr-rotulo">Seu resumo (não vai na mensagem)</p><p class="tr-previa">' + esc(S.resumo) + '</p><button type="button" class="tr-copiar" data-copiar>Copiar resumo para colar no WhatsApp</button> <button type="button" class="tr-copiar" data-remover>Remover relato</button>' : "") +
        '<div class="tr-acoes"><a class="bt-ouro" id="tr-continuar" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(msg) + '">Continuar no WhatsApp ' + seta + "</a>" +
        (S.tipo === "urgente" ? '<a class="bt-linha" href="tel:' + D.tel + '">Ligar para o escritório</a>' : "") + "</div>" +
        '<p class="nota">O WhatsApp abre com a mensagem pronta. Você revisa e toca em enviar. Nada fica guardado neste site.</p>'; },
      ligar: function () {
        $$("[data-editar]", corpo).forEach(function (b) { b.onclick = function () { ir(b.dataset.editar); }; });
        var cp = $("[data-copiar]", corpo); if (cp) cp.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(S.resumo) : Promise.reject()).then(function () { cp.textContent = "Resumo copiado ✓"; }, function () { cp.textContent = "Selecione e copie o texto acima"; }); };
        var rm = $("[data-remover]", corpo); if (rm) rm.onclick = function () { S.resumo = ""; mostrar("fim"); }; } }
  };
  function proxDetalhe() { return S.area === "nao_sei" ? "prazo" : "detalhe"; }

  function mostrar(id) {
    var P = PASSOS[id]; S.atual = id;
    corpo.innerHTML = P.html();
    barra.style.width = P.p + "%";
    btVoltar.hidden = !pilha.length;
    $$(".tr-op", corpo).forEach(function (b) { b.onclick = function () { var nx = P.ao(b.dataset.v); if (nx) ir(nx); }; });
    if (P.ligar) P.ligar();
    var t = $("h2", corpo); if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    corpo.scrollTop = 0;
  }
  function ir(id) { if (S.atual && S.atual !== id) pilha.push(S.atual); mostrar(id); }
  btVoltar.onclick = function () { if (pilha.length) mostrar(pilha.pop()); };
  $(".tr-fechar", dlg).onclick = function () { fechar(); };
  dlg.addEventListener("cancel", function () { if (history.state && history.state.triagem) history.back(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) fechar(); });

  function abrir(area) {
    novo(area || null);
    if (area) { S.tipo = "novo"; pilha = ["inicio", "area"]; S.atual = null; mostrar("detalhe"); } else mostrar("inicio");
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    try { history.pushState({ triagem: true }, "", location.pathname + location.search + "#triagem"); } catch (e) { /* sem histórico */ }
  }
  function fechar() {
    if (dlg.open) { if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open"); }
    if (location.hash.indexOf("#triagem") === 0) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* ok */ } }
  }
  window.addEventListener("popstate", function () { if (dlg.open && location.hash.indexOf("#triagem") !== 0) { if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open"); } });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-triagem]");
    if (b) { e.preventDefault(); abrir(b.getAttribute("data-triagem") || null); }
  });
  var h = location.hash.match(/^#triagem(?:-([a-z]+))?$/);
  if (h) abrir(h[1] && D.areas[h[1]] ? h[1] : null);

  // animação discreta de entrada
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visivel"); io.unobserve(x.target); } }); }, { threshold: .12 });
    var alvos = $$(".bloco-area, .card-tema, .passos li, .principios div");
    alvos.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) return; el.classList.add("revelar"); io.observe(el); });
    setTimeout(function () { alvos.forEach(function (el) { el.classList.add("visivel"); }); }, 2500);
  }
})();
