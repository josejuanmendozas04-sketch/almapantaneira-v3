document.addEventListener("DOMContentLoaded", () => {
    const formFiltro = document.getElementById("formFiltro");
    const bodyTable = document.getElementById("bodyTable");
    const modalDetalhes = document.getElementById("modalConciliacao");
    let doacaoSelecionada = null;

    function escaparHtml(texto) {
        const div = document.createElement("div");
        div.textContent = texto ?? "";
        return div.innerHTML;
    }

    function formatarData(data) {
        if (!data) return "-";
        const [ano, mes, dia] = data.substring(0, 10).split("-");
        return `${dia}/${mes}/${ano}`;
    }

    function formatarValor(valor) {
        const numero = parseFloat(valor) || 0;
        return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function estaConfirmada(doacao) {
        return Number(doacao.conciliada) === 1;
    }

    async function carregarDoacoes() {
        const params = new URLSearchParams(new FormData(formFiltro));

        try {
            const resposta = await fetch(`../../actions/listagem-conciliacao-doacao.php?${params.toString()}`);
            if (!resposta.ok) throw new Error("Erro na resposta do servidor");

            const resultado = await resposta.json();
            atualizarResumo(resultado.resumo || {});
            renderizarTabela(resultado.data || []);
        } catch (erro) {
            console.error("Erro ao carregar conciliação:", erro);
            bodyTable.innerHTML = '<tr><td colspan="8" class="tabela-vazia">Erro ao carregar doações.</td></tr>';
        }
    }

    function atualizarResumo(resumo) {
        document.getElementById("resumoPendentesQtd").textContent = resumo.pendentes_qtd ?? 0;
        document.getElementById("resumoPendentesValor").textContent = formatarValor(resumo.pendentes_valor);
        document.getElementById("resumoConfirmadasQtd").textContent = resumo.confirmadas_qtd ?? 0;
        document.getElementById("resumoConfirmadasValor").textContent = formatarValor(resumo.confirmadas_valor);
    }

    function renderizarTabela(lista) {
        bodyTable.innerHTML = "";

        if (lista.length === 0) {
            bodyTable.innerHTML = '<tr><td colspan="8" class="tabela-vazia">Nenhuma doação encontrada para os filtros selecionados.</td></tr>';
            return;
        }

        lista.forEach((doacao) => {
            const tr = document.createElement("tr");
            const confirmada = estaConfirmada(doacao);
            const totalComprovantes = Number(doacao.total_comprovantes) || 0;

            const comprovantes = totalComprovantes > 0
                ? `<a href="#" class="link-comprovante" data-acao="ver"><i class="bi bi-paperclip"></i> ${totalComprovantes === 1 ? "1 arquivo" : totalComprovantes + " arquivos"}</a>`
                : '<span class="sem-comprovante">Sem anexo</span>';

            const status = confirmada
                ? `<span class="status-badge confirmada" title="Confirmada em ${formatarData(doacao.data_conciliacao)}"><i class="bi bi-check2"></i> Confirmada</span>`
                : '<span class="status-badge pendente"><i class="bi bi-hourglass-split"></i> Pendente</span>';

            const acoes = confirmada
                ? `<i class="bi bi-eye" title="Visualizar" data-acao="ver"></i>
                   <i class="bi bi-arrow-counterclockwise" title="Desfazer conciliação" data-acao="desfazer"></i>`
                : `<i class="bi bi-eye" title="Visualizar" data-acao="ver"></i>
                   <button type="button" class="btn-confirmar" data-acao="confirmar">
                       <i class="bi bi-check-lg"></i> Confirmar
                   </button>`;

            tr.innerHTML = `
                <td>${formatarData(doacao.data_doacao)}</td>
                <td>${escaparHtml(doacao.nome_doador)}</td>
                <td>${escaparHtml(doacao.projeto)}</td>
                <td>${escaparHtml(doacao.forma_pagamento)}</td>
                <td class="valor">${formatarValor(doacao.valor)}</td>
                <td>${comprovantes}</td>
                <td>${status}</td>
                <td><div class="table-actions-cell">${acoes}</div></td>
            `;

            tr.querySelectorAll("[data-acao]").forEach((el) => {
                el.addEventListener("click", (evento) => {
                    evento.preventDefault();
                    if (el.dataset.acao === "desfazer") {
                        confirmarDesfazer(doacao);
                        return;
                    }
                    abrirDetalhes(doacao);
                });
            });

            bodyTable.appendChild(tr);
        });
    }

    async function carregarComprovantes(idDoacao) {
        const lista = document.getElementById("detComprovantes");
        lista.innerHTML = '<span class="sem-comprovante">Carregando...</span>';

        try {
            const resposta = await fetch(`../../actions/conciliacao-doacao.php?id=${encodeURIComponent(idDoacao)}`);
            const resultado = await resposta.json();
            const comprovantes = resultado.comprovantes || [];

            if (!doacaoSelecionada || doacaoSelecionada.id_doacao !== idDoacao) return;

            lista.innerHTML = "";
            if (comprovantes.length === 0) {
                lista.innerHTML = '<span class="sem-comprovante">Nenhum arquivo anexado</span>';
                return;
            }

            comprovantes.forEach((comprovante) => {
                const link = document.createElement("a");
                link.href = "../../" + comprovante.arquivo;
                link.target = "_blank";
                link.rel = "noopener";
                link.className = "link-comprovante";
                link.innerHTML = '<i class="bi bi-paperclip"></i> ';
                link.append(comprovante.arquivo.split("/").pop());
                lista.appendChild(link);
            });
        } catch (erro) {
            console.error("Erro ao carregar comprovantes:", erro);
            lista.innerHTML = '<span class="sem-comprovante">Não foi possível carregar os comprovantes.</span>';
        }
    }

    function abrirDetalhes(doacao) {
        doacaoSelecionada = doacao;
        const confirmada = estaConfirmada(doacao);
        const semComprovante = (Number(doacao.total_comprovantes) || 0) === 0;

        document.querySelector("#modalConciliacao .modal-header h2").textContent = confirmada ? "Doação Confirmada" : "Confirmar Recebimento";

        document.getElementById("detDoador").textContent = doacao.nome_doador || "-";
        document.getElementById("detEmail").textContent = doacao.email_doador || "Não informado";
        document.getElementById("detTipo").textContent = doacao.tipo || "-";
        document.getElementById("detProjeto").textContent = doacao.projeto || "-";
        document.getElementById("detData").textContent = formatarData(doacao.data_doacao);
        document.getElementById("detForma").textContent = doacao.forma_pagamento || "-";
        document.getElementById("detDescricao").textContent = doacao.descricao || "-";
        document.getElementById("detValor").textContent = formatarValor(doacao.valor);

        document.getElementById("avisoSemComprovante").classList.toggle("oculta", confirmada || !semComprovante);
        document.getElementById("btnConfirmarRecebimento").classList.toggle("oculta", confirmada);
        document.getElementById("btnDesfazerConciliacao").classList.toggle("oculta", !confirmada);
        document.getElementById("infoConfirmada").classList.toggle("oculta", !confirmada);
        document.getElementById("btnCancelarConciliacao").textContent = confirmada ? "Fechar" : "Cancelar";

        if (confirmada) {
            const usuario = doacao.confirmado_por ? ` por ${doacao.confirmado_por}` : "";
            document.getElementById("textoConfirmada").textContent = `Recebimento confirmado em ${formatarData(doacao.data_conciliacao)}${usuario}.`;
        }

        modalDetalhes.classList.remove("oculta");
        carregarComprovantes(doacao.id_doacao);
    }

    function fecharDetalhes() {
        modalDetalhes.classList.add("oculta");
        doacaoSelecionada = null;
    }

    async function enviarConciliacao(doacao, acao) {
        const dados = new FormData();
        dados.append("id_doacao", doacao.id_doacao);
        dados.append("acao", acao);

        try {
            const resposta = await fetch("../../actions/conciliacao-doacao.php", {
                method: "POST",
                body: dados
            });
            const resultado = await resposta.json();

            fecharDetalhes();
            await carregarDoacoes();
            abrirModal(resultado.success ? "Conciliação" : "Erro", resultado.message, "OK", "btn-primary", null, false);
        } catch (erro) {
            console.error("Erro na conciliação:", erro);
            abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
        }
    }

    function confirmarRecebimento() {
        if (!doacaoSelecionada) return;
        const doacao = doacaoSelecionada;
        abrirModal("Confirmar recebimento", `Confirmar o recebimento de ${formatarValor(doacao.valor)} de ${doacao.nome_doador}?`, "Confirmar", "btn-primary", () => enviarConciliacao(doacao, "confirmar"), true);
    }

    function confirmarDesfazer(doacao) {
        abrirModal("Desfazer conciliação", `A doação de ${doacao.nome_doador} voltará para pendente. Deseja continuar?`, "Desfazer", "btn-primary", () => enviarConciliacao(doacao, "desfazer"), true);
    }

    formFiltro.addEventListener("submit", (evento) => {
        evento.preventDefault();
        carregarDoacoes();
    });

    document.getElementById("limparFiltros").addEventListener("click", () => {
        formFiltro.reset();
        carregarDoacoes();
    });

    document.getElementById("btnFecharModalConciliacao").addEventListener("click", fecharDetalhes);
    document.getElementById("btnCancelarConciliacao").addEventListener("click", fecharDetalhes);
    document.getElementById("btnConfirmarRecebimento").addEventListener("click", confirmarRecebimento);
    document.getElementById("btnDesfazerConciliacao").addEventListener("click", () => {
        if (doacaoSelecionada) confirmarDesfazer(doacaoSelecionada);
    });

    modalDetalhes.addEventListener("click", (evento) => {
        if (evento.target === modalDetalhes) fecharDetalhes();
    });

    carregarDoacoes();
});
