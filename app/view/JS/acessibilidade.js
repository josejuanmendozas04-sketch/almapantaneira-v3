/* Botões do topo: diminuir letra, aumentar letra e modo noturno.
   A escolha fica salva no navegador e vale para todas as telas. */
(function () {
    const NIVEIS = ["100%", "110%", "120%", "130%"];
    const raiz = document.documentElement;

    function salvar(chave, valor) {
        try {
            localStorage.setItem(chave, valor);
        } catch (e) { /* navegador sem localStorage: vale só nesta tela */ }
    }

    function nivelAtual() {
        const nivel = Number(raiz.getAttribute("data-fonte") || 0);
        return nivel >= 0 && nivel < NIVEIS.length ? nivel : 0;
    }

    function aplicarFonte(nivel) {
        if (nivel === 0) raiz.removeAttribute("data-fonte");
        else raiz.setAttribute("data-fonte", String(nivel));
        salvar("fonteSistema", String(nivel));
        atualizarBotoes();
        window.dispatchEvent(new Event("resize"));
    }

    function aplicarTema(escuro) {
        if (escuro) raiz.setAttribute("data-tema", "escuro");
        else raiz.removeAttribute("data-tema");
        salvar("temaSistema", escuro ? "escuro" : "claro");
        atualizarBotoes();
        window.dispatchEvent(new Event("temaalterado"));
    }

    let botaoMenor, botaoMaior, botaoTema, rotulo;

    function atualizarBotoes() {
        if (!botaoTema) return;
        const nivel = nivelAtual();
        const escuro = raiz.getAttribute("data-tema") === "escuro";
        botaoMenor.disabled = nivel === 0;
        botaoMaior.disabled = nivel === NIVEIS.length - 1;
        rotulo.textContent = NIVEIS[nivel];
        botaoTema.innerHTML = escuro ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-stars-fill"></i>';
        botaoTema.title = escuro ? "Voltar para o modo claro" : "Ativar modo noturno";
        botaoTema.setAttribute("aria-label", botaoTema.title);
        botaoTema.setAttribute("aria-pressed", escuro ? "true" : "false");
    }

    function criarBotao(texto, titulo) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.innerHTML = texto;
        botao.title = titulo;
        botao.setAttribute("aria-label", titulo);
        return botao;
    }

    window.addEventListener("DOMContentLoaded", function () {
        const topo = document.querySelector(".header-right");
        if (!topo) return;

        const grupo = document.createElement("div");
        grupo.className = "acessibilidade";

        botaoMenor = criarBotao("A-", "Diminuir o tamanho da letra");
        botaoMaior = criarBotao("A+", "Aumentar o tamanho da letra");
        botaoTema = criarBotao("", "Ativar modo noturno");
        rotulo = document.createElement("span");
        rotulo.className = "tamanho-atual";
        rotulo.setAttribute("aria-live", "polite");

        botaoMenor.addEventListener("click", () => aplicarFonte(Math.max(0, nivelAtual() - 1)));
        botaoMaior.addEventListener("click", () => aplicarFonte(Math.min(NIVEIS.length - 1, nivelAtual() + 1)));
        botaoTema.addEventListener("click", () => aplicarTema(raiz.getAttribute("data-tema") !== "escuro"));

        grupo.append(botaoMenor, rotulo, botaoMaior, botaoTema);
        // Fica ao lado do menu do topo, sem empurrar os links que já estão na tela
        topo.parentNode.insertBefore(grupo, topo);
        atualizarBotoes();
    });

    // Mantém o mesmo ajuste nas outras abas abertas do sistema
    window.addEventListener("storage", function (evento) {
        if (evento.key === "fonteSistema") {
            const nivel = Number(evento.newValue || 0);
            if (nivel > 0) raiz.setAttribute("data-fonte", String(nivel));
            else raiz.removeAttribute("data-fonte");
            atualizarBotoes();
        }
        if (evento.key === "temaSistema") {
            if (evento.newValue === "escuro") raiz.setAttribute("data-tema", "escuro");
            else raiz.removeAttribute("data-tema");
            atualizarBotoes();
            window.dispatchEvent(new Event("temaalterado"));
        }
    });

    /* ------------------------------------------------------------------
       Menu no celular: o menu lateral vira uma gaveta aberta pelo botão
       "Menu" do topo. No computador o botão fica escondido pelo CSS.
       ------------------------------------------------------------------ */
    window.addEventListener("DOMContentLoaded", function () {
        const sidebar = document.getElementById("sidebar");
        const header = document.querySelector(".header");
        if (!sidebar || !header) return;

        const botaoMenu = document.createElement("button");
        botaoMenu.type = "button";
        botaoMenu.className = "botao-menu";
        botaoMenu.innerHTML = '<i class="bi bi-list" aria-hidden="true"></i>';
        botaoMenu.title = "Abrir menu";
        botaoMenu.setAttribute("aria-label", "Abrir menu");
        botaoMenu.setAttribute("aria-controls", "sidebar");
        botaoMenu.setAttribute("aria-expanded", "false");
        header.prepend(botaoMenu);

        const sombra = document.createElement("div");
        sombra.className = "sombra-menu";
        document.body.appendChild(sombra);

        const celular = window.matchMedia("(max-width: 900px)");

        function abrirMenu(abrir) {
            sidebar.classList.toggle("aberta", abrir);
            sombra.classList.toggle("visivel", abrir);
            document.body.classList.toggle("sem-rolagem", abrir);
            botaoMenu.setAttribute("aria-expanded", abrir ? "true" : "false");
            if (abrir) {
                const primeiro = sidebar.querySelector(".borderButtons");
                if (primeiro) primeiro.focus();
            }
        }

        botaoMenu.addEventListener("click", function (evento) {
            evento.stopPropagation();
            abrirMenu(!sidebar.classList.contains("aberta"));
        });

        sombra.addEventListener("click", () => abrirMenu(false));

        document.addEventListener("keydown", function (evento) {
            if (evento.key === "Escape" && sidebar.classList.contains("aberta")) {
                abrirMenu(false);
                botaoMenu.focus();
            }
        });

        celular.addEventListener("change", function () {
            if (!celular.matches) abrirMenu(false);
        });
    });
})();
