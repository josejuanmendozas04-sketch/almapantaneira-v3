const CAMPOS_OBRIGATORIOS_DESPESA = [
    ['nome', 'Informe o nome da despesa.'],
    ['id_categoria_despesa', 'Selecione a categoria.'],
    ['fornecedor', 'Informe o fornecedor.'],
    ['valor', 'Informe o valor.'],
    ['data_vencimento', 'Informe a data de vencimento.'],
    ['forma_pagamento', 'Selecione a forma de pagamento.']
];

let listaProjetos = [];
let listaFornecedores = [];

async function carregarOpcoesCadastro() {
    try {
        const resposta = await fetch('../../actions/cadastro-despesa.php');
        const result = await resposta.json();

        if (!result || !Array.isArray(result.fornecedores) || !Array.isArray(result.projetos)) {
            throw new Error('Resposta sem fornecedores ou projetos');
        }

        listaProjetos = result.projetos;
        listaFornecedores = result.fornecedores;

        ativarAutocomplete(
            document.getElementById("fornecedor"),
            document.getElementById("id_fornecedor"),
            document.getElementById("sugestoes_fornecedores"),
            listaFornecedores,
            "id_fornecedor"
        );

        ativarAutocomplete(
            document.getElementById("projeto"),
            document.getElementById("id_projeto"),
            document.getElementById("sugestoes_projetos"),
            listaProjetos,
            "id_projeto"
        );
    } catch (erro) {
        console.error('Erro ao carregar fornecedores e projetos:', erro);
        abrirModal('Erro', 'Não foi possível carregar fornecedores e projetos. Recarregue a página.', 'OK', 'btn-primary', null, false);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    carregarOpcoesCadastro();

    const formulario = document.getElementById("formCadastroDespesa");

    formulario.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!validarFormularioDespesa(formulario)) {
            return;
        }

        abrirModal('Salvar despesa', 'Deseja salvar esta despesa?', 'Salvar', 'btn-primary', function () {
            enviarCadastroDespesa(formulario);
        }, true);
    });

    formulario.addEventListener('input', function (evento) {
        if (evento.target.dataset.erro === 'vazio' && evento.target.value.trim() !== '') {
            limparErroCampo(evento.target);
        }
    });

    formulario.addEventListener('change', function (evento) {
        if (evento.target.tagName === 'SELECT' && evento.target.value !== '') {
            limparErroCampo(evento.target);
        }
        if (evento.target.name === 'tipo_despesa') {
            limparErroCampo(document.getElementById('tipo_despesa'));
        }
    });

    document.getElementById('valor').addEventListener('blur', function () {
        if (this.value !== '' && Number(this.value) <= 0 && !this.classList.contains('campo-invalido')) {
            mostrarErroCampo(this, 'O valor precisa ser maior que zero.', 'aviso');
        }
    });

    document.getElementById('btnNovoProjeto').addEventListener('click', function () {
        document.getElementById('modalNovoProjeto').classList.remove('oculta');
    });
    document.getElementById('btnFecharModalProjeto').addEventListener('click', fecharModalProjeto);

    document.getElementById('btnNovoFornecedor').addEventListener('click', function () {
        document.getElementById('modalNovoFornecedor').classList.remove('oculta');
    });
    document.getElementById('btnFecharModalFornecedor').addEventListener('click', fecharModalFornecedor);

    const formFornecedor = document.getElementById('formCadastroFornecedor');
    formFornecedor.addEventListener('fornecedor:cancelar', fecharModalFornecedor);
    formFornecedor.addEventListener('fornecedor:salvo', function (evento) {
        document.getElementById('modalNovoFornecedor').classList.add('oculta');
        selecionarFornecedorNovo(evento.detail);
    });

    const formProjeto = document.getElementById('formCadastroProjeto');
    formProjeto.addEventListener('projeto:cancelar', fecharModalProjeto);
    formProjeto.addEventListener('projeto:salvo', function (evento) {
        document.getElementById('modalNovoProjeto').classList.add('oculta');
        selecionarProjetoNovo(evento.detail.nome);
    });
});

function fecharModalFornecedor() {
    const fechar = function () {
        limparFormFornecedor();
        document.getElementById('modalNovoFornecedor').classList.add('oculta');
    };
    if (formFornecedorTemDados()) {
        abrirModal('Fechar cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', fechar, true);
        return;
    }
    fechar();
}

