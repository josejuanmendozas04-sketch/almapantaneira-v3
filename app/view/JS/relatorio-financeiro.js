const CARDS_FLUXO = [
    { titulo: "Entradas", icone: "bi-arrow-down-circle", cor: "icone-verde" },
    { titulo: "Saídas", icone: "bi-arrow-up-circle", cor: "icone-vermelho" },
    { titulo: "Saldo", icone: "bi-wallet2", cor: "icone-azul" }
];

const RELATORIOS = {
    periodo: {
        titulo: "Entradas e saídas por período",
        colunas: ["Mês", "Entradas", "Saídas", "Saldo"],
        cards: CARDS_FLUXO,
        resumo: resumoFluxo,
        celulas: (linha) => [
            formatarMes(linha.mes),
            formatarValor(linha.entradas),
            formatarValor(linha.saidas),
            celulaSaldo(Number(linha.entradas) - Number(linha.saidas))
        ],
        total: (linhas) => linhaTotalFluxo(linhas),
        chave: (linha) => (Number(linha.qtd_entradas) + Number(linha.qtd_saidas) > 0 ? linha.mes : null),
        tituloModal: (linha) => `Lançamentos de ${formatarMes(linha.mes)}`
    },
    projeto: {
        titulo: "Entradas e saídas por projeto",
        filtro: "id_projeto",
        colunas: ["Projeto", "Entradas", "Saídas", "Saldo"],
        cards: CARDS_FLUXO,
        resumo: resumoFluxo,
        celulas: (linha) => [
            linha.nome,
            formatarValor(linha.entradas),
            formatarValor(linha.saidas),
            celulaSaldo(Number(linha.entradas) - Number(linha.saidas))
        ],
        classe: (linha) => {
            if (linha.id_projeto === "sem_projeto") return "linha-sem-vinculo";
            return Number(linha.status_projeto) !== 1 ? "linha-inativa" : "";
        },
        total: (linhas) => linhaTotalFluxo(linhas),
        chave: (linha) => (Number(linha.qtd_entradas) + Number(linha.qtd_saidas) > 0 ? linha.id_projeto : null),
        tituloModal: (linha) => `Lançamentos do projeto ${linha.nome}`
    },
    doador: {
        titulo: "Entradas por doador",
        filtro: "id_doador",
        colunas: ["Doador", "CPF/CNPJ", "Doações", "Última doação", "Total"],
        cards: [
            { titulo: "Total de entradas", icone: "bi-arrow-down-circle", cor: "icone-verde" },
            { titulo: "Doações", icone: "bi-heart", cor: "icone-azul" },
            { titulo: "Doadores", icone: "bi-people", cor: "icone-amarelo" }
        ],
        resumo: (linhas) => [
            formatarValor(somar(linhas, "total")),
            somar(linhas, "qtd"),
            linhas.length
        ],
        celulas: (linha) => [
            linha.nome,
            formatarDocumento(linha.cpf_cnpj),
            linha.qtd,
            formatarData(linha.ultima),
            formatarValor(linha.total)
        ],
        total: (linhas) => ["Total", "", somar(linhas, "qtd"), "", formatarValor(somar(linhas, "total"))],
        chave: (linha) => linha.id_doador,
        tituloModal: (linha) => `Doações de ${linha.nome}`
    },
    fornecedor: {
        titulo: "Saídas por fornecedor",
        filtro: "id_fornecedor",
        colunas: ["Fornecedor", "CNPJ", "Despesas pagas", "Último pagamento", "Total"],
        cards: [
            { titulo: "Total de saídas", icone: "bi-arrow-up-circle", cor: "icone-vermelho" },
            { titulo: "Despesas pagas", icone: "bi-receipt", cor: "icone-azul" },
            { titulo: "Fornecedores", icone: "bi-truck", cor: "icone-amarelo" }
        ],
        resumo: (linhas) => [
            formatarValor(somar(linhas, "total")),
            somar(linhas, "qtd"),
            linhas.filter((linha) => linha.id_fornecedor !== "sem_fornecedor").length
        ],
        celulas: (linha) => [
            linha.nome,
            formatarDocumento(linha.cpf_cnpj),
            linha.qtd,
            formatarData(linha.ultima),
            formatarValor(linha.total)
        ],
        classe: (linha) => (linha.id_fornecedor === "sem_fornecedor" ? "linha-sem-vinculo" : ""),
        total: (linhas) => ["Total", "", somar(linhas, "qtd"), "", formatarValor(somar(linhas, "total"))],
        chave: (linha) => linha.id_fornecedor,
        tituloModal: (linha) => `Pagamentos para ${linha.nome}`
    },
};

let relatorioAtual = "periodo";
let ultimaRequisicao = 0;
let periodoAtual = null;

