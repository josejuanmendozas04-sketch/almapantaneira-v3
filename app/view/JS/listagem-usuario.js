async function listagemUsuario(filtros = {}) {
    const bodyTable = document.getElementById("bodyTable");

    try {
        const params = new URLSearchParams();
        Object.entries(filtros).forEach(([chave, valor]) => {
            if (String(valor).trim() !== "") {
                params.append(chave, String(valor).trim());
            }
        });

        const resposta = await fetch(`../../actions/listagem-usuario.php?${params.toString()}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            bodyTable.innerHTML = `<tr><td colspan="6">${escaparHtml(resultado.message)}</td></tr>`;
            return;
        }

        renderizarTabela(resultado.data || []);
    } catch (error) {
        console.error("Erro ao carregar lista:", error);
        bodyTable.innerHTML = '<tr><td colspan="6">Erro ao carregar usuários.</td></tr>';
    }
}

function renderizarTabela(usuarios) {
    const bodyTable = document.getElementById("bodyTable");
    bodyTable.innerHTML = "";

    if (usuarios.length === 0) {
        bodyTable.innerHTML = '<tr><td colspan="6">Nenhum usuário encontrado.</td></tr>';
        return;
    }

    usuarios.forEach((usuario) => {
        const tr = document.createElement("tr");
        const ativo = Number(usuario.status_usuario) === 1;

        if (!ativo) {
            tr.classList.add("linha-inativa");
        }

        tr.innerHTML = `
            <td nowrap>${escaparHtml(usuario.nome)}</td>
            <td nowrap>${escaparHtml(usuario.email)}</td>
            <td nowrap>${escaparHtml(formatarCpf(usuario.cpf))}</td>
            <td nowrap>${escaparHtml(formatarTelefone(usuario.telefone))}</td>
            <td nowrap>${escaparHtml(usuario.tipo)}</td>
            <td>
                <div class="table-actions-cell">
                    <a href="edicao-usuario.php?id=${encodeURIComponent(usuario.id_usuario)}">
                        <i class="bi bi-pencil-square" title="Editar"></i>
                    </a>
                    <label class="switch-component">
                        <input type="checkbox" class="status-toggle" ${ativo ? "checked" : ""}>
                        <span class="switch-slider"></span>
                    </label>
                </div>
            </td>
        `;

        const checkbox = tr.querySelector(".status-toggle");

        checkbox.addEventListener("change", function () {
            const novoStatus = this.checked;
            const titulo = novoStatus ? "Ativar usuário" : "Desativar usuário";
            const textoBotao = novoStatus ? "Ativar" : "Desativar";
            const texto = novoStatus
                ? `Deseja ativar o usuário ${usuario.nome}? Ele volta a poder entrar no sistema.`
                : `Deseja desativar o usuário ${usuario.nome}? Ele não vai mais conseguir entrar no sistema.`;

            abrirModal(titulo, texto, textoBotao, "btn-primary", function () {
                atualizarStatusUsuario(usuario.id_usuario, novoStatus, checkbox);
            }, true, function () {
                checkbox.checked = !novoStatus;
            });
        });

        bodyTable.appendChild(tr);
    });
}

async function atualizarStatusUsuario(idUsuario, novoStatus, checkbox) {
    try {
        const resposta = await fetch("../../actions/atualizar-status-usuario.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: `id_usuario=${encodeURIComponent(idUsuario)}&status=${novoStatus ? 1 : 0}`
        });
        const resultado = await resposta.json();

        if (resultado.success) {
            listagemUsuario(filtrosAtuais());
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

function filtrosAtuais() {
    return Object.fromEntries(new FormData(document.getElementById("formFiltroUsuario")));
}

function formatarCpf(valor) {
    const limpo = String(valor ?? "").replace(/\D/g, "");
    if (limpo.length !== 11) return limpo;
    return limpo.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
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
    const formFiltro = document.getElementById("formFiltroUsuario");

    formFiltro.addEventListener("submit", function (event) {
        event.preventDefault();
        listagemUsuario(filtrosAtuais());
    });

    document.getElementById("limparFiltros").addEventListener("click", function () {
        formFiltro.reset();
        listagemUsuario();
    });

    listagemUsuario();
});