function selecionarFornecedorNovo(fornecedor) {
    listaFornecedores.push({ id_fornecedor: fornecedor.id_fornecedor, nome: fornecedor.nome, status_fornecedor: 1 });
    const campoFornecedor = document.getElementById('fornecedor');
    campoFornecedor.value = fornecedor.nome;
    document.getElementById('id_fornecedor').value = fornecedor.id_fornecedor;
    limparErroCampo(campoFornecedor);
}

function fecharModalProjeto() {
    const fechar = function () {
        limparFormProjeto();
        document.getElementById('modalNovoProjeto').classList.add('oculta');
    };
    if (formProjetoTemDados()) {
        abrirModal('Fechar cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', fechar, true);
        return;
    }
    fechar();
}

async function selecionarProjetoNovo(nome) {
    try {
        const resposta = await fetch('../../actions/cadastro-despesa.php');
        const result = await resposta.json();
        const novo = (result.projetos || [])
            .filter(function (projeto) { return projeto.nome === nome; })
            .sort(function (a, b) { return b.id_projeto - a.id_projeto; })[0];
        if (!novo) {
            return;
        }

        listaProjetos.push(novo);
        const campoProjeto = document.getElementById('projeto');
        campoProjeto.value = novo.nome;
        document.getElementById('id_projeto').value = novo.id_projeto;
        limparErroCampo(campoProjeto);
    } catch (erro) {
        console.error('Erro ao buscar o projeto cadastrado:', erro);
    }
}

function validarFormularioDespesa(form) {
    CAMPOS_OBRIGATORIOS_DESPESA.forEach(function ([id, mensagem]) {
        const campo = document.getElementById(id);
        if (!campo.value.trim()) {
            mostrarErroCampo(campo, mensagem, 'vazio');
        } else if (campo.dataset.erro === 'vazio') {
            limparErroCampo(campo);
        }
    });

    const grupoTipo = document.getElementById('tipo_despesa');
    if (!form.querySelector('input[name="tipo_despesa"]:checked')) {
        mostrarErroCampo(grupoTipo, 'Selecione se a despesa é fixa ou variável.', 'vazio');
    }

    const campoFornecedor = document.getElementById('fornecedor');
    if (campoFornecedor.value.trim() && !document.getElementById('id_fornecedor').value) {
        mostrarErroCampo(campoFornecedor, 'Escolha um fornecedor da lista.');
    }

    const campoProjeto = document.getElementById('projeto');
    if (campoProjeto.value.trim() && !document.getElementById('id_projeto').value) {
        mostrarErroCampo(campoProjeto, 'Escolha um projeto da lista ou deixe em branco.');
    } else if (!campoProjeto.value.trim()) {
        limparErroCampo(campoProjeto);
    }

    const campoValor = document.getElementById('valor');
    if (campoValor.value !== '' && Number(campoValor.value) <= 0) {
        mostrarErroCampo(campoValor, 'O valor precisa ser maior que zero.');
    }

    const campoComprovante = document.getElementById('doc');
    if (campoComprovante.files.length === 0) {
        mostrarErroCampo(campoComprovante, 'Adicione pelo menos um comprovante.', 'vazio');
    }

    const primeiroInvalido = form.querySelector('.campo-invalido');
    if (primeiroInvalido) {
        if (primeiroInvalido === campoComprovante) {
            document.getElementById('btnAdicionarComprovante').focus();
        } else if (primeiroInvalido === grupoTipo) {
            grupoTipo.querySelector('input').focus();
        } else {
            primeiroInvalido.focus();
        }
        return false;
    }
    return true;
}

