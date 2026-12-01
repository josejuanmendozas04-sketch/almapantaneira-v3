const CAMPOS_OBRIGATORIOS_DESPESA = [
    ['nome', 'Informe o nome da despesa.'],
    ['id_categoria_despesa', 'Selecione a categoria.'],
    ['fornecedor', 'Informe o fornecedor.'],
    ['valor', 'Informe o valor.'],
    ['data_vencimento', 'Informe a data de vencimento.'],
    ['forma_pagamento', 'Selecione a forma de pagamento.']
];

const CAMPOS_EDICAO_DESPESA = ['nome', 'id_categoria_despesa', 'fornecedor', 'id_fornecedor', 'projeto', 'id_projeto', 'valor', 'data_vencimento', 'forma_pagamento', 'descricao'];
const FORMAS_ANTIGAS = { 'Pix': 'PIX', 'Cartao': 'Cartão' };

let valoresCarregados = {};
let comprovantesSalvos = [];
let listaProjetos = [];
let listaFornecedores = [];

function voltarParaLista(titulo, mensagem) {
    abrirModal(titulo, mensagem, 'OK', 'btn-primary', function () {
        window.location.href = './listagem-despesa.php';
    }, false);
}

async function carregarDadosDespesa(id_despesa) {
    if (!id_despesa) {
        voltarParaLista('Despesa não encontrada', 'Nenhuma despesa foi informada.');
        return;
    }

    try {
        const resposta = await fetch('../../actions/editar-despesa.php?id_despesa=' + encodeURIComponent(id_despesa));
        const result = await resposta.json();

        if (!result.success) {
            voltarParaLista('Despesa não encontrada', result.message);
            return;
        }

        const despesa = result.data;
        document.getElementById('id_despesa').value = despesa.id_despesa;
        document.getElementById('nome').value = despesa.nome || '';
        document.getElementById('id_categoria_despesa').value = despesa.id_categoria_despesa || '';
        document.getElementById('fornecedor').value = despesa.nome_fornecedor || '';
        document.getElementById('id_fornecedor').value = despesa.id_fornecedor || '';
        document.getElementById('projeto').value = despesa.nome_projeto || '';
        document.getElementById('id_projeto').value = despesa.id_projeto || '';
        document.getElementById('valor').value = despesa.valor ?? '';
        document.getElementById('data_vencimento').value = despesa.data_vencimento || '';
        document.getElementById('descricao').value = despesa.descricao || '';

        const forma = despesa.forma_pagamento || '';
        document.getElementById('forma_pagamento').value = FORMAS_ANTIGAS[forma] || forma;

        const radioTipo = document.querySelector('input[name="tipo_despesa"][value="' + despesa.tipo_despesa + '"]');
        if (radioTipo) {
            radioTipo.checked = true;
        }

        comprovantesSalvos = (result.comprovantes || []).map(item => ({ ...item, removido: false }));
        renderizarComprovantesSalvos();

        listaFornecedores = result.fornecedores || [];
        listaProjetos = result.projetos || [];

        ativarAutocomplete(
            document.getElementById('fornecedor'),
            document.getElementById('id_fornecedor'),
            document.getElementById('sugestoes_fornecedores'),
            listaFornecedores,
            'id_fornecedor'
        );

        ativarAutocomplete(
            document.getElementById('projeto'),
            document.getElementById('id_projeto'),
            document.getElementById('sugestoes_projetos'),
            listaProjetos,
            'id_projeto'
        );

        valoresCarregados = lerValores();
    } catch (erro) {
        console.error('Erro ao carregar despesa:', erro);
        voltarParaLista('Erro', 'Não foi possível carregar a despesa. Tente novamente.');
    }
}

function itemComprovanteSalvo(item) {
    const nome = item.arquivo.split('/').pop();
    const ehImagem = /\.(jpe?g|png)$/i.test(nome);
    return {
        arquivo: { name: nome, type: ehImagem ? 'image/' : 'application/pdf' },
        url: '../../' + item.arquivo
    };
}

