document.addEventListener("DOMContentLoaded", function() {
    const nomeInput = document.getElementById("nome");
    const cpfInput = document.getElementById("cpf_cnpj");
    const tipoSelect = document.getElementById("tipo");
    const statusSelect = document.getElementById("status_doador");
    const formFilter = document.querySelector(".filter-card form");
    const bodyTable = document.getElementById("bodyTable");

    async function buscarDados() {
        const nome = nomeInput ? nomeInput.value : "";
        const cpf = cpfInput ? cpfInput.value.replace(/\D/g, "") : "";
        const tipo = tipoSelect ? tipoSelect.value : "";
        const status = statusSelect ? statusSelect.value : "";

        try {
            const params = new URLSearchParams({
                nome: nome,
                cpf: cpf,
                tipo: tipo,
                status: status
            });

            const resposta = await fetch(`../../actions/listagem-doador.php?${params.toString()}`);
            if (!resposta.ok) throw new Error("Erro na resposta do servidor");

            const doadores = await resposta.json();
            renderizarTabela(doadores);
        } catch (error) {
            console.error('Erro ao Carregar lista', error);
            if (bodyTable) {
                bodyTable.innerHTML = '<tr><td colspan="6" style="text-align:center; color:red;">Erro ao carregar doadores.</td></tr>';
            }
        }
    }

    function renderizarTabela(doadores) {
        if (!bodyTable) return;
        bodyTable.innerHTML = "";

        if (!doadores || doadores.length === 0) {
            bodyTable.innerHTML = `<tr><td colspan="6" style="text-align: center;">Nenhum doador encontrado.</td></tr>`;
            return;
        }

        doadores.forEach((doador) => {
            const tr = document.createElement('tr');
            if (doador.status_doador == 0) {
                tr.classList.add('linha-inativa');
            }
            tr.innerHTML = `
                <td>${(doador.nome != "" ? doador.nome : doador.razao_social)}</td>
                <td>${(doador.tipo ?? "")}</td>
                <td>${formatarCpfCnpj(doador.cpf_cnpj ?? "")}</td>
                <td>${formatarTelefone(doador.telefone ?? "")}</td>
                <td>${(doador.email ?? "")}</td>
                <td>
                    <div class="table-actions-cell">
                        <i class="bi bi-eye btn-visualizar" title="Visualizar" role="button" tabindex="0"></i>
                        <a href="edicao-doador.php?id_doador=${doador.id_doador}">
                            <i class="bi bi-pencil-square" title="Editar"></i>
                        </a>
                        <label class="switch-component">
                            <input type="checkbox" class="status-toggle" ${doador.status_doador && doador.status_doador != 0 ? "checked" : ""}>
                            <span class="switch-slider"></span>
                        </label>
                    </div>
                </td>
            `;

    const iconeVisualizar = tr.querySelector(".btn-visualizar");
    iconeVisualizar.addEventListener("click", function () {
        visualizarDoador(doador.id_doador);
    });
    iconeVisualizar.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            visualizarDoador(doador.id_doador);
        }
    });

    const checkbox = tr.querySelector(".status-toggle");

        checkbox.addEventListener("change", function () {
            const novoStatus = this.checked;
            const acao = novoStatus ? "ativar" : "desativar";
            const titulo = novoStatus ? "Ativar doador" : "Desativar doador";
            const textoBotao = novoStatus ? "Ativar" : "Desativar";
            const classeBotao = novoStatus ? "btn-primary" : "btn-danger";

            abrirModal(titulo, `Deseja ${acao} este doador?`, textoBotao, classeBotao, function () {
                fetch("../../actions/atualizar-status-doador.php", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    body: `id_doador=${doador.id_doador}&status=${novoStatus ? 1 : 0}`
                })
                .then(response => response.json())
                .then(data => {
                    if (data.sucesso) {
                        buscarDados();
                    } else {
                        checkbox.checked = !novoStatus;
                        abrirModal("Erro", "Erro ao atualizar no banco de dados: " + data.mensagem, "OK", "btn-primary", null, false);
                    }
                })
                .catch(error => {
                    console.error("Erro detalhado:", error);
                    checkbox.checked = !novoStatus;
                    abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
                });
            }, true, function () {
                checkbox.checked = !novoStatus;
            });
        });

            bodyTable.appendChild(tr);
        });
    }

    document.getElementById("btnModalConfirmar").addEventListener("click", function () {
        const acao = acaoConfirmarModal;
        fecharModal();
        if (acao) {
            acao();
        }
    });
    document.getElementById("btnModalCancelar").addEventListener("click", cancelarModal);
    document.getElementById("btnFecharModalConfirmacao").addEventListener("click", cancelarModal);

    document.getElementById("btnFecharVisualizarDoador").addEventListener("click", fecharVisualizarDoador);
    document.getElementById("btnOkVisualizarDoador").addEventListener("click", fecharVisualizarDoador);

    const btnLimpar = document.getElementById("limparFiltros");
    if (btnLimpar && formFilter) {
        btnLimpar.addEventListener("click", function () {
            formFilter.reset();
            buscarDados();
        });
    }

    // Carrega a tabela inicialmente ao abrir a página
    buscarDados();

    // Intercepta o botão de filtrar para atualizar a tabela sem refresh
    if (formFilter) {
        formFilter.addEventListener("submit", function(e) {
            e.preventDefault();
            buscarDados();
        });
    }
});

