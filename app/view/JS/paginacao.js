const paginacoes = [];

function iniciarPaginacao(tbody) {
    const porPagina = Number(tbody.dataset.paginacao) || 10;
    const nav = document.createElement("nav");
    nav.className = "paginacao";
    nav.setAttribute("aria-label", "Paginação");
    tbody.closest("table").parentElement.after(nav);

    let paginaAtual = 1;

    function linhasPaginaveis() {
        return Array.from(tbody.rows).filter((linha) => !linha.classList.contains("linha-fixa"));
    }

    function atualizar() {
        const linhas = linhasPaginaveis();
        const totalPaginas = Math.max(1, Math.ceil(linhas.length / porPagina));
        paginaAtual = Math.min(paginaAtual, totalPaginas);

        const inicio = (paginaAtual - 1) * porPagina;
        const fim = inicio + porPagina;

        linhas.forEach((linha, indice) => {
            linha.style.display = indice >= inicio && indice < fim ? "" : "none";
        });

        if (linhas.length <= porPagina) {
            nav.hidden = true;
            nav.innerHTML = "";
            return;
        }

        nav.hidden = false;
        nav.innerHTML = "";

        const resumo = document.createElement("span");
        resumo.className = "paginacao-resumo";
        resumo.textContent = `Mostrando ${inicio + 1}-${Math.min(fim, linhas.length)} de ${linhas.length}`;
        nav.appendChild(resumo);

        const botoes = document.createElement("div");
        botoes.className = "paginacao-botoes";
        botoes.appendChild(criarBotao("Anterior", paginaAtual - 1, paginaAtual === 1));

        paginasVisiveis(paginaAtual, totalPaginas).forEach((pagina) => {
            if (pagina === null) {
                const reticencias = document.createElement("span");
                reticencias.className = "paginacao-reticencias";
                reticencias.textContent = "...";
                botoes.appendChild(reticencias);
                return;
            }
            const botao = criarBotao(String(pagina), pagina, false);
            if (pagina === paginaAtual) {
                botao.classList.add("ativa");
                botao.setAttribute("aria-current", "page");
            }
            botoes.appendChild(botao);
        });

        botoes.appendChild(criarBotao("Próxima", paginaAtual + 1, paginaAtual === totalPaginas));
        nav.appendChild(botoes);
    }

    function criarBotao(texto, pagina, desabilitado) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = texto;
        botao.disabled = desabilitado;
        botao.addEventListener("click", function () {
            paginaAtual = pagina;
            atualizar();
        });
        return botao;
    }

    new MutationObserver(atualizar).observe(tbody, { childList: true });
    atualizar();

    paginacoes.push({
        tbody,
        reiniciar() {
            paginaAtual = 1;
            atualizar();
        }
    });
}

function paginasVisiveis(atual, total) {
    if (total <= 7) {
        return Array.from({ length: total }, (_, indice) => indice + 1);
    }

    const paginas = [1];
    const inicio = Math.max(2, atual - 1);
    const fim = Math.min(total - 1, atual + 1);

    if (inicio > 2) paginas.push(null);
    for (let pagina = inicio; pagina <= fim; pagina++) paginas.push(pagina);
    if (fim < total - 1) paginas.push(null);
    paginas.push(total);

    return paginas;
}

function reiniciarPaginacao(tbody) {
    paginacoes
        .filter((paginacao) => !tbody || paginacao.tbody === tbody)
        .forEach((paginacao) => paginacao.reiniciar());
}

function reiniciarAoFiltrar(evento) {
    if (evento.target.closest && evento.target.closest("form[data-filtro-automatico]")) {
        reiniciarPaginacao();
    }
}

document.addEventListener("input", reiniciarAoFiltrar);
document.addEventListener("change", reiniciarAoFiltrar);
document.addEventListener("reset", reiniciarAoFiltrar, true);

window.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("tbody[data-paginacao]").forEach(iniciarPaginacao);
});
