async function listagemDespesa(filtros = {}){
    const bodyTable = document.getElementById("bodyTable");

    try {
        // Envia só os filtros preenchidos
        const params = new URLSearchParams();
        Object.entries(filtros).forEach(([chave, valor]) => {
            if (valor !== null && String(valor).trim() !== "") {
                params.append(chave, String(valor).trim());
            }
        });

        const resposta = await fetch(`../../actions/listagem-despesa.php?${params.toString()}`);
        const despesas = await resposta.json();

        bodyTable.innerHTML = "";

        if(!Array.isArray(despesas) || despesas.length === 0){
            bodyTable.innerHTML = '<tr><td colspan="9">Nenhuma despesa encontrada.</td></tr>';
            return;
        }

        despesas.forEach((despesa) => {
        const tr = document.createElement('tr');

        if (!despesa.status_despesa || despesa.status_despesa == 0) {
            tr.classList.add("linha-inativa");
        }

        tr.innerHTML = `
        <td>${escaparHtml(despesa.nome_despesa)}</td>
        <td>${escaparHtml(despesa.nome_fornecedor) || "-"}</td>
        <td>${escaparHtml(despesa.nome_categoria)}</td>
        <td>${escaparHtml(despesa.tipo_despesa)}</td>
        <td>${escaparHtml(despesa.nome_projeto) || "-"}</td>
        <td>${escaparHtml(nomeFormaPagamento(despesa.forma_pagamento))}</td>
        <td>${formatarData(despesa.data_vencimento ?? "")}</td>
        <td>${formatarValor(despesa.valor ?? "")}</td>
        <td>
            <div class="table-actions-cell">
                <i class="bi bi-eye btn-visualizar" title="Visualizar" role="button" tabindex="0"></i>
                <a href="edicao-despesa.php?id_despesa=${despesa.id_despesa}">
                    <i class="bi bi-pencil-square" title="Editar"></i>
                </a>
                <label class="switch-component">
                    <input type="checkbox" class="status-toggle" ${despesa.status_despesa && despesa.status_despesa != 0 ? "checked" : ""}>
                    <span class="switch-slider"></span>
                </label>
            </div>
        </td>
        `;

        const iconeVisualizar = tr.querySelector(".btn-visualizar");
        iconeVisualizar.addEventListener("click", function () {
            visualizarDespesa(despesa.id_despesa);
        });
        iconeVisualizar.addEventListener("keydown", function (evento) {
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                visualizarDespesa(despesa.id_despesa);
            }
        });

        const checkbox = tr.querySelector(".status-toggle");

        checkbox.addEventListener("change", function () {
            const novoStatus = this.checked;
            const acao = novoStatus ? "ativar" : "desativar";
            const titulo = novoStatus ? "Ativar despesa" : "Desativar despesa";
            const textoBotao = novoStatus ? "Ativar" : "Desativar";

            abrirModal(titulo, `Deseja ${acao} esta despesa?`, textoBotao, "btn-primary", function () {
                atualizarStatusDespesa(despesa.id_despesa, novoStatus, checkbox);
            }, true, function () {
                checkbox.checked = !novoStatus;
            });
        });

            bodyTable.appendChild(tr);
        });


    } catch (error){
        console.error("Erro ao carregar lista:", error);
        bodyTable.innerHTML = '<tr><td colspan="9">Erro ao carregar despesas.</td></tr>';
    }
}

async function atualizarStatusDespesa(idDespesa, novoStatus, checkbox) {
    try {
        const resposta = await fetch("../../actions/atualizar-status-despesa.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: `id_despesa=${encodeURIComponent(idDespesa)}&status=${novoStatus ? 1 : 0}`
        });
        const data = await resposta.json();

        if (data.sucesso) {
            listagemDespesa(filtrosAtuais());
            return;
        }

        checkbox.checked = !novoStatus;
        abrirModal("Erro", data.mensagem || "Não foi possível atualizar o status.", "OK", "btn-primary", null, false);
    } catch (error) {
        console.error("Erro ao atualizar status:", error);
        checkbox.checked = !novoStatus;
        abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
    }
}

