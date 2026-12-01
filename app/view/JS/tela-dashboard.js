// Cores dos gráficos (validadas para daltonismo e contraste).
// Verde = receitas, azul = despesas, em todos os gráficos da tela.
const COR_RECEITAS = "#1f7a3f";
const COR_DESPESAS = "#e67e22";
// Cores do texto e da grade dos gráficos, no modo claro e no modo noturno
const CORES_GRAFICO = {
    claro:  { texto: "#333333", texto2: "#555555", grade: "#e6e6e6" },
    escuro: { texto: "#e7ede9", texto2: "#b8c4be", grade: "#33423a" },
};

function corGrafico(nome) {
    const tema = document.documentElement.getAttribute("data-tema") === "escuro" ? "escuro" : "claro";
    return CORES_GRAFICO[tema][nome];
}

async function buscarDados(filtros) {
    const params = new URLSearchParams();
    Object.entries(filtros).forEach(([chave, valor]) => {
        if (String(valor).trim() !== "") {
            params.append(chave, String(valor).trim());
        }
    });

    const resposta = await fetch(`../../actions/dashboard.php?${params.toString()}`);
    const resultado = await resposta.json();

    if (!resultado.success) {
        throw new Error(resultado.message || "Não foi possível carregar o dashboard.");
    }

    return resultado.data;
}