async function visualizarDoador(idDoador) {
    try {
        const resposta = await fetch(`../../actions/visualizar-doador.php?id=${encodeURIComponent(idDoador)}`);
        const resultado = await resposta.json();

        if (!resultado.success) {
            abrirModal("Erro", resultado.message || "Não foi possível carregar o doador.", "OK", "btn-primary", null, false);
            return;
        }

        const doador = resultado.doador;
        const juridica = doador.tipo === "Pessoa Jurídica";
        const textos = {
            detNomeRotulo: juridica ? "Nome Fantasia" : "Nome",
            detNome: doador.nome,
            detRazao: doador.razao_social,
            detTipo: doador.tipo,
            detDocumentoRotulo: juridica ? "CNPJ" : "CPF",
            detDocumento: formatarCpfCnpj(doador.cpf_cnpj),
            detContato: doador.contato_empresa,
            detStatus: Number(doador.status_doador) === 1 ? "Ativo" : "Inativo",
            detTelefone: formatarTelefone(doador.telefone),
            detEmail: doador.email,
            detEndereco: montarEnderecoDoador(doador)
        };
        Object.entries(textos).forEach(([id, texto]) => {
            document.getElementById(id).textContent = texto || "-";
        });
        document.getElementById("detStatus").className = "badge-status " + (Number(doador.status_doador) === 1 ? "ativo" : "inativo");
        document.getElementById("detRazaoBloco").classList.toggle("oculto", !juridica);
        document.getElementById("detContatoBloco").classList.toggle("oculto", !juridica);

        document.getElementById("detEditar").href = `edicao-doador.php?id_doador=${encodeURIComponent(doador.id_doador)}`;
        document.getElementById("modalVisualizarDoador").classList.remove("oculta");
    } catch (error) {
        console.error("Erro ao carregar o doador:", error);
        abrirModal("Erro", "Não foi possível conectar ao servidor. Tente novamente.", "OK", "btn-primary", null, false);
    }
}

function montarEnderecoDoador(doador) {
    if (!doador.logradouro) return "";
    const cep = String(doador.cep ?? "").replace(/^(\d{5})(\d{3})$/, "$1-$2");
    const rua = [doador.logradouro, doador.numero].filter(Boolean).join(", ");
    const partes = [rua, doador.complemento, doador.bairro, [doador.cidade, doador.estado].filter(Boolean).join(" - "), cep ? "CEP " + cep : ""];
    return partes.filter(Boolean).join(", ");
}

function fecharVisualizarDoador() {
    document.getElementById("modalVisualizarDoador").classList.add("oculta");
}

let acaoConfirmarModal = null;
let acaoCancelarModal = null;

function abrirModal(titulo, texto, textoBotao, classeBotao, aoConfirmar, comCancelar, aoCancelar) {
    const btnConfirmar = document.getElementById("btnModalConfirmar");
    document.getElementById("modalConfirmacaoTitulo").innerText = titulo;
    document.getElementById("modalConfirmacaoTexto").innerText = texto;
    btnConfirmar.innerText = textoBotao;
    btnConfirmar.className = classeBotao;
    document.getElementById("btnModalCancelar").style.display = comCancelar ? "" : "none";
    document.getElementById("btnFecharModalConfirmacao").style.display = comCancelar ? "" : "none";
    acaoConfirmarModal = aoConfirmar;
    acaoCancelarModal = aoCancelar || null;
    document.getElementById("modalConfirmacao").classList.remove("oculta");
    btnConfirmar.focus();
}

function fecharModal() {
    document.getElementById("modalConfirmacao").classList.add("oculta");
    acaoConfirmarModal = null;
    acaoCancelarModal = null;
}

function cancelarModal() {
    const acao = acaoCancelarModal;
    fecharModal();
    if (acao) {
        acao();
    }
}

function formatarCpfCnpj(valor) {
    if (!valor) return "";
    
    const limpo = String(valor).replace(/\D/g, "");
    
    if (limpo.length <= 11) {
        return limpo
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')                         
            .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
        return limpo
            .replace(/^(\d{2})(\d)/, '$1.$2')
            .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
            .replace(/\.(\d{3})(\d)/, '.$1/$2')            
            .replace(/(\d{4})(\d)/, '$1-$2')
            .substring(0, 18); 
    }
}
    
function formatarTelefone(valor) {
    if (!valor) return "";
    const limpo = String(valor).replace(/\D/g, "");
    
    if (limpo.length === 11) {
        return limpo.replace(/^(\d{2})(\d{5})(\d+)/, '($1) $2-$3');
    } else if (limpo.length === 10) {
        return limpo.replace(/^(\d{2})(\d{4})(\d+)/, '($1) $2-$3');
    }
    
    return valor;
}