async function carregarRelatorio() {
    const config = RELATORIOS[relatorioAtual];
    const bodyTable = document.getElementById("bodyTable");
    const filtros = filtrosAtuais();
    const params = new URLSearchParams({ relatorio: relatorioAtual });

    if (filtros.data_de) params.append("data_de", filtros.data_de);
    if (filtros.data_ate) params.append("data_ate", filtros.data_ate);
    if (config.filtro && filtros[config.filtro]) params.append("id", filtros[config.filtro]);

    const requisicao = ++ultimaRequisicao;
    montarCabecalho(config);

    try {
        const resposta = await fetch(`../../actions/relatorio-financeiro.php?${params.toString()}`);
        const resultado = await resposta.json();

        if (requisicao !== ultimaRequisicao) return;

        if (!resultado.success) {
            bodyTable.innerHTML = `<tr><td colspan="${config.colunas.length + 1}">${escaparHtml(resultado.message)}</td></tr>`;
            return;
        }

        periodoAtual = resultado.periodo;
        renderizarRelatorio(config, resultado.linhas || []);
    } catch (error) {
        if (requisicao !== ultimaRequisicao) return;
        console.error("Erro ao carregar relatório:", error);
        bodyTable.innerHTML = `<tr><td colspan="${config.colunas.length + 1}">Erro ao carregar o relatório.</td></tr>`;
    }
}

function montarCabecalho(config) {
    const colunas = config.colunas.map((coluna) => `<th>${escaparHtml(coluna)}</th>`).join("");
    document.getElementById("headTable").innerHTML = `<tr>${colunas}<th class="col-acoes">Ações</th></tr>`;

    config.cards.forEach((card, indice) => {
        const numero = indice + 1;
        document.getElementById(`card${numero}Titulo`).textContent = card.titulo;
        const icone = document.getElementById(`card${numero}Titulo`).closest(".card-item").querySelector(".card-icone");
        icone.className = `card-icone ${card.cor}`;
        icone.innerHTML = `<i class="bi ${card.icone}"></i>`;
    });
}

function renderizarRelatorio(config, linhas) {
    const bodyTable = document.getElementById("bodyTable");
    const totalColunas = config.colunas.length + 1;

    bodyTable.innerHTML = "";

    config.resumo(linhas).forEach((valor, indice) => {
        document.getElementById(`card${indice + 1}Valor`).innerHTML = valor;
    });

    document.getElementById("tituloImpressao").textContent =
        `${config.titulo}: ${formatarData(periodoAtual.inicio)} a ${formatarData(periodoAtual.fim)}`;

    if (linhas.length === 0) {
        bodyTable.innerHTML = `<tr><td colspan="${totalColunas}">Nenhum lançamento neste período.</td></tr>`;
        return;
    }

    linhas.forEach((linha) => {
        const tr = document.createElement("tr");
        const classe = config.classe ? config.classe(linha) : "";
        if (classe) tr.className = classe;

        const chave = config.chave(linha);
        tr.innerHTML = config.celulas(linha).map(montarCelula).join("") + `
            <td class="col-acoes">
                <div class="table-actions-cell">
                    ${chave === null ? "" : '<i class="bi bi-eye btn-visualizar" title="Ver lançamentos" role="button" tabindex="0"></i>'}
                </div>
            </td>`;

        if (chave !== null) {
            ativarVisualizar(tr, chave, config.tituloModal(linha));
        }
        bodyTable.appendChild(tr);
    });

    const linhaTotal = document.createElement("tr");
    linhaTotal.className = "linha-total";
    linhaTotal.innerHTML = config.total(linhas).map(montarCelula).join("") + '<td class="col-acoes"></td>';
    bodyTable.appendChild(linhaTotal);
}

function montarCelula(valor) {
    if (valor && typeof valor === "object") {
        return `<td nowrap class="${valor.classe}">${escaparHtml(valor.texto)}</td>`;
    }
    return `<td nowrap>${escaparHtml(valor)}</td>`;
}

function celulaSaldo(saldo) {
    return { texto: formatarValor(saldo), classe: saldo < 0 ? "valor-negativo" : "" };
}

function resumoFluxo(linhas) {
    const entradas = somar(linhas, "entradas");
    const saidas = somar(linhas, "saidas");
    const saldo = entradas - saidas;
    const classe = saldo < 0 ? ' class="valor-negativo"' : "";
    return [formatarValor(entradas), formatarValor(saidas), `<span${classe}>${escaparHtml(formatarValor(saldo))}</span>`];
}

function linhaTotalFluxo(linhas) {
    const entradas = somar(linhas, "entradas");
    const saidas = somar(linhas, "saidas");
    return ["Total", formatarValor(entradas), formatarValor(saidas), celulaSaldo(entradas - saidas)];
}

function somar(linhas, campo) {
    return linhas.reduce((soma, linha) => soma + Number(linha[campo] || 0), 0);
}

function ativarVisualizar(tr, chave, titulo) {
    const iconeVisualizar = tr.querySelector(".btn-visualizar");
    iconeVisualizar.addEventListener("click", function () {
        abrirLancamentos(chave, titulo);
    });
    iconeVisualizar.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            abrirLancamentos(chave, titulo);
        }
    });
}

async function abrirLancamentos(chave, titulo) {
    const filtros = filtrosAtuais();
    const params = new URLSearchParams({ relatorio: relatorioAtual, lancamentos: chave });
    if (filtros.data_de) params.append("data_de", filtros.data_de);
    if (filtros.data_ate) params.append("data_ate", filtros.data_ate);

    try {
        const resposta = await fetch(`../../actions/relatorio-financeiro.php?${params.toString()}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            abrirModal("Erro", resultado.message || "Não foi possível carregar os lançamentos.", "OK", "btn-primary", null, false);
            return;
        }

        const lancamentos = resultado.lancamentos || [];
        const bodyLancamentos = document.getElementById("bodyLancamentos");

        document.getElementById("tituloLancamentos").textContent = titulo;
        document.getElementById("periodoLancamentos").textContent =
            `Período: ${formatarData(resultado.periodo.inicio)} a ${formatarData(resultado.periodo.fim)}`;

        reiniciarPaginacao(bodyLancamentos);
        bodyLancamentos.innerHTML = "";

        if (lancamentos.length === 0) {
            bodyLancamentos.innerHTML = '<tr><td colspan="6">Nenhum lançamento neste período.</td></tr>';
        }

        lancamentos.forEach((lancamento) => {
            const tr = document.createElement("tr");
            const saida = lancamento.movimento !== "Entrada";
            tr.innerHTML = `
                <td nowrap>${escaparHtml(formatarData(lancamento.data))}</td>
                <td nowrap><span class="badge-movimento ${saida ? "saida" : "entrada"}">${escaparHtml(lancamento.movimento)}</span></td>
                <td>${escaparHtml(lancamento.descricao)}</td>
                <td>${escaparHtml(lancamento.pessoa)}</td>
                <td>${escaparHtml(lancamento.projeto)}</td>
                <td nowrap${saida ? ' class="valor-negativo"' : ""}>${escaparHtml(formatarValor(lancamento.valor))}</td>
            `;
            bodyLancamentos.appendChild(tr);
        });

        document.getElementById("modalLancamentos").classList.remove("oculta");
    } catch (error) {
        console.error("Erro ao carregar lançamentos:", error);
        abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
    }
}

function fecharLancamentos() {
    document.getElementById("modalLancamentos").classList.add("oculta");
}

function trocarRelatorio(relatorio) {
    if (!RELATORIOS[relatorio]) relatorio = "periodo";
    relatorioAtual = relatorio;

    const tipoRelatorio = document.getElementById("tipo_relatorio");
    if (tipoRelatorio) tipoRelatorio.value = relatorio;

    document.querySelectorAll(".filtro-entidade").forEach((campo) => {
        campo.hidden = campo.dataset.relatorio !== relatorio;
    });

    history.replaceState(null, "", `#${relatorio}`);
    carregarRelatorio();
}

function filtrosAtuais() {
    return Object.fromEntries(new FormData(document.getElementById("formFiltroRelatorioFinanceiro")));
}

function formatarMes(mes) {
    const [ano, numero] = String(mes).split("-").map(Number);
    const texto = new Date(ano, numero - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function formatarDocumento(documento) {
    const digitos = String(documento ?? "").replace(/\D/g, "");
    if (digitos.length === 11) return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    if (digitos.length === 14) return digitos.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    return digitos ? documento : "-";
}

function formatarData(data) {
    if (!data) return "";
    const [ano, mes, dia] = String(data).split(" ")[0].split("-");
    return `${dia}/${mes}/${ano}`;
}

function formatarValor(valor) {
    if (valor === null || valor === undefined || valor === "") return "";
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function escaparHtml(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

window.addEventListener("DOMContentLoaded", function () {
    const formFiltro = document.getElementById("formFiltroRelatorioFinanceiro");

    formFiltro.addEventListener("submit", function (event) {
        event.preventDefault();
        carregarRelatorio();
    });

    document.getElementById("limparFiltros").addEventListener("click", function () {
        formFiltro.reset();
        trocarRelatorio(relatorioAtual);
    });

    const tipoRelatorio = document.getElementById("tipo_relatorio");
    if (tipoRelatorio) {
        tipoRelatorio.addEventListener("change", function () {
            trocarRelatorio(tipoRelatorio.value);
        });
    }

    document.getElementById("btnImprimir").addEventListener("click", function () {
        window.print();
    });
    document.getElementById("btnFecharLancamentos").addEventListener("click", fecharLancamentos);
    document.getElementById("btnOkLancamentos").addEventListener("click", fecharLancamentos);

    trocarRelatorio(location.hash.replace("#", "") || "periodo");
});