async function enviarCadastroDespesa(form) {
    const botaoSalvar = document.getElementById('salvar');
    botaoSalvar.disabled = true;

    try {
        const response = await fetch('../../actions/cadastro-despesa.php', {
            method: 'POST',
            body: new FormData(form)
        });
        const resultado = await response.json();

        if (resultado.success) {
            abrirModal('Despesa cadastrada', resultado.message, 'OK', 'btn-primary', function () {
                window.location.href = './listagem-despesa.php';
            }, false);
            return;
        }
        abrirModal('Erro no cadastro', resultado.message, 'OK', 'btn-primary', null, false);
    } catch (erro) {
        console.error('Erro ao cadastrar despesa:', erro);
        abrirModal('Erro no cadastro', 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
    }
    botaoSalvar.disabled = false;
}

function formularioDespesaTemDados() {
    const campos = document.querySelectorAll('#formCadastroDespesa input:not([type="hidden"]), #formCadastroDespesa select, #formCadastroDespesa textarea');
    return Array.from(campos).some(function (campo) {
        if (campo.type === 'file') {
            return campo.files.length > 0;
        }
        if (campo.type === 'radio') {
            return campo.checked;
        }
        return campo.value.trim() !== '';
    });
}

function limparFormularioDespesa() {
    const form = document.getElementById('formCadastroDespesa');
    form.reset();
    form.querySelectorAll('.campo-invalido').forEach(limparErroCampo);
    document.getElementById('id_fornecedor').value = '';
    document.getElementById('id_projeto').value = '';
    comprovantes = [];
    sincronizarInputComprovantes();
    renderizarComprovantes();
}

function confirmarCancelar() {
    if (!formularioDespesaTemDados()) {
        limparFormularioDespesa();
        return;
    }
    abrirModal('Cancelar cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', limparFormularioDespesa, true);
}

function confirmarSair(evento, destino) {
    const url = destino || evento.currentTarget.href;
    evento.preventDefault();
    if (!formularioDespesaTemDados()) {
        window.location.href = url;
        return;
    }
    abrirModal('Sair do cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', function () {
        window.location.href = url;
    }, true);
}

function normalizarTexto(texto) {
    return String(texto || "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .trim();
}

function ativarAutocomplete(campoTexto, campoId, lista, itens, chaveId) {
    if (!campoTexto || !campoId || !lista) return;

    let encontrados = [];
    let posicao = -1;

    lista.style.cssText = "display:none; position:absolute; top:100%; left:0; right:0; z-index:50; background:#fff; border:1px solid #d1d5db; border-radius:8px; max-height:240px; overflow-y:auto; box-shadow:0 6px 16px rgba(0,0,0,.08);";

    function fechar() {
        lista.style.display = "none";
        lista.innerHTML = "";
        encontrados = [];
        posicao = -1;
    }

    function escolher(item) {
        campoTexto.value = item.nome;
        campoId.value = item[chaveId];
        limparErroCampo(campoTexto);
        fechar();
    }

    function destacar() {
        Array.from(lista.children).forEach((el, i) => {
            el.style.background = i === posicao ? "#eef2ff" : "#fff";
        });
        if (lista.children[posicao]) {
            lista.children[posicao].scrollIntoView({ block: "nearest" });
        }
    }

    function mostrarSugestoes() {
        lista.innerHTML = "";
        posicao = -1;

        const texto = normalizarTexto(campoTexto.value);

        encontrados = itens
            .filter(item => !texto || normalizarTexto(item.nome).includes(texto))
            .sort((a, b) => {
                const aComeca = texto && normalizarTexto(a.nome).startsWith(texto) ? 0 : 1;
                const bComeca = texto && normalizarTexto(b.nome).startsWith(texto) ? 0 : 1;
                return (aComeca - bComeca) || String(a.nome).localeCompare(String(b.nome));
            })
            .slice(0, 50);

        if (encontrados.length === 0) {
            const vazio = document.createElement("div");
            vazio.style.cssText = "padding:10px 12px; color:#6b7280;";
            vazio.textContent = itens.length === 0
                ? "Nenhum cadastro ativo encontrado"
                : "Nenhum resultado para \"" + campoTexto.value.trim() + "\"";
            lista.appendChild(vazio);
            lista.style.display = "block";
            return;
        }

        encontrados.forEach((item) => {
            const div = document.createElement("div");
            div.textContent = item.nome;
            div.style.cssText = "padding:10px 12px; cursor:pointer;";
            div.addEventListener("mousedown", function (e) {
                e.preventDefault();
                escolher(item);
            });
            lista.appendChild(div);
        });

        lista.style.display = "block";
    }

    campoTexto.addEventListener("focus", mostrarSugestoes);

    campoTexto.addEventListener("input", function () {
        campoId.value = "";
        mostrarSugestoes();
    });

    campoTexto.addEventListener("keydown", function (e) {
        if (lista.style.display === "none" || encontrados.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            posicao = (posicao + 1) % encontrados.length;
            destacar();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            posicao = posicao <= 0 ? encontrados.length - 1 : posicao - 1;
            destacar();
        } else if (e.key === "Enter") {
            e.preventDefault();
            escolher(encontrados[posicao >= 0 ? posicao : 0]);
        } else if (e.key === "Escape") {
            fechar();
        }
    });

    campoTexto.addEventListener("blur", function () {
        if (!campoId.value && campoTexto.value.trim()) {
            const exato = itens.find(item => normalizarTexto(item.nome) === normalizarTexto(campoTexto.value));
            if (exato) {
                campoTexto.value = exato.nome;
                campoId.value = exato[chaveId];
            }
        }
        fechar();
    });
}