function renderizarComprovantesSalvos() {
    const lista = document.getElementById('listaComprovantesSalvos');
    const removidos = document.getElementById('comprovantesRemovidos');
    lista.innerHTML = '';
    removidos.innerHTML = '';

    comprovantesSalvos.forEach(function (item) {
        if (item.removido) {
            const oculto = document.createElement('input');
            oculto.type = 'hidden';
            oculto.name = 'remover_comprovantes[]';
            oculto.value = item.id_comprovante;
            removidos.appendChild(oculto);
            return;
        }

        const visualizacao = itemComprovanteSalvo(item);
        const linha = document.createElement('tr');

        const celulaNome = document.createElement('td');
        const btnNome = document.createElement('button');
        btnNome.type = 'button';
        btnNome.className = 'nome-comprovante';
        btnNome.title = 'Visualizar';
        btnNome.textContent = visualizacao.arquivo.name;
        btnNome.addEventListener('click', () => visualizarComprovante(visualizacao));
        celulaNome.appendChild(btnNome);

        const celulaAcao = document.createElement('td');
        const acoes = document.createElement('div');
        acoes.className = 'table-actions-cell';

        const btnVisualizar = document.createElement('button');
        btnVisualizar.type = 'button';
        btnVisualizar.title = 'Visualizar';
        btnVisualizar.setAttribute('aria-label', 'Visualizar ' + visualizacao.arquivo.name);
        btnVisualizar.innerHTML = '<i class="bi bi-search"></i>';
        btnVisualizar.addEventListener('click', () => visualizarComprovante(visualizacao));

        const btnRemover = document.createElement('button');
        btnRemover.type = 'button';
        btnRemover.title = 'Remover';
        btnRemover.setAttribute('aria-label', 'Remover ' + visualizacao.arquivo.name);
        btnRemover.innerHTML = '<i class="bi bi-trash"></i>';
        btnRemover.addEventListener('click', function () {
            abrirModal('Remover comprovante', 'O comprovante será apagado quando você salvar. Deseja continuar?', 'Remover', 'btn-primary', function () {
                item.removido = true;
                renderizarComprovantesSalvos();
            }, true);
        });

        acoes.append(btnVisualizar, btnRemover);
        celulaAcao.appendChild(acoes);
        linha.append(celulaNome, celulaAcao);
        lista.appendChild(linha);
    });

    document.getElementById('tabelaComprovantesSalvos').hidden = lista.children.length === 0;
}

function totalComprovantes() {
    const mantidos = comprovantesSalvos.filter(item => !item.removido).length;
    return mantidos + document.getElementById('doc').files.length;
}

function lerValores() {
    const valores = {};
    CAMPOS_EDICAO_DESPESA.forEach(function (id) {
        valores[id] = document.getElementById(id).value;
    });
    const tipo = document.querySelector('input[name="tipo_despesa"]:checked');
    valores.tipo_despesa = tipo ? tipo.value : '';
    return valores;
}

function formularioAlterado() {
    const atuais = lerValores();
    return Object.keys(atuais).some(function (chave) {
        return atuais[chave] !== valoresCarregados[chave];
    })
        || comprovantesSalvos.some(item => item.removido)
        || document.getElementById('doc').files.length > 0;
}

function confirmarSair(evento) {
    if (evento) {
        evento.preventDefault();
    }
    if (!formularioAlterado()) {
        window.location.href = './listagem-despesa.php';
        return;
    }
    abrirModal('Sair da edição', 'As alterações feitas serão perdidas. Deseja continuar?', 'Sim', 'btn-primary', function () {
        window.location.href = './listagem-despesa.php';
    }, true);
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
    const total = totalComprovantes();
    if (total === 0) {
        mostrarErroCampo(campoComprovante, 'Adicione pelo menos um comprovante.', 'vazio');
    } else if (total > LIMITE_COMPROVANTES) {
        mostrarErroCampo(campoComprovante, `Mantenha no máximo ${LIMITE_COMPROVANTES} comprovantes.`);
    } else {
        limparErroCampo(campoComprovante);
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

async function enviarEdicaoDespesa(form) {
    const botaoSalvar = document.getElementById('salvar');
    botaoSalvar.disabled = true;

    try {
        const response = await fetch('../../actions/editar-despesa.php', {
            method: 'POST',
            body: new FormData(form)
        });
        const result = await response.json();

        if (result.success) {
            voltarParaLista('Despesa editada', result.message);
            return;
        }
        abrirModal('Erro ao salvar', result.message, 'OK', 'btn-primary', null, false);
    } catch (erro) {
        console.error('Erro ao editar despesa:', erro);
        abrirModal('Erro ao salvar', 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
    }
    botaoSalvar.disabled = false;
}

document.addEventListener('DOMContentLoaded', function () {
    const parametros = new URLSearchParams(window.location.search);
    carregarDadosDespesa(parametros.get('id_despesa'));

    const formulario = document.getElementById('formEdicaoDespesa');

    formulario.addEventListener('submit', function (event) {
        event.preventDefault();

        if (!validarFormularioDespesa(formulario)) {
            return;
        }

        abrirModal('Salvar alterações', 'Deseja salvar as alterações desta despesa?', 'Salvar', 'btn-primary', function () {
            enviarEdicaoDespesa(formulario);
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
