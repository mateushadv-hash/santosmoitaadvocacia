(function () {
  var b = document.querySelector(".abrir-menu"), nav = document.getElementById("nav");
  if (b) b.addEventListener("click", function () { var a = nav.classList.toggle("aberto"); b.setAttribute("aria-expanded", a); });
  document.querySelectorAll(".form-contato").forEach(function (f) {
    var sel = f.querySelector(".sel-area");
    function trocar() {
      var v = sel.value;
      f.querySelectorAll("fieldset.condicional").forEach(function (fs) { fs.hidden = fs.dataset.area !== v; fs.disabled = fs.dataset.area !== v; });
      f.querySelectorAll("[data-so]").forEach(function (el) { el.hidden = el.dataset.so !== v; });
    }
    if (sel) { sel.addEventListener("change", trocar); trocar(); }
    f.addEventListener("submit", function (e) {
      var erro = f.querySelector(".erro-form"); if (erro) erro.remove();
      var faltas = [];
      if (!f.nome.value.trim()) faltas.push("nome");
      if (f.telefone.value.replace(/\D/g, "").length < 10) faltas.push("WhatsApp com DDD");
      if (!f.consentimento.checked) faltas.push("ciência da Política de Privacidade");
      if (!faltas.length && f.dataset.estatico) {
        e.preventDefault();
        var area = f.area.options[f.area.selectedIndex] ? f.area.options[f.area.selectedIndex].text : "";
        var linhas = ["Olá! Vim pelo site do escritório.", "Nome: " + f.nome.value.trim(), "WhatsApp: " + f.telefone.value.trim()];
        if (f.email.value.trim()) linhas.push("E-mail: " + f.email.value.trim());
        if (f.area.value) linhas.push("Assunto: " + area + (f.assunto.value ? " — " + f.assunto.value : ""));
        f.querySelectorAll("fieldset.condicional:not([disabled]) select").forEach(function (s) {
          if (s.value) linhas.push(s.closest("label").querySelector("span").textContent + " " + s.value); });
        if (f.mensagem.value.trim()) linhas.push("", f.mensagem.value.trim());
        window.location.href = "https://wa.me/55" + document.body.dataset.wa + "?text=" + encodeURIComponent(linhas.join("\n"));
        return;
      }
      if (!faltas.length && f.dataset.publico) {
        e.preventDefault();
        var sel = f.querySelector(".sel-area"), area = sel && sel.value ? sel.options[sel.selectedIndex].text : "";
        var extras = [].slice.call(f.querySelectorAll("fieldset.condicional:not([disabled]) select")).filter(function (s) { return s.value; })
          .map(function (s) { return s.closest("label").querySelector("span").textContent + " " + s.value; });
        var txt = "Olá! Vim pelo site do escritório.\nNome: " + f.nome.value.trim() + "\nTelefone: " + f.telefone.value.trim() +
          (f.email.value ? "\nE-mail: " + f.email.value.trim() : "") + (area ? "\nAssunto: " + area : "") + (f.assunto && f.assunto.value ? " — " + f.assunto.value : "") +
          (extras.length ? "\n" + extras.join("\n") : "") + (f.mensagem.value.trim() ? "\nRelato: " + f.mensagem.value.trim() : "");
        window.open("https://wa.me/55" + f.dataset.publico + "?text=" + encodeURIComponent(txt), "_blank", "noopener");
        return;
      }
      if (faltas.length) { e.preventDefault(); var d = document.createElement("p"); d.className = "erro-form"; d.setAttribute("role", "alert");
        d.textContent = "Confira: " + faltas.join(", ") + "."; f.insertBefore(d, f.querySelector(".bt-ouro")); }
    });
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visivel"); io.unobserve(x.target); } }); }, { threshold: .12 });
    var alvos = document.querySelectorAll(".card-area, .card-tema, .passos li, .principios div, .cab-secao");
    alvos.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) return; el.classList.add("revelar"); io.observe(el); });
    setTimeout(function () { alvos.forEach(function (el) { el.classList.add("visivel"); }); }, 2500);
  }
})();