async function visualizarDespesa(idDespesa) {
    try {
        const resposta = await fetch(`../../actions/visualizar-despesa.php?id=${encodeURIComponent(idDespesa)}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            abrirModal("Erro", resultado.message || "Não foi possível carregar a despesa.", "OK", "btn-primary", null, false);
            return;
        }

        const despesa = resultado.despesa;
        const textos = {
            detNome: despesa.nome,
            detFornecedor: despesa.nome_fornecedor,
            detCategoria: despesa.nome_categoria,
            detTipo: despesa.tipo_despesa,
            detProjeto: despesa.nome_projeto,
            detForma: nomeFormaPagamento(despesa.forma_pagamento),
            detVencimento: formatarData(despesa.data_vencimento),
            detLancamento: formatarData(despesa.data_lancamento),
            detStatus: despesa.status_despesa == 1 ? "Ativa" : "Inativa",
            detValor: formatarValor(despesa.valor),
            detDescricao: despesa.descricao
        };
        Object.entries(textos).forEach(([id, texto]) => {
            document.getElementById(id).textContent = texto || "-";
        });
        document.getElementById("detStatus").className = "badge-status " + (despesa.status_despesa == 1 ? "ativo" : "inativo");

        const lista = document.getElementById("detComprovantes");
        lista.innerHTML = "";
        if (resultado.comprovantes.length === 0) {
            lista.textContent = "Nenhum arquivo anexado";
        }
        resultado.comprovantes.forEach((comprovante) => {
            const link = document.createElement("a");
            link.href = "../../" + comprovante.arquivo;
            link.target = "_blank";
            link.rel = "noopener";
            link.innerHTML = '<i class="bi bi-paperclip"></i> ';
            link.append(comprovante.arquivo.split("/").pop());
            lista.appendChild(link);
        });

        document.getElementById("detEditar").href = `edicao-despesa.php?id_despesa=${encodeURIComponent(despesa.id_despesa)}`;
        document.getElementById("modalVisualizarDespesa").classList.remove("oculta");
    } catch (error) {
        console.error("Erro ao carregar a despesa:", error);
        abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
    }
}

function fecharVisualizarDespesa() {
    document.getElementById("modalVisualizarDespesa").classList.add("oculta");
}

function filtrosAtuais() {
    return Object.fromEntries(new FormData(document.getElementById("formFiltroDespesa")));
}

function nomeFormaPagamento(forma) {
    const nomes = { pix: "PIX", cartao: "Cartão", boleto: "Boleto" };
    return nomes[String(forma || "").toLowerCase()] || (forma ?? "");
}

function formatarData(data) {
    if (!data) return "";

    const [ano, mes, dia] = String(data).substring(0, 10).split("-");
    return `${dia}/${mes}/${ano}`;
}

function formatarValor(valor) {
    if (!valor) return "R$ 0,00";

    return parseFloat(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparHtml(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

window.addEventListener("DOMContentLoaded", function () {
    listagemDespesa();

    const formFiltro = document.getElementById("formFiltroDespesa");

    if (formFiltro) {
        formFiltro.addEventListener("submit", function (event) {
            event.preventDefault();

            const filtros = filtrosAtuais();
            const campoFim = document.getElementById("data_fim");
            limparErroCampo(campoFim);

            if (filtros.data_inicio && filtros.data_fim && filtros.data_inicio > filtros.data_fim) {
                mostrarErroCampo(campoFim, "A data de fim não pode ser antes da data de início.");
                campoFim.focus();
                return;
            }

            listagemDespesa(filtros);
        });
    }

    document.getElementById("btnFecharVisualizarDespesa").addEventListener("click", fecharVisualizarDespesa);
    document.getElementById("btnOkVisualizarDespesa").addEventListener("click", fecharVisualizarDespesa);

    const btnLimpar = document.getElementById("limparFiltros");

    if (btnLimpar && formFiltro) {
        btnLimpar.addEventListener("click", function () {
            formFiltro.reset();
            limparErroCampo(document.getElementById("data_fim"));
            listagemDespesa();
        });
    }
});