// --------------------------------------------------------------------------
// Formatação
// --------------------------------------------------------------------------
function formatarValor(valor) {
    return (Number(valor) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarValorCurto(valor) {
    const numero = Number(valor) || 0;
    if (Math.abs(numero) >= 1000) {
        return "R$ " + (numero / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil";
    }
    return formatarValor(numero);
}

function formatarData(data) {
    if (!data) return "-";
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
}

function formatarMes(anoMes) {
    const nomes = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    const [ano, mes] = anoMes.split("-");
    return `${nomes[Number(mes) - 1]}/${ano.slice(2)}`;
}

function textoVariacao(atual, anterior) {
    if (anterior === null || anterior === undefined || anterior === 0) {
        return "Sem valores no período anterior";
    }
    const pct = ((atual - anterior) / anterior) * 100;
    const seta = pct >= 0 ? "▲" : "▼";
    return `${seta} ${Math.abs(pct).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% vs período anterior`;
}

// --------------------------------------------------------------------------
// Cards
// --------------------------------------------------------------------------
function atualizarCards(resumo) {
    document.getElementById("cardReceitas").textContent = formatarValor(resumo.receitas);
    document.getElementById("cardDespesas").textContent = formatarValor(resumo.despesas);
    document.getElementById("cardSaldo").textContent    = formatarValor(resumo.saldo);
    document.getElementById("cardPendentes").textContent =
        `${resumo.pendentes_qtd} ${resumo.pendentes_qtd === 1 ? "doação" : "doações"}`;
    document.getElementById("cardPendentesValor").innerHTML =
        `${formatarValor(resumo.pendentes_valor)} · Conciliar <i class="bi bi-arrow-right"></i>`;

    document.getElementById("varReceitas").textContent = textoVariacao(resumo.receitas, resumo.receitas_anterior);
    document.getElementById("varDespesas").textContent = textoVariacao(resumo.despesas, resumo.despesas_anterior);
}

// --------------------------------------------------------------------------
// Gráficos (Chart.js)
// --------------------------------------------------------------------------
let graficoMensal = null;
let graficoCategorias = null;
let graficoProjetos = null;

const telaEstreita = () => window.innerWidth < 600;

// Escreve o valor e a porcentagem na ponta de cada barra horizontal
// (em tela estreita só o valor; a porcentagem continua no tooltip)
const pluginRotuloValor = {
    id: "rotuloValor",
    afterDatasetsDraw(chart) {
        const dados = chart.data.datasets[0].data;
        const total = dados.reduce((t, v) => t + v, 0);
        const { ctx } = chart;

        ctx.save();
        ctx.font = "600 12px Arial, Helvetica, sans-serif";
        ctx.fillStyle = corGrafico("texto");
        ctx.textBaseline = "middle";

        chart.getDatasetMeta(0).data.forEach((barra, i) => {
            const pct = total ? Math.round((dados[i] / total) * 100) : 0;
            const texto = telaEstreita()
                ? formatarValorCurto(dados[i])
                : `${formatarValorCurto(dados[i])} (${pct}%)`;
            ctx.fillText(texto, barra.x + 8, barra.y);
        });

        ctx.restore();
    },
};

function configurarChartJs() {
    Chart.defaults.font.family = "Arial, Helvetica, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.color = corGrafico("texto2");
    Chart.defaults.plugins.tooltip.backgroundColor = "#191919";
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.boxPadding = 4;
    Chart.defaults.plugins.tooltip.usePointStyle = true;
}

// Mantém Receitas e Despesas lado a lado em cada mês, com 4px entre elas,
// qualquer que seja a quantidade de meses ou a largura da tela.
const LARGURA_BARRA_MENSAL = 32;
function ajustarAgrupamento(chart) {
    const meses = chart.data.labels.length || 1;
    const larguraArea = chart.chartArea ? chart.chartArea.width : chart.width;
    const larguraMes = larguraArea / meses;
    const larguraGrupo = 2 * LARGURA_BARRA_MENSAL + 4;
    chart.options.datasets.bar.categoryPercentage = Math.min(0.7, larguraGrupo / larguraMes);
}

function criarGraficoMensal() {
    graficoMensal = new Chart(document.getElementById("graficoMensal"), {
        type: "bar",
        data: {
            labels: [],
            datasets: [
                { label: "Receitas", data: [], backgroundColor: COR_RECEITAS, borderRadius: 4, maxBarThickness: LARGURA_BARRA_MENSAL },
                { label: "Despesas", data: [], backgroundColor: COR_DESPESAS, borderRadius: 4, maxBarThickness: LARGURA_BARRA_MENSAL },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            datasets: { bar: { categoryPercentage: 0.5, barPercentage: 0.94 } },
            onResize: (chart) => { ajustarAgrupamento(chart); chart.update("none"); },
            plugins: {
                legend: {
                    position: "bottom",
                    align: "center",
                    labels: {
                        usePointStyle: true,
                        pointStyle: "rectRounded",
                        boxWidth: 14,
                        boxHeight: 14,
                        color: corGrafico("texto"),
                        font: { size: 15, weight: "600" },
                        padding: 24,
                    },
                },
                tooltip: {
                    callbacks: {
                        label: (item) => ` ${item.dataset.label}: ${formatarValor(item.parsed.y)}`,
                        footer: (itens) => {
                            const receitas = itens.find((i) => i.datasetIndex === 0)?.parsed.y || 0;
                            const despesas = itens.find((i) => i.datasetIndex === 1)?.parsed.y || 0;
                            return `Saldo: ${formatarValor(receitas - despesas)}`;
                        },
                    },
                },
            },
            scales: {
                x: { grid: { display: false }, border: { color: corGrafico("grade") }, ticks: { color: corGrafico("texto2") } },
                y: {
                    beginAtZero: true,
                    grid: { color: corGrafico("grade") },
                    border: { display: false },
                    ticks: { color: corGrafico("texto2"), maxTicksLimit: 6, callback: (v) => formatarValorCurto(v) },
                },
            },
        },
    });
}

function criarGraficoHorizontal(idCanvas, cor, nomeSerie) {
    return new Chart(document.getElementById(idCanvas), {
        type: "bar",
        data: {
            labels: [],
            datasets: [{ label: nomeSerie, data: [], backgroundColor: cor, borderRadius: 4, maxBarThickness: 22 }],
        },
        plugins: [pluginRotuloValor],
        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: () => ({ right: telaEstreita() ? 76 : 110 }) },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (item) => {
                            const total = item.dataset.data.reduce((t, v) => t + v, 0);
                            const pct = total ? ((item.parsed.x / total) * 100).toFixed(1).replace(".", ",") : 0;
                            return ` ${formatarValor(item.parsed.x)} (${pct}% do total)`;
                        },
                    },
                },
            },
            scales: {
                x: { display: false, beginAtZero: true, grid: { display: false } },
                y: {
                    grid: { display: false },
                    border: { display: false },
                    ticks: {
                        color: corGrafico("texto"),
                        // Em telas estreitas, encurta nomes longos (o nome completo aparece no tooltip)
                        callback: function (valor) {
                            const nome = this.getLabelForValue(valor);
                            const limite = telaEstreita() ? 14 : 30;
                            return nome.length > limite ? nome.slice(0, limite - 1) + "…" : nome;
                        },
                    },
                },
            },
        },
    });
}

// Troca as cores dos gráficos quando o modo noturno é ligado ou desligado
function aplicarCoresGraficos() {
    if (typeof Chart === "undefined") return;
    Chart.defaults.color = corGrafico("texto2");

    if (graficoMensal) {
        const opcoes = graficoMensal.options;
        opcoes.plugins.legend.labels.color = corGrafico("texto");
        opcoes.scales.x.border.color = corGrafico("grade");
        opcoes.scales.x.ticks.color = corGrafico("texto2");
        opcoes.scales.y.grid.color = corGrafico("grade");
        opcoes.scales.y.ticks.color = corGrafico("texto2");
        graficoMensal.update("none");
    }

    [graficoCategorias, graficoProjetos].forEach((grafico) => {
        if (!grafico) return;
        grafico.options.scales.y.ticks.color = corGrafico("texto");
        grafico.update("none");
    });
}

