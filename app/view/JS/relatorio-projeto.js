async function carregarRelatorio(filtros = {}) {
    const bodyTable = document.getElementById("bodyTable");

    try {
        const params = new URLSearchParams();
        Object.entries(filtros).forEach(([chave, valor]) => {
            if (String(valor).trim() !== "") {
                params.append(chave, String(valor).trim());
            }
        });

        const resposta = await fetch(`../../actions/relatorio-projeto.php?${params.toString()}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            bodyTable.innerHTML = `<tr><td colspan="7">${escaparHtml(resultado.message)}</td></tr>`;
            return;
        }

        renderizarRelatorio(resultado.data || [], resultado.semProjeto);
    } catch (error) {
        console.error("Erro ao carregar relatório:", error);
        bodyTable.innerHTML = '<tr><td colspan="7">Erro ao carregar o relatório.</td></tr>';
    }
}

function renderizarRelatorio(projetos, semProjeto) {
    const bodyTable = document.getElementById("bodyTable");
    bodyTable.innerHTML = "";

    const linhas = semProjeto ? projetos.concat([semProjeto]) : projetos;
    const totalArrecadado = linhas.reduce((soma, linha) => soma + Number(linha.arrecadado), 0);
    const totalDoacoes = linhas.reduce((soma, linha) => soma + Number(linha.qtd_doacoes), 0);
    const projetosComDoacao = projetos.filter((projeto) => Number(projeto.qtd_doacoes) > 0).length;

    document.getElementById("resumoArrecadado").textContent = formatarValor(totalArrecadado);
    document.getElementById("resumoDoacoes").textContent = totalDoacoes;
    document.getElementById("resumoProjetos").textContent = projetosComDoacao;

    if (linhas.length === 0) {
        bodyTable.innerHTML = '<tr><td colspan="7">Nenhum projeto encontrado.</td></tr>';
        return;
    }

    projetos.forEach((projeto) => {
        const tr = document.createElement("tr");
        const percentual = calcularPercentual(projeto.arrecadado, projeto.valor_projeto);

        if (Number(projeto.status_projeto) !== 1) {
            tr.classList.add("linha-inativa");
        }

        tr.innerHTML = `
            <td nowrap>${escaparHtml(projeto.nome)}</td>
            <td nowrap>${escaparHtml(projeto.tipo_projeto)}</td>
            <td nowrap>${escaparHtml(formatarValor(projeto.valor_projeto))}</td>
            <td nowrap>${escaparHtml(formatarValor(projeto.arrecadado))}</td>
            <td>${montarProgresso(percentual)}</td>
            <td nowrap>${escaparHtml(projeto.qtd_doacoes)}</td>
            <td>
                <div class="table-actions-cell">
                    <i class="bi bi-eye btn-visualizar" title="Ver doações" role="button" tabindex="0"></i>
                </div>
            </td>
        `;

        ativarVisualizar(tr, projeto.id_projeto);
        bodyTable.appendChild(tr);
    });

    if (semProjeto) {
        const tr = document.createElement("tr");
        tr.className = "linha-sem-projeto linha-fixa";
        tr.innerHTML = `
            <td nowrap>Sem projeto</td>
            <td>-</td>
            <td>-</td>
            <td nowrap>${escaparHtml(formatarValor(semProjeto.arrecadado))}</td>
            <td>-</td>
            <td nowrap>${escaparHtml(semProjeto.qtd_doacoes)}</td>
            <td>
                <div class="table-actions-cell">
                    <i class="bi bi-eye btn-visualizar" title="Ver doações" role="button" tabindex="0"></i>
                </div>
            </td>
        `;
        ativarVisualizar(tr, "sem_projeto");
        bodyTable.appendChild(tr);
    }

    const linhaTotal = document.createElement("tr");
    linhaTotal.className = "linha-total linha-fixa";
    linhaTotal.innerHTML = `
        <td colspan="3">Total</td>
        <td nowrap>${escaparHtml(formatarValor(totalArrecadado))}</td>
        <td></td>
        <td>${escaparHtml(totalDoacoes)}</td>
        <td></td>
    `;
    bodyTable.appendChild(linhaTotal);
}

function ativarVisualizar(tr, idProjeto) {
    const iconeVisualizar = tr.querySelector(".btn-visualizar");
    iconeVisualizar.addEventListener("click", function () {
        abrirDoacoesProjeto(idProjeto);
    });
    iconeVisualizar.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            abrirDoacoesProjeto(idProjeto);
        }
    });
}

async function abrirDoacoesProjeto(idProjeto) {
    const filtros = filtrosAtuais();
    const params = new URLSearchParams({ id: idProjeto });
    if (filtros.data_de) params.append("data_de", filtros.data_de);
    if (filtros.data_ate) params.append("data_ate", filtros.data_ate);

    try {
        const resposta = await fetch(`../../actions/doacoes-projeto.php?${params.toString()}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            abrirModal("Erro", resultado.message || "Não foi possível carregar as doações.", "OK", "btn-primary", null, false);
            return;
        }

        const projeto = resultado.projeto;
        const doacoes = resultado.doacoes || [];
        const arrecadado = doacoes.reduce((soma, doacao) => soma + Number(doacao.valor), 0);
        const badge = document.getElementById("detStatus");

        document.getElementById("detArrecadado").textContent = formatarValor(arrecadado);
        document.getElementById("detQtd").textContent = doacoes.length;

        if (projeto) {
            const ativo = Number(projeto.status_projeto) === 1;
            document.getElementById("detNome").textContent = projeto.nome || "-";
            document.getElementById("detMeta").textContent = formatarValor(projeto.valor_projeto) || "-";
            document.getElementById("blocoMeta").classList.remove("oculto");
            badge.textContent = ativo ? "Ativo" : "Inativo";
            badge.className = "badge-status " + (ativo ? "ativo" : "inativo");
            badge.hidden = false;
        } else {
            document.getElementById("detNome").textContent = "Sem projeto";
            document.getElementById("blocoMeta").classList.add("oculto");
            badge.hidden = true;
        }
        document.getElementById("detPeriodo").textContent = descreverPeriodo(filtros.data_de, filtros.data_ate);

        const bodyDoacoes = document.getElementById("bodyDoacoesProjeto");
        reiniciarPaginacao(bodyDoacoes);
        bodyDoacoes.innerHTML = "";

        if (doacoes.length === 0) {
            bodyDoacoes.innerHTML = '<tr><td colspan="5">Nenhuma doação neste período.</td></tr>';
        }

        doacoes.forEach((doacao) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td nowrap>${escaparHtml(formatarData(doacao.data_doacao))}</td>
                <td>${escaparHtml(doacao.nome_doador)}</td>
                <td nowrap>${escaparHtml(doacao.tipo)}</td>
                <td nowrap>${escaparHtml(formatarValor(doacao.valor))}</td>
                <td nowrap>${Number(doacao.conciliada) === 1 ? "Sim" : "Não"}</td>
            `;
            bodyDoacoes.appendChild(tr);
        });

        document.getElementById("modalDoacoesProjeto").classList.remove("oculta");
    } catch (error) {
        console.error("Erro ao carregar doações:", error);
        abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
    }
}

function fecharDoacoesProjeto() {
    document.getElementById("modalDoacoesProjeto").classList.add("oculta");
}

function calcularPercentual(arrecadado, meta) {
    const valorMeta = Number(meta);
    if (!valorMeta) return null;
    return (Number(arrecadado) / valorMeta) * 100;
}

function montarProgresso(percentual) {
    if (percentual === null) {
        return "-";
    }

    const largura = Math.min(percentual, 100).toFixed(1);
    const texto = percentual.toLocaleString("pt-BR", { maximumFractionDigits: 0 }) + "%";

    return `
        <div class="progresso-meta">
            <div class="progresso-barra"><div class="progresso-preenchido" style="width: ${largura}%"></div></div>
            <span class="progresso-texto">${texto}</span>
        </div>
    `;
}

function descreverPeriodo(dataDe, dataAte) {
    if (dataDe && dataAte) return `Doações de ${formatarData(dataDe)} até ${formatarData(dataAte)}`;
    if (dataDe) return `Doações a partir de ${formatarData(dataDe)}`;
    if (dataAte) return `Doações até ${formatarData(dataAte)}`;
    return "Todas as doações";
}

function filtrosAtuais() {
    return Object.fromEntries(new FormData(document.getElementById("formFiltroRelatorio")));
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
    const formFiltro = document.getElementById("formFiltroRelatorio");

    formFiltro.addEventListener("submit", function (event) {
        event.preventDefault();
        carregarRelatorio(filtrosAtuais());
    });

    document.getElementById("limparFiltros").addEventListener("click", function () {
        formFiltro.reset();
        carregarRelatorio();
    });

    document.getElementById("btnFecharDoacoesProjeto").addEventListener("click", fecharDoacoesProjeto);
    document.getElementById("btnOkDoacoesProjeto").addEventListener("click", fecharDoacoesProjeto);

    carregarRelatorio();
});
