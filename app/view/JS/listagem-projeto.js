async function listagemProjeto(filtros = {}) {
    const bodyTable = document.getElementById("bodyTable");

    try {
        const params = new URLSearchParams();
        Object.entries(filtros).forEach(([chave, valor]) => {
            if (String(valor).trim() !== "") {
                params.append(chave, String(valor).trim());
            }
        });

        const resposta = await fetch(`../../actions/listagem-projeto.php?${params.toString()}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            bodyTable.innerHTML = `<tr><td colspan="8">${escaparHtml(resultado.message)}</td></tr>`;
            return;
        }

        renderizarTabela(resultado.data || []);
    } catch (error) {
        console.error("Erro ao carregar lista:", error);
        bodyTable.innerHTML = '<tr><td colspan="8">Erro ao carregar projetos.</td></tr>';
    }
}

function renderizarTabela(projetos) {
    const bodyTable = document.getElementById("bodyTable");
    bodyTable.innerHTML = "";

    if (projetos.length === 0) {
        bodyTable.innerHTML = '<tr><td colspan="8">Nenhum projeto encontrado.</td></tr>';
        return;
    }

    projetos.forEach((projeto) => {
        const tr = document.createElement("tr");
        const ativo = Number(projeto.status_projeto) === 1;

        if (!ativo) {
            tr.classList.add("linha-inativa");
        }

        tr.innerHTML = `
            <td nowrap>${escaparHtml(projeto.nome)}</td>
            <td nowrap>${escaparHtml(projeto.tipo_projeto)}</td>
            <td nowrap>${escaparHtml(formatarData(projeto.data_inicio))}</td>
            <td nowrap>${escaparHtml(projeto.responsavel)}</td>
            <td nowrap>${escaparHtml(projeto.local_projeto)}</td>
            <td nowrap>${escaparHtml(formatarValor(projeto.valor_projeto))}</td>
            <td nowrap>${escaparHtml(projeto.andamento)}</td>
            <td>
                <div class="table-actions-cell">
                    <i class="bi bi-eye btn-visualizar" title="Visualizar" role="button" tabindex="0"></i>
                    <a href="edicao-projeto.php?id_projeto=${encodeURIComponent(projeto.id_projeto)}">
                        <i class="bi bi-pencil-square" title="Editar"></i>
                    </a>
                    <label class="switch-component">
                        <input type="checkbox" class="status-toggle" ${ativo ? "checked" : ""}>
                        <span class="switch-slider"></span>
                    </label>
                </div>
            </td>
        `;

        const iconeVisualizar = tr.querySelector(".btn-visualizar");
        iconeVisualizar.addEventListener("click", function () {
            visualizarProjeto(projeto.id_projeto);
        });
        iconeVisualizar.addEventListener("keydown", function (evento) {
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                visualizarProjeto(projeto.id_projeto);
            }
        });

        const checkbox = tr.querySelector(".status-toggle");

        checkbox.addEventListener("change", function () {
            const novoStatus = this.checked;
            const titulo = novoStatus ? "Ativar projeto" : "Desativar projeto";
            const textoBotao = novoStatus ? "Ativar" : "Desativar";
            const texto = novoStatus
                ? `Deseja ativar o projeto ${projeto.nome}?`
                : `Deseja desativar o projeto ${projeto.nome}? Ele deixa de aparecer no cadastro de doações.`;

            abrirModal(titulo, texto, textoBotao, "btn-primary", function () {
                atualizarStatusProjeto(projeto.id_projeto, novoStatus, checkbox);
            }, true, function () {
                checkbox.checked = !novoStatus;
            });
        });

        bodyTable.appendChild(tr);
    });
}

async function atualizarStatusProjeto(idProjeto, novoStatus, checkbox) {
    try {
        const resposta = await fetch("../../actions/atualizar-status-projeto.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: `id_projeto=${encodeURIComponent(idProjeto)}&status=${novoStatus ? 1 : 0}`
        });
        const resultado = await resposta.json();

        if (resultado.success) {
            listagemProjeto(filtrosAtuais());
            return;
        }

        checkbox.checked = !novoStatus;
        abrirModal("Erro", resultado.message || "Não foi possível atualizar o status.", "OK", "btn-primary", null, false);
    } catch (error) {
        console.error("Erro ao atualizar status:", error);
        checkbox.checked = !novoStatus;
        abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
    }
}

async function visualizarProjeto(idProjeto) {
    try {
        const resposta = await fetch(`../../actions/visualizar-projeto.php?id=${encodeURIComponent(idProjeto)}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            abrirModal("Erro", resultado.message || "Não foi possível carregar o projeto.", "OK", "btn-primary", null, false);
            return;
        }

        const projeto = resultado.projeto;
        const textos = {
            detNome: projeto.nome,
            detTipo: projeto.tipo_projeto,
            detStatus: Number(projeto.status_projeto) === 1 ? "Ativo" : "Inativo",
            detResponsavel: projeto.responsavel,
            detLocal: projeto.local_projeto,
            detInicio: formatarData(projeto.data_inicio),
            detTermino: formatarData(projeto.data_termino),
            detValor: formatarValor(projeto.valor_projeto),
            detAndamento: projeto.andamento,
            detDescricao: projeto.descricao
        };
        Object.entries(textos).forEach(([id, texto]) => {
            document.getElementById(id).textContent = texto || "-";
        });
        document.getElementById("detStatus").className = "badge-status " + (Number(projeto.status_projeto) === 1 ? "ativo" : "inativo");

        document.getElementById("detEditar").href = `edicao-projeto.php?id_projeto=${encodeURIComponent(projeto.id_projeto)}`;
        document.getElementById("modalVisualizarProjeto").classList.remove("oculta");
    } catch (error) {
        console.error("Erro ao carregar o projeto:", error);
        abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
    }
}

function fecharVisualizarProjeto() {
    document.getElementById("modalVisualizarProjeto").classList.add("oculta");
}

function filtrosAtuais() {
    return Object.fromEntries(new FormData(document.getElementById("formFiltroProjeto")));
}

function formatarData(data) {
    if (!data) return "";
    const [ano, mes, dia] = String(data).split("-");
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
    const formFiltro = document.getElementById("formFiltroProjeto");

    formFiltro.addEventListener("submit", function (event) {
        event.preventDefault();
        listagemProjeto(filtrosAtuais());
    });

    document.getElementById("limparFiltros").addEventListener("click", function () {
        formFiltro.reset();
        listagemProjeto();
    });

    document.getElementById("btnFecharVisualizarProjeto").addEventListener("click", fecharVisualizarProjeto);
    document.getElementById("btnOkVisualizarProjeto").addEventListener("click", fecharVisualizarProjeto);

    listagemProjeto();
});
