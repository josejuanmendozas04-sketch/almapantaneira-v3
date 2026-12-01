document.addEventListener("DOMContentLoaded", function() {
    const formFilter = document.querySelector(".filter-card form");
    const bodyTable = document.getElementById("bodyTable");

    async function listagemDoacao() {
        const params = new URLSearchParams({
            buscar: document.getElementById("buscar").value,
            periodo: document.getElementById("periodo").value,
            tipo: document.getElementById("tipo").value,
            projeto: document.getElementById("projeto").value,
            status: document.getElementById("status").value
        });

        try {
            const resposta = await fetch(`../../actions/listagem-doacao.php?${params.toString()}`);
            if (!resposta.ok) throw new Error("Erro na resposta do servidor");

            const doacoes = await resposta.json();
            renderizarTabela(doacoes);
        } catch (error) {
            console.error('Erro ao Carregar lista', error);
            bodyTable.innerHTML = '<tr><td colspan="6" style="text-align:center; color:red;">Erro ao carregar doações.</td></tr>';
        }
    }

    function renderizarTabela(doacoes) {
        bodyTable.innerHTML = "";

        if (!doacoes || doacoes.length === 0) {
            bodyTable.innerHTML = '<tr><td colspan="6" style="text-align:center;">Nenhuma doação encontrada.</td></tr>';
            return;
        }

        doacoes.forEach((doacao) => {
            const tr = document.createElement('tr');
            const ativa = doacao.status_doacao && doacao.status_doacao != 0;

            if (!ativa) {
                tr.classList.add("linha-inativa");
            }

            tr.innerHTML = `
            <td>${escaparHtml(doacao.nome_doador)}</td>
            <td>${escaparHtml(doacao.tipo)}</td>
            <td>${formatarData(doacao.data_doacao)}</td>
            <td>${escaparHtml(doacao.projeto)}</td>
            <td>${formatarValor(doacao.valor)}</td>
            <td>
                <div class="table-actions-cell">
                    <i class="bi bi-eye btn-visualizar" title="Visualizar" role="button" tabindex="0"></i>
                    <a href="edicao-doacao.php?id=${encodeURIComponent(doacao.id_doacao)}">
                        <i class="bi bi-pencil-square" title="Editar"></i>
                    </a>
                    <label class="switch-component">
                        <input type="checkbox" class="status-toggle" ${ativa ? "checked" : ""}>
                        <span class="switch-slider"></span>
                    </label>
                </div>
            </td>
            `;

            const iconeVisualizar = tr.querySelector(".btn-visualizar");
            iconeVisualizar.addEventListener("click", function () {
                visualizarDoacao(doacao.id_doacao);
            });
            iconeVisualizar.addEventListener("keydown", function (evento) {
                if (evento.key === "Enter" || evento.key === " ") {
                    evento.preventDefault();
                    visualizarDoacao(doacao.id_doacao);
                }
            });

            const checkbox = tr.querySelector(".status-toggle");

            checkbox.addEventListener("change", function () {
                const novoStatus = this.checked;
                const acao = novoStatus ? "ativar" : "desativar";
                const titulo = novoStatus ? "Ativar doação" : "Desativar doação";
                const textoBotao = novoStatus ? "Ativar" : "Desativar";

                abrirModal(titulo, `Deseja ${acao} esta doação?`, textoBotao, "btn-primary", function () {
                    atualizarStatus(doacao.id_doacao, novoStatus, checkbox);
                }, true, function () {
                    checkbox.checked = !novoStatus;
                });
            });

            bodyTable.appendChild(tr);
        });
    }

    async function atualizarStatus(idDoacao, novoStatus, checkbox) {
        try {
            const resposta = await fetch("../../actions/atualizar-status-doacao.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: `id_doacao=${encodeURIComponent(idDoacao)}&status=${novoStatus ? 1 : 0}`
            });

            const data = await resposta.json();

            if (data.sucesso) {
                listagemDoacao();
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

    async function visualizarDoacao(idDoacao) {
        try {
            const resposta = await fetch(`../../actions/visualizar-doacao.php?id=${encodeURIComponent(idDoacao)}`);
            const resultado = await resposta.json();

            if (!resultado.success) {
                abrirModal("Erro", resultado.message || "Não foi possível carregar a doação.", "OK", "btn-primary", null, false);
                return;
            }

            const doacao = resultado.doacao;
            const textos = {
                detDoador: doacao.nome,
                detTipo: doacao.tipo,
                detData: formatarData(doacao.data_doacao),
                detValor: formatarValor(doacao.valor),
                detForma: doacao.forma_pagamento,
                detProjeto: doacao.projeto_nome || "Sem projeto",
                detDescricao: doacao.descricao
            };
            Object.entries(textos).forEach(([id, texto]) => {
                document.getElementById(id).textContent = texto || "-";
            });

            montarComprovantes(resultado.comprovantes || []);

            document.getElementById("detEditar").href = `edicao-doacao.php?id=${encodeURIComponent(doacao.id_doacao)}`;
            document.getElementById("modalVisualizarDoacao").classList.remove("oculta");
        } catch (error) {
            console.error("Erro ao carregar a doação:", error);
            abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
        }
    }

    function montarComprovantes(comprovantes) {
        const lista = document.getElementById("detComprovantes");
        lista.innerHTML = "";

        if (comprovantes.length === 0) {
            const vazio = document.createElement("strong");
            vazio.textContent = "Nenhum arquivo anexado";
            lista.appendChild(vazio);
            return;
        }

        comprovantes.forEach((comprovante) => {
            const link = document.createElement("a");
            link.href = "../../" + comprovante.arquivo;
            link.target = "_blank";
            link.rel = "noopener";
            link.innerHTML = '<i class="bi bi-paperclip"></i> ';
            link.append(comprovante.arquivo.split("/").pop());
            lista.appendChild(link);
        });
    }

    function fecharVisualizarDoacao() {
        document.getElementById("modalVisualizarDoacao").classList.add("oculta");
    }

    document.getElementById("btnFecharVisualizarDoacao").addEventListener("click", fecharVisualizarDoacao);
    document.getElementById("btnOkVisualizarDoacao").addEventListener("click", fecharVisualizarDoacao);

    function escaparHtml(texto) {
        const div = document.createElement("div");
        div.textContent = texto ?? "";
        return div.innerHTML;
    }

    function formatarData(data) {
        if (!data) return "-";

        const [ano, mes, dia] = data.split("-");
        return `${dia}/${mes}/${ano}`;
    }

    function formatarValor(valor) {
        if (!valor) return "R$ 0,00";

        const numero = parseFloat(valor);

        return numero.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    formFilter.addEventListener("submit", function (event) {
        event.preventDefault();
        listagemDoacao();
    });

    document.getElementById("limparFiltros").addEventListener("click", function () {
        formFilter.reset();
        listagemDoacao();
    });

    listagemDoacao();
});
