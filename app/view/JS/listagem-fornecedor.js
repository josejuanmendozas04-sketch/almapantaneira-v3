async function listagemFornecedor(filtros = {}) {
    const bodyTable = document.getElementById("bodyTable");

    try {
        const params = new URLSearchParams();
        Object.entries(filtros).forEach(([chave, valor]) => {
            if (String(valor).trim() !== "") {
                params.append(chave, String(valor).trim());
            }
        });

        const resposta = await fetch(`../../actions/listagem-fornecedor.php?${params.toString()}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            bodyTable.innerHTML = `<tr><td colspan="7">${escaparHtml(resultado.message)}</td></tr>`;
            return;
        }

        renderizarTabela(resultado.data || []);
    } catch (error) {
        console.error("Erro ao carregar lista:", error);
        bodyTable.innerHTML = '<tr><td colspan="7">Erro ao carregar fornecedores.</td></tr>';
    }
}

function renderizarTabela(fornecedores) {
    const bodyTable = document.getElementById("bodyTable");
    bodyTable.innerHTML = "";

    if (fornecedores.length === 0) {
        bodyTable.innerHTML = '<tr><td colspan="7">Nenhum fornecedor encontrado.</td></tr>';
        return;
    }

    fornecedores.forEach((fornecedor) => {
        const tr = document.createElement("tr");
        const ativo = Number(fornecedor.status_fornecedor) === 1;

        if (!ativo) {
            tr.classList.add("linha-inativa");
        }

        tr.innerHTML = `
            <td nowrap>${escaparHtml(fornecedor.nome)}</td>
            <td nowrap>${escaparHtml(fornecedor.razao_social)}</td>
            <td nowrap>${escaparHtml(formatarCnpj(fornecedor.cpf_cnpj))}</td>
            <td nowrap>${escaparHtml(fornecedor.contato)}</td>
            <td nowrap>${escaparHtml(formatarTelefone(fornecedor.telefone))}</td>
            <td nowrap>${escaparHtml(fornecedor.email)}</td>
            <td>
                <div class="table-actions-cell">
                    <i class="bi bi-eye btn-visualizar" title="Visualizar" role="button" tabindex="0"></i>
                    <a href="edicao-fornecedor.php?id_fornecedor=${encodeURIComponent(fornecedor.id_fornecedor)}">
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
            visualizarFornecedor(fornecedor.id_fornecedor);
        });
        iconeVisualizar.addEventListener("keydown", function (evento) {
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                visualizarFornecedor(fornecedor.id_fornecedor);
            }
        });

        const checkbox = tr.querySelector(".status-toggle");

        checkbox.addEventListener("change", function () {
            const novoStatus = this.checked;
            const titulo = novoStatus ? "Ativar fornecedor" : "Desativar fornecedor";
            const textoBotao = novoStatus ? "Ativar" : "Desativar";
            const texto = novoStatus
                ? `Deseja ativar o fornecedor ${fornecedor.nome}?`
                : `Deseja desativar o fornecedor ${fornecedor.nome}? Ele deixa de aparecer no cadastro de despesas.`;

            abrirModal(titulo, texto, textoBotao, "btn-primary", function () {
                atualizarStatusFornecedor(fornecedor.id_fornecedor, novoStatus, checkbox);
            }, true, function () {
                checkbox.checked = !novoStatus;
            });
        });

        bodyTable.appendChild(tr);
    });
}

async function atualizarStatusFornecedor(idFornecedor, novoStatus, checkbox) {
    try {
        const resposta = await fetch("../../actions/atualizar-status-fornecedor.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: `id_fornecedor=${encodeURIComponent(idFornecedor)}&status=${novoStatus ? 1 : 0}`
        });
        const resultado = await resposta.json();

        if (resultado.success) {
            listagemFornecedor(filtrosAtuais());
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

async function visualizarFornecedor(idFornecedor) {
    try {
        const resposta = await fetch(`../../actions/visualizar-fornecedor.php?id=${encodeURIComponent(idFornecedor)}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            abrirModal("Erro", resultado.message || "Não foi possível carregar o fornecedor.", "OK", "btn-primary", null, false);
            return;
        }

        const fornecedor = resultado.fornecedor;
        const textos = {
            detNome: fornecedor.nome,
            detRazao: fornecedor.razao_social,
            detCnpj: formatarCnpj(fornecedor.cpf_cnpj),
            detStatus: Number(fornecedor.status_fornecedor) === 1 ? "Ativo" : "Inativo",
            detContato: fornecedor.contato,
            detTelefone: formatarTelefone(fornecedor.telefone),
            detEmail: fornecedor.email,
            detEndereco: montarEndereco(fornecedor)
        };
        Object.entries(textos).forEach(([id, texto]) => {
            document.getElementById(id).textContent = texto || "-";
        });
        document.getElementById("detStatus").className = "badge-status " + (Number(fornecedor.status_fornecedor) === 1 ? "ativo" : "inativo");

        document.getElementById("detEditar").href = `edicao-fornecedor.php?id_fornecedor=${encodeURIComponent(fornecedor.id_fornecedor)}`;
        document.getElementById("modalVisualizarFornecedor").classList.remove("oculta");
    } catch (error) {
        console.error("Erro ao carregar o fornecedor:", error);
        abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
    }
}

function montarEndereco(fornecedor) {
    if (!fornecedor.logradouro) return "";
    const cep = String(fornecedor.cep ?? "").replace(/^(\d{5})(\d{3})$/, "$1-$2");
    const rua = [fornecedor.logradouro, fornecedor.numero].filter(Boolean).join(", ");
    const partes = [rua, fornecedor.complemento, fornecedor.bairro, [fornecedor.cidade, fornecedor.estado].filter(Boolean).join(" - "), cep ? "CEP " + cep : ""];
    return partes.filter(Boolean).join(", ");
}

function fecharVisualizarFornecedor() {
    document.getElementById("modalVisualizarFornecedor").classList.add("oculta");
}

function filtrosAtuais() {
    return Object.fromEntries(new FormData(document.getElementById("formFiltroFornecedor")));
}

function formatarCnpj(valor) {
    const limpo = String(valor ?? "").replace(/\D/g, "");
    if (limpo.length !== 14) return limpo;
    return limpo.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}

function formatarTelefone(valor) {
    const limpo = String(valor ?? "").replace(/\D/g, "");

    if (limpo.length === 11) {
        return limpo.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
    }
    if (limpo.length === 10) {
        return limpo.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
    }
    return limpo;
}

function escaparHtml(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

window.addEventListener("DOMContentLoaded", function () {
    const formFiltro = document.getElementById("formFiltroFornecedor");

    formFiltro.addEventListener("submit", function (event) {
        event.preventDefault();
        listagemFornecedor(filtrosAtuais());
    });

    document.getElementById("limparFiltros").addEventListener("click", function () {
        formFiltro.reset();
        listagemFornecedor();
    });

    document.getElementById("btnFecharVisualizarFornecedor").addEventListener("click", fecharVisualizarFornecedor);
    document.getElementById("btnOkVisualizarFornecedor").addEventListener("click", fecharVisualizarFornecedor);

    listagemFornecedor();
});