window.addEventListener("temaalterado", aplicarCoresGraficos);

// Ajusta a altura do gráfico horizontal pela quantidade de barras
function ajustarAltura(idArea, quantidade) {
    document.getElementById(idArea).style.height = `${Math.max(quantidade * 44 + 20, 140)}px`;
}

function mostrarVazio(idArea, vazio, texto) {
    const area = document.getElementById(idArea);
    let aviso = area.querySelector(".grafico-vazio");

    if (!aviso) {
        aviso = document.createElement("p");
        aviso.className = "grafico-vazio";
        area.appendChild(aviso);
    }

    aviso.textContent = texto;
    aviso.hidden = !vazio;
    area.querySelector("canvas").style.visibility = vazio ? "hidden" : "";
}

function atualizarGraficos(dados) {
    // Receitas x Despesas por mês
    graficoMensal.data.labels = dados.mensal.map((m) => formatarMes(m.mes));
    graficoMensal.data.datasets[0].data = dados.mensal.map((m) => m.receitas);
    graficoMensal.data.datasets[1].data = dados.mensal.map((m) => m.despesas);
    ajustarAgrupamento(graficoMensal);
    graficoMensal.update();

    // Despesas por categoria (maior para o menor)
    const categorias = [...dados.despesas_categoria].sort((a, b) => b.total - a.total);
    ajustarAltura("areaCategorias", categorias.length);
    mostrarVazio("areaCategorias", categorias.length === 0, "Nenhuma despesa paga no período.");
    graficoCategorias.data.labels = categorias.map((c) => c.categoria);
    graficoCategorias.data.datasets[0].data = categorias.map((c) => c.total);
    graficoCategorias.update();
    document.getElementById("totalCategorias").textContent =
        "Total: " + formatarValor(categorias.reduce((t, c) => t + c.total, 0));

    // Receitas por projeto (maior para o menor)
    const projetos = [...dados.receitas_projeto].sort((a, b) => b.total - a.total);
    ajustarAltura("areaProjetos", projetos.length);
    mostrarVazio("areaProjetos", projetos.length === 0, "Nenhuma doação conciliada no período.");
    graficoProjetos.data.labels = projetos.map((p) => p.projeto);
    graficoProjetos.data.datasets[0].data = projetos.map((p) => p.total);
    graficoProjetos.update();
    document.getElementById("totalProjetos").textContent =
        "Total: " + formatarValor(projetos.reduce((t, p) => t + p.total, 0));
}

// --------------------------------------------------------------------------
// Filtros
// --------------------------------------------------------------------------
function lerFiltros() {
    return {
        periodo:     document.getElementById("periodo").value,
        data_inicio: document.getElementById("data_inicio").value,
        data_fim:    document.getElementById("data_fim").value,
        projeto:     document.getElementById("projeto").value,
    };
}

function atualizarPeriodoExibido(periodo) {
    const texto = document.getElementById("periodoExibido");
    if (!periodo) { texto.textContent = ""; return; }
    texto.innerHTML = `<i class="bi bi-calendar3"></i> ${formatarData(periodo.inicio)} a ${formatarData(periodo.fim)}`;
}

async function carregarDashboard() {
    try {
        const dados = await buscarDados(lerFiltros());
        atualizarPeriodoExibido(dados.periodo);
        atualizarCards(dados.resumo);
        if (graficoMensal) atualizarGraficos(dados);
    } catch (erro) {
        console.error("Erro ao carregar o dashboard", erro);
    }
}

// --------------------------------------------------------------------------
// Início
// --------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    if (typeof Chart !== "undefined") {
        configurarChartJs();
        criarGraficoMensal();
        graficoCategorias = criarGraficoHorizontal("graficoCategorias", COR_DESPESAS, "Despesas");
        graficoProjetos   = criarGraficoHorizontal("graficoProjetos", COR_RECEITAS, "Receitas");
    } else {
        document.querySelectorAll(".grafico-area").forEach((area) => {
            area.innerHTML = `<p class="grafico-erro">Não foi possível carregar os gráficos.</p>`;
        });
    }

    const periodo = document.getElementById("periodo");
    const datas = [document.getElementById("data_inicio"), document.getElementById("data_fim")];

    periodo.addEventListener("change", () => {
        if (periodo.value !== "personalizado") {
            datas.forEach((campo) => { campo.value = ""; });
        }
    });

    datas.forEach((campo) => {
        campo.addEventListener("change", () => {
            if (campo.value) {
                periodo.value = "personalizado";
            }
        });
    });

    document.getElementById("formFiltroDashboard").addEventListener("submit", (e) => {
        e.preventDefault();
        carregarDashboard();
    });

    carregarDashboard();
});