(function () {
    const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const DIAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

    let popup = null;
    let campoAtual = null;
    let mesVisivel = null;

    function telaDeToque() {
        return window.matchMedia("(pointer: coarse)").matches;
    }

    function paraTexto(data) {
        const mes = String(data.getMonth() + 1).padStart(2, "0");
        const dia = String(data.getDate()).padStart(2, "0");
        return `${data.getFullYear()}-${mes}-${dia}`;
    }

    function paraData(texto) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(texto || "")) return null;
        const [ano, mes, dia] = texto.split("-").map(Number);
        return new Date(ano, mes - 1, dia);
    }

    function criarPopup() {
        popup = document.createElement("div");
        popup.className = "calendario";
        popup.hidden = true;
        popup.innerHTML = `
            <div class="calendario-topo">
                <button type="button" class="calendario-nav" data-passo="-1" aria-label="Mês anterior"><svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M11.35 1.65a.5.5 0 0 1 0 .7L5.71 8l5.64 5.65a.5.5 0 0 1-.7.7l-6-6a.5.5 0 0 1 0-.7l6-6a.5.5 0 0 1 .7 0"/></svg></button>
                <span class="calendario-titulo"></span>
                <button type="button" class="calendario-nav" data-passo="1" aria-label="Próximo mês"><svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.65 1.65a.5.5 0 0 1 .7 0l6 6a.5.5 0 0 1 0 .7l-6 6a.5.5 0 0 1-.7-.7L10.29 8 4.65 2.35a.5.5 0 0 1 0-.7"/></svg></button>
            </div>
            <div class="calendario-semana">${DIAS_SEMANA.map((dia) => `<span>${dia}</span>`).join("")}</div>
            <div class="calendario-dias"></div>
            <div class="calendario-rodape">
                <button type="button" class="calendario-acao" data-acao="limpar">Limpar</button>
                <button type="button" class="calendario-acao" data-acao="hoje">Hoje</button>
            </div>`;

        popup.addEventListener("mousedown", (evento) => evento.preventDefault());

        popup.addEventListener("click", function (evento) {
            const nav = evento.target.closest(".calendario-nav");
            const dia = evento.target.closest(".calendario-dia");
            const acao = evento.target.closest(".calendario-acao");

            if (nav) {
                mesVisivel.setMonth(mesVisivel.getMonth() + Number(nav.dataset.passo));
                desenhar();
            } else if (dia && !dia.disabled) {
                escolher(dia.dataset.data);
            } else if (acao) {
                escolher(acao.dataset.acao === "hoje" ? paraTexto(new Date()) : "");
            }
        });

        document.body.appendChild(popup);
    }

    function desenhar() {
        const hoje = paraTexto(new Date());
        const selecionada = campoAtual.value;
        const minimo = campoAtual.min || "";
        const maximo = campoAtual.max || "";
        const ano = mesVisivel.getFullYear();
        const mes = mesVisivel.getMonth();
        const inicio = new Date(ano, mes, 1 - new Date(ano, mes, 1).getDay());

        popup.querySelector(".calendario-titulo").textContent = `${MESES[mes]} de ${ano}`;

        let html = "";
        for (let i = 0; i < 42; i++) {
            const data = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
            const texto = paraTexto(data);
            const classes = ["calendario-dia"];
            if (data.getMonth() !== mes) classes.push("fora-do-mes");
            if (texto === hoje) classes.push("hoje");
            if (texto === selecionada) classes.push("selecionado");
            const bloqueado = (minimo && texto < minimo) || (maximo && texto > maximo);
            html += `<button type="button" class="${classes.join(" ")}" data-data="${texto}"${bloqueado ? " disabled" : ""}>${data.getDate()}</button>`;
        }
        popup.querySelector(".calendario-dias").innerHTML = html;
    }

    function posicionar() {
        // Com a letra aumentada (zoom no body), as medidas da tela vêm ampliadas
        const zoom = parseFloat(getComputedStyle(document.body).zoom) || 1;
        const caixa = campoAtual.getBoundingClientRect();
        const altura = popup.offsetHeight * zoom;
        const largura = popup.offsetWidth * zoom;
        const cabeEmbaixo = caixa.bottom + altura + 8 <= window.innerHeight;
        const topo = cabeEmbaixo || caixa.top < altura + 8 ? caixa.bottom + 6 : caixa.top - altura - 6;
        const esquerda = Math.max(8, Math.min(caixa.left, window.innerWidth - largura - 8));

        popup.style.top = `${(topo + window.scrollY) / zoom}px`;
        popup.style.left = `${(esquerda + window.scrollX) / zoom}px`;
    }

    function abrir(campo) {
        if (!popup) criarPopup();
        campoAtual = campo;
        const data = paraData(campo.value) || new Date();
        mesVisivel = new Date(data.getFullYear(), data.getMonth(), 1);
        popup.hidden = false;
        desenhar();
        posicionar();
    }

    function fechar() {
        if (popup) popup.hidden = true;
        campoAtual = null;
    }

    function escolher(texto) {
        const campo = campoAtual;
        fechar();
        if (campo.value === texto) return;
        campo.value = texto;
        campo.dispatchEvent(new Event("input", { bubbles: true }));
        campo.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function ehCampoData(alvo) {
        return alvo instanceof HTMLInputElement && alvo.type === "date" && !alvo.disabled && !alvo.readOnly;
    }

    document.addEventListener("click", function (evento) {
        if (telaDeToque()) return;
        if (ehCampoData(evento.target)) {
            evento.preventDefault();
            if (campoAtual !== evento.target) abrir(evento.target);
            return;
        }
        if (popup && !popup.hidden && !popup.contains(evento.target)) fechar();
    });

    document.addEventListener("keydown", function (evento) {
        if (telaDeToque()) return;
        if (evento.key === "Escape" && campoAtual) {
            fechar();
            return;
        }
        if (ehCampoData(evento.target) && evento.altKey && evento.key === "ArrowDown") {
            evento.preventDefault();
            abrir(evento.target);
        }
    });

    document.addEventListener("input", function (evento) {
        if (campoAtual && evento.target === campoAtual) {
            const data = paraData(campoAtual.value);
            if (data) mesVisivel = new Date(data.getFullYear(), data.getMonth(), 1);
            desenhar();
        }
    });

    document.addEventListener("focusout", function (evento) {
        if (campoAtual && evento.target === campoAtual) {
            setTimeout(function () {
                if (campoAtual && document.activeElement !== campoAtual) fechar();
            }, 150);
        }
    });

    window.addEventListener("resize", fechar);
    document.addEventListener("scroll", function () {
        if (campoAtual) posicionar();
    }, true);
})();
