const CAMPOS_EDICAO = ['tipo', 'projeto', 'descricao', 'forma_pagamento', 'data_doacao', 'valor'];
let valoresCarregados = {};
let comprovantesSalvos = [];

async function carregarDadosdoacao(id_doacao) {
    try {
        const resposta = await fetch('../../actions/editar-doacao.php?id=' + encodeURIComponent(id_doacao));
        const resultado = await resposta.json();

        if (!resultado.success) {
            abrirModal('Doação não encontrada', resultado.message, 'OK', 'btn-primary', function() {
                window.location.href = './listagem-doacao.php';
            }, false);
            return;
        }

        const doacao = resultado.data;
        const selectTipo = document.getElementById("tipo");
        const existeTipo = Array.from(selectTipo.options).some(opcao => opcao.value === doacao.tipo);
        if (!existeTipo) {
            selectTipo.add(new Option(doacao.tipo, doacao.tipo));
        }

        document.getElementById("id_doacao").value = doacao.id_doacao;
        document.getElementById("nome_doador").value = doacao.nome;
        selectTipo.value = doacao.tipo;
        document.getElementById("projeto").value = doacao.id_projeto ? String(doacao.id_projeto) : "";
        document.getElementById("descricao").value = doacao.descricao ?? "";
        document.getElementById("forma_pagamento").value = doacao.forma_pagamento;
        document.getElementById("data_doacao").value = doacao.data_doacao;
        document.getElementById("valor").value = doacao.valor;

        comprovantesSalvos = (resultado.comprovantes || []).map(item => ({ ...item, removido: false }));
        renderizarComprovantesSalvos();

        valoresCarregados = lerValores();
    } catch (error) {
        console.error("ERRO AO CARREGAR DOAÇÃO:", error);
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

    comprovantesSalvos.forEach(function(item) {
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
        btnRemover.addEventListener('click', function() {
            abrirModal('Remover comprovante', 'O comprovante será apagado quando você salvar. Deseja continuar?', 'Remover', 'btn-primary', function() {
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
    CAMPOS_EDICAO.forEach(id => valores[id] = document.getElementById(id).value);
    return valores;
}

function formularioAlterado() {
    const atuais = lerValores();
    return CAMPOS_EDICAO.some(id => atuais[id] !== valoresCarregados[id])
        || comprovantesSalvos.some(item => item.removido)
        || document.getElementById('doc').files.length > 0;
}

function confirmarSair(evento) {
    if (evento) {
        evento.preventDefault();
    }
    if (!formularioAlterado()) {
        window.location.href = './listagem-doacao.php';
        return;
    }
    abrirModal('Sair da edição', 'As alterações feitas serão perdidas. Deseja continuar?', 'Sim', 'btn-primary', function() {
        window.location.href = './listagem-doacao.php';
    }, true);
}

function validarFormulario(form) {
    const obrigatorios = [
        ['tipo', 'Selecione o tipo de doação.'],
        ['valor', 'Informe o valor da doação.'],
        ['forma_pagamento', 'Selecione a forma de recibo.'],
        ['data_doacao', 'Informe a data da doação.']
    ];

    obrigatorios.forEach(function([id, mensagem]) {
        const campo = document.getElementById(id);
        if (!campo.value.trim()) {
            mostrarErroCampo(campo, mensagem, 'vazio');
        } else if (campo.dataset.erro === 'vazio') {
            limparErroCampo(campo);
        }
    });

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
        (primeiroInvalido === campoComprovante ? document.getElementById('btnAdicionarComprovante') : primeiroInvalido).focus();
        return false;
    }
    return true;
}

async function enviarEdicao(form) {
    const botaoSalvar = document.getElementById('salvar');
    botaoSalvar.disabled = true;

    try {
        const response = await fetch('../../actions/editar-doacao.php', {
            method: 'POST',
            body: new FormData(form)
        });

        const result = await response.json();

        if (result.success) {
            abrirModal('Doação editada', result.message, 'OK', 'btn-primary', function() {
                window.location.href = './listagem-doacao.php';
            }, false);
            return;
        }
        abrirModal('Erro ao salvar', result.message, 'OK', 'btn-primary', null, false);
    } catch (error) {
        console.error('Erro ao editar doação:', error);
        abrirModal('Erro ao salvar', 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
    }
    botaoSalvar.disabled = false;
}

window.addEventListener("DOMContentLoaded", function() {
    const parametros = new URLSearchParams(window.location.search);
    carregarDadosdoacao(parametros.get("id"));

    const formulario = document.getElementById("form_edicao_doacao");

    formulario.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!validarFormulario(this)) {
            return;
        }

        abrirModal('Salvar alterações', 'Deseja salvar as alterações desta doação?', 'Salvar', 'btn-primary', function() {
            enviarEdicao(formulario);
        }, true);
    });

    CAMPOS_EDICAO.forEach(function(id) {
        const campo = document.getElementById(id);
        campo.addEventListener(campo.tagName === 'SELECT' ? 'change' : 'input', function() {
            if (campo.classList.contains('campo-invalido')) {
                limparErroCampo(campo);
            }
        });
    });
});
