document.addEventListener("DOMContentLoaded", () => {
    const formFiltro = document.getElementById("formFiltroConciliacaoDespesa");
    const bodyTable = document.getElementById("bodyTable");
    const modalDetalhes = document.getElementById("modalConciliacao");
    const campoData = document.getElementById("data_pagamento");
    const campoValor = document.getElementById("valor_pago");
    let despesaSelecionada = null;
    let hoje = "";

    const FORMAS_ANTIGAS = { Pix: "PIX", Cartao: "Cartão" };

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

    function nomeForma(forma) {
        return FORMAS_ANTIGAS[forma] || forma || "-";
    }

    function mostrar(id, visivel) {
        document.getElementById(id).classList.toggle("oculta", !visivel);
    }

    function textoDias(dias) {
        return `${dias} ${dias === 1 ? "dia" : "dias"}`;
    }

    async function carregarDespesas() {
        const params = new URLSearchParams(new FormData(formFiltro));

        try {
            const resposta = await fetch(`../../actions/listagem-conciliacao-despesa.php?${params.toString()}`);
            const resultado = await resposta.json();

            if (!resultado.success) {
                bodyTable.innerHTML = `<tr><td colspan="9" class="tabela-vazia">${escaparHtml(resultado.message)}</td></tr>`;
                return;
            }

            hoje = resultado.hoje || "";
            atualizarResumo(resultado.resumo || {});
            renderizarTabela(resultado.data || []);
        } catch (erro) {
            console.error("Erro ao carregar conciliação:", erro);
            bodyTable.innerHTML = '<tr><td colspan="9" class="tabela-vazia">Erro ao carregar despesas.</td></tr>';
        }
    }

    function atualizarResumo(resumo) {
        const grupos = { APagar: "a_pagar", Vencidas: "vencidas", Proximas: "proximas", Pagas: "pagas" };
        Object.entries(grupos).forEach(([sufixo, chave]) => {
            document.getElementById(`resumo${sufixo}Qtd`).textContent = resumo[`${chave}_qtd`] ?? 0;
            document.getElementById(`resumo${sufixo}Valor`).textContent = formatarValor(resumo[`${chave}_valor`]);
        });
    }

    function badgeStatus(despesa) {
        if (despesa.situacao === "paga") {
            return `<span class="status-badge paga" title="Paga em ${formatarData(despesa.data_pagamento)}"><i class="bi bi-check2"></i> Paga</span>`;
        }
        if (despesa.situacao === "vencida") {
            return `<span class="status-badge vencida" title="Venceu há ${textoDias(Number(despesa.dias_atraso))}"><i class="bi bi-exclamation-triangle-fill"></i> Vencida</span>`;
        }
        return '<span class="status-badge pendente"><i class="bi bi-hourglass-split"></i> Pendente</span>';
    }

    function renderizarTabela(lista) {
        bodyTable.innerHTML = "";

        if (lista.length === 0) {
            bodyTable.innerHTML = '<tr><td colspan="9" class="tabela-vazia">Nenhuma despesa encontrada para os filtros selecionados.</td></tr>';
            return;
        }

        lista.forEach((despesa) => {
            const tr = document.createElement("tr");
            const paga = despesa.situacao === "paga";
            const totalComprovantes = Number(despesa.total_comprovantes) || 0;

            if (despesa.situacao === "vencida") tr.classList.add("linha-vencida");

            const comprovantes = totalComprovantes > 0
                ? `<a href="#" class="link-comprovante" data-acao="ver"><i class="bi bi-paperclip"></i> ${totalComprovantes === 1 ? "1 arquivo" : totalComprovantes + " arquivos"}</a>`
                : '<span class="sem-comprovante">Sem anexo</span>';

            const acoes = paga
                ? `<i class="bi bi-eye" title="Visualizar" data-acao="ver"></i>
                   <i class="bi bi-arrow-counterclockwise" title="Desfazer pagamento" data-acao="desfazer"></i>`
                : `<i class="bi bi-eye" title="Visualizar" data-acao="ver"></i>
                   <button type="button" class="btn-confirmar" data-acao="confirmar">
                       <i class="bi bi-check-lg"></i> Confirmar
                   </button>`;

            tr.innerHTML = `
                <td>${formatarData(despesa.data_vencimento)}</td>
                <td>
                    <span class="despesa-nome">${escaparHtml(despesa.nome)}</span>
                    <span class="despesa-fornecedor">${escaparHtml(despesa.nome_fornecedor || "-")}</span>
                </td>
                <td>${escaparHtml(despesa.nome_categoria || "-")}</td>
                <td>${escaparHtml(despesa.nome_projeto)}</td>
                <td>${escaparHtml(nomeForma(despesa.forma_pagamento))}</td>
                <td class="valor">${formatarValor(despesa.valor)}</td>
                <td>${comprovantes}</td>
                <td>${badgeStatus(despesa)}</td>
                <td><div class="table-actions-cell">${acoes}</div></td>
            `;

            tr.querySelectorAll("[data-acao]").forEach((el) => {
                el.addEventListener("click", (evento) => {
                    evento.preventDefault();
                    if (el.dataset.acao === "desfazer") {
                        confirmarDesfazer(despesa);
                        return;
                    }
                    abrirDetalhes(despesa);
                });
            });

            bodyTable.appendChild(tr);
        });
    }

    async function carregarComprovantes(idDespesa) {
        const lista = document.getElementById("detComprovantes");
        lista.innerHTML = '<span class="sem-comprovante">Carregando...</span>';

        try {
            const resposta = await fetch(`../../actions/conciliacao-despesa.php?id=${encodeURIComponent(idDespesa)}`);
            const resultado = await resposta.json();
            const comprovantes = resultado.comprovantes || [];

            if (!despesaSelecionada || despesaSelecionada.id_despesa !== idDespesa) return;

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

    function textoPagamento(despesa) {
        const diferenca = parseFloat(despesa.valor_pago) - parseFloat(despesa.valor);
        const usuario = despesa.confirmado_por ? ` por ${despesa.confirmado_por}` : "";
        let texto = `Pagamento de ${formatarData(despesa.data_pagamento)} confirmado${usuario}. Valor pago ${formatarValor(despesa.valor_pago)}`;
        if (Math.abs(diferenca) >= 0.01) {
            texto += ` (${diferenca > 0 ? "+" : "-"}${formatarValor(Math.abs(diferenca))})`;
        }
        return texto + ".";
    }

    function abrirDetalhes(despesa) {
        despesaSelecionada = despesa;
        const paga = despesa.situacao === "paga";
        const vencida = despesa.situacao === "vencida";

        document.getElementById("tituloModal").textContent = paga ? "Despesa Paga" : "Confirmar Pagamento";
        document.getElementById("detNome").textContent = despesa.nome || "-";
        document.getElementById("detFornecedor").textContent = despesa.nome_fornecedor || "-";
        document.getElementById("detCategoria").textContent = despesa.nome_categoria || "-";
        document.getElementById("detProjeto").textContent = despesa.nome_projeto || "-";
        document.getElementById("detVencimento").textContent = formatarData(despesa.data_vencimento);
        document.getElementById("detForma").textContent = nomeForma(despesa.forma_pagamento);
        document.getElementById("detDescricao").textContent = despesa.descricao || "-";
        document.getElementById("detValor").textContent = formatarValor(despesa.valor);

        mostrar("avisoVencida", vencida);
        if (vencida) {
            document.getElementById("textoVencida").textContent = `Venceu há ${textoDias(Number(despesa.dias_atraso))}. Verifique se houve cobrança de juros ou multa.`;
        }

        [campoData, campoValor].forEach(limparErroCampo);
        mostrar("formPagamento", !paga);
        mostrar("avisoDiferenca", false);
        mostrar("avisoSemComprovante", !paga && (Number(despesa.total_comprovantes) || 0) === 0);
        mostrar("btnConfirmarPagamento", !paga);
        mostrar("btnDesfazerPagamento", paga);
        mostrar("infoPaga", paga);
        document.getElementById("btnCancelarConciliacao").textContent = paga ? "Fechar" : "Cancelar";

        if (paga) {
            document.getElementById("textoPaga").textContent = textoPagamento(despesa);
        } else {
            campoData.value = hoje;
            campoData.max = hoje;
            campoValor.value = parseFloat(despesa.valor).toFixed(2);
        }

        modalDetalhes.classList.remove("oculta");
        carregarComprovantes(despesa.id_despesa);
    }

    function fecharDetalhes() {
        modalDetalhes.classList.add("oculta");
        despesaSelecionada = null;
    }

    function verificarDiferenca() {
        if (!despesaSelecionada) return;
        const valorPago = parseFloat(campoValor.value);
        const diferenca = valorPago - parseFloat(despesaSelecionada.valor);

        if (isNaN(valorPago) || valorPago <= 0 || Math.abs(diferenca) < 0.01) {
            mostrar("avisoDiferenca", false);
            return;
        }

        document.getElementById("textoDiferenca").textContent = diferenca > 0
            ? `Valor pago ${formatarValor(diferenca)} acima do valor da despesa (juros ou multa).`
            : `Valor pago ${formatarValor(Math.abs(diferenca))} abaixo do valor da despesa (desconto).`;
        mostrar("avisoDiferenca", true);
    }

    function validarPagamento() {
        [campoData, campoValor].forEach(limparErroCampo);

        if (!campoData.value) {
            mostrarErroCampo(campoData, "Informe a data do pagamento.", "vazio");
        } else if (hoje && campoData.value > hoje) {
            mostrarErroCampo(campoData, "A data do pagamento não pode ser no futuro.");
        }

        if (campoValor.value === "") {
            mostrarErroCampo(campoValor, "Informe o valor pago.", "vazio");
        } else if (Number(campoValor.value) <= 0) {
            mostrarErroCampo(campoValor, "O valor pago precisa ser maior que zero.");
        }

        const primeiroInvalido = document.querySelector("#formPagamento .campo-invalido");
        if (primeiroInvalido) {
            primeiroInvalido.focus();
            return false;
        }
        return true;
    }

    async function enviarConciliacao(despesa, acao, extras) {
        const dados = new FormData();
        dados.append("id_despesa", despesa.id_despesa);
        dados.append("acao", acao);
        Object.entries(extras || {}).forEach(([chave, valor]) => dados.append(chave, valor));

        try {
            const resposta = await fetch("../../actions/conciliacao-despesa.php", {
                method: "POST",
                body: dados
            });
            const resultado = await resposta.json();

            if (resultado.success) {
                fecharDetalhes();
                await carregarDespesas();
            }
            abrirModal(resultado.success ? "Conciliação" : "Erro", resultado.message, "OK", "btn-primary", null, false);
        } catch (erro) {
            console.error("Erro na conciliação:", erro);
            abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
        }
    }

    function confirmarPagamento() {
        if (!despesaSelecionada || !validarPagamento()) return;
        const despesa = despesaSelecionada;
        const dataPagamento = campoData.value;
        const valorPago = campoValor.value;

        abrirModal(
            "Confirmar pagamento",
            `Confirmar o pagamento de ${formatarValor(valorPago)} em ${formatarData(dataPagamento)} para "${despesa.nome}"?`,
            "Confirmar",
            "btn-primary",
            () => enviarConciliacao(despesa, "confirmar", { data_pagamento: dataPagamento, valor_pago: valorPago }),
            true
        );
    }

    function confirmarDesfazer(despesa) {
        abrirModal(
            "Desfazer pagamento",
            `A despesa "${despesa.nome}" voltará para a pagar e os dados do pagamento serão apagados. Deseja continuar?`,
            "Desfazer",
            "btn-primary",
            () => enviarConciliacao(despesa, "desfazer"),
            true
        );
    }

    formFiltro.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const inicio = document.getElementById("data_inicio");
        const fim = document.getElementById("data_fim");
        limparErroCampo(fim);
        if (inicio.value && fim.value && fim.value < inicio.value) {
            mostrarErroCampo(fim, "A data final não pode ser menor que a inicial.");
            fim.focus();
            return;
        }
        carregarDespesas();
    });

    document.getElementById("limparFiltros").addEventListener("click", () => {
        formFiltro.reset();
        limparErroCampo(document.getElementById("data_fim"));
        carregarDespesas();
    });

    campoValor.addEventListener("input", () => {
        limparErroCampo(campoValor);
        verificarDiferenca();
    });
    campoData.addEventListener("change", () => limparErroCampo(campoData));

    document.getElementById("btnFecharModalConciliacao").addEventListener("click", fecharDetalhes);
    document.getElementById("btnCancelarConciliacao").addEventListener("click", fecharDetalhes);
    document.getElementById("btnConfirmarPagamento").addEventListener("click", confirmarPagamento);
    document.getElementById("btnDesfazerPagamento").addEventListener("click", () => {
        if (despesaSelecionada) confirmarDesfazer(despesaSelecionada);
    });

    modalDetalhes.addEventListener("click", (evento) => {
        if (evento.target === modalDetalhes) fecharDetalhes();
    });

    carregarDespesas();
});
