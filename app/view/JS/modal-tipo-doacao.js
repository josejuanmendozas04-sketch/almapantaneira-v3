document.addEventListener('DOMContentLoaded', () => {

    const btnAdicionarTipo = document.getElementById('btnAdicionarTipo');
    const modalTipo = document.getElementById('modalTipoDoacao');
    const formTipo = document.getElementById('formCadastroTipoDoacao');
    const campoDescricao = document.getElementById('descricaoCategoria');
    const campoId = document.getElementById('idTipoDoacao');
    const tituloModalTipo = document.getElementById('tituloModalTipo');
    const btnSalvarTipo = document.getElementById('btnSalvarTipo');
    const tabelaTipos = document.getElementById('tabelaTiposDoacao');
    const listaTipos = document.getElementById('listaTiposDoacao');

    let tiposCadastrados = [];
    let tipoEmEdicao = null;

    function formatarDescricao(descricao) {
        return descricao.trim().replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)(\S)/g, (trecho, espaco, letra) => espaco + letra.toUpperCase());
    }

    function modoCadastro() {
        tipoEmEdicao = null;
        formTipo.reset();
        campoId.value = '';
        tituloModalTipo.textContent = 'Tipo de Doação';
        btnSalvarTipo.textContent = 'Salvar';
        limparErroCampo(campoDescricao);
        renderizarTipos();
    }

    function modoEdicao(tipo) {
        tipoEmEdicao = tipo;
        campoId.value = tipo.id_tipo_doacao;
        campoDescricao.value = tipo.descricao;
        tituloModalTipo.textContent = 'Editar Tipo de Doação';
        btnSalvarTipo.textContent = 'Salvar alteração';
        limparErroCampo(campoDescricao);
        renderizarTipos();
        campoDescricao.focus();
    }

    async function carregarTipos() {
        try {
            const resposta = await fetch('../../actions/listar-tipo-doacao.php');
            const resultado = await resposta.json();
            tiposCadastrados = resultado.success ? resultado.data : [];
        } catch (erro) {
            console.error('Erro ao listar tipos de doação:', erro);
            tiposCadastrados = [];
        }
        renderizarTipos();
    }

    function renderizarTipos() {
        listaTipos.innerHTML = '';
        tabelaTipos.hidden = tiposCadastrados.length === 0;

        tiposCadastrados.forEach(tipo => {
            const linha = document.createElement('tr');
            if (tipoEmEdicao && tipoEmEdicao.id_tipo_doacao == tipo.id_tipo_doacao) {
                linha.classList.add('tipo-em-edicao');
            }

            const nome = document.createElement('td');
            nome.textContent = tipo.descricao;

            const acoes = document.createElement('td');
            const celula = document.createElement('div');
            celula.className = 'table-actions-cell';

            const btnEditar = document.createElement('button');
            btnEditar.type = 'button';
            btnEditar.title = 'Editar';
            btnEditar.setAttribute('aria-label', 'Editar ' + tipo.descricao);
            btnEditar.innerHTML = '<i class="bi bi-pencil-square"></i>';
            btnEditar.addEventListener('click', () => modoEdicao(tipo));

            const btnApagar = document.createElement('button');
            btnApagar.type = 'button';
            btnApagar.title = 'Apagar';
            btnApagar.setAttribute('aria-label', 'Apagar ' + tipo.descricao);
            btnApagar.innerHTML = '<i class="bi bi-trash"></i>';
            btnApagar.addEventListener('click', () => confirmarApagar(tipo));

            celula.append(btnEditar, btnApagar);
            acoes.appendChild(celula);
            linha.append(nome, acoes);
            listaTipos.appendChild(linha);
        });
    }

    function abrirModalTipo() {
        modoCadastro();
        modalTipo.classList.remove('oculta');
        campoDescricao.focus();
        carregarTipos();
    }

    function fecharModalTipo() {
        modalTipo.classList.add('oculta');
    }

    function tipoJaExiste(descricao) {
        const nome = descricao.toLowerCase();
        return tiposCadastrados.some(tipo => tipo.descricao.toLowerCase() === nome && (!tipoEmEdicao || tipo.id_tipo_doacao != tipoEmEdicao.id_tipo_doacao));
    }

    function houveAlteracao() {
        const valor = campoDescricao.value.trim();
        return tipoEmEdicao ? valor !== tipoEmEdicao.descricao : valor !== '';
    }

    function confirmarCancelarTipo() {
        if (!houveAlteracao()) {
            if (tipoEmEdicao) {
                modoCadastro();
                return;
            }
            fecharModalTipo();
            return;
        }

        if (tipoEmEdicao) {
            abrirModal('Cancelar edição', 'A alteração do tipo será perdida. Deseja continuar?', 'Sim', 'btn-primary', modoCadastro, true);
            return;
        }

        abrirModal('Cancelar cadastro', 'O tipo digitado será perdido. Deseja continuar?', 'Sim', 'btn-primary', fecharModalTipo, true);
    }

    function confirmarApagar(tipo) {
        abrirModal('Apagar tipo de doação', `Deseja apagar o tipo "${tipo.descricao}"?`, 'Apagar', 'btn-primary', () => apagarTipo(tipo), true);
    }

    btnAdicionarTipo.addEventListener('click', abrirModalTipo);
    document.getElementById('btnFecharModalTipo').addEventListener('click', confirmarCancelarTipo);
    document.getElementById('btnCancelarTipo').addEventListener('click', confirmarCancelarTipo);

    campoDescricao.addEventListener('blur', function () {
        const descricao = formatarDescricao(campoDescricao.value);
        campoDescricao.value = descricao;
        if (descricao && tipoJaExiste(descricao)) {
            mostrarErroCampo(campoDescricao, 'Este tipo de doação já existe.', 'aviso');
        }
    });

    campoDescricao.addEventListener('input', function () {
        limparErroCampo(campoDescricao);
    });

    formTipo.addEventListener('submit', function (event) {
        event.preventDefault();

        const descricao = formatarDescricao(campoDescricao.value);
        campoDescricao.value = descricao;

        if (!descricao) {
            mostrarErroCampo(campoDescricao, 'Informe a descrição do tipo.', 'vazio');
            campoDescricao.focus();
            return;
        }

        if (tipoJaExiste(descricao)) {
            mostrarErroCampo(campoDescricao, 'Este tipo de doação já existe.');
            campoDescricao.focus();
            return;
        }

        if (tipoEmEdicao) {
            if (descricao === tipoEmEdicao.descricao) {
                modoCadastro();
                return;
            }
            abrirModal('Editar tipo de doação', `Deseja trocar "${tipoEmEdicao.descricao}" por "${descricao}"? As doações com este tipo também serão atualizadas.`, 'Salvar', 'btn-primary', editarTipo, true);
            return;
        }

        abrirModal('Salvar tipo de doação', `Deseja cadastrar o tipo "${descricao}"?`, 'Salvar', 'btn-primary', cadastrarTipo, true);
    });

    function opcaoDoSelect(descricao) {
        return Array.from(document.getElementById('tipo').options).find(opcao => opcao.value === descricao);
    }

    function mostrarResultado(titulo, mensagem) {
        abrirModal(titulo, mensagem, 'OK', 'btn-primary', null, false);
    }

    async function enviarTipo(url) {
        const response = await fetch(url, {
            method: 'POST',
            body: new FormData(formTipo)
        });
        return response.json();
    }

    async function cadastrarTipo() {
        try {
            const resultado = await enviarTipo('../../actions/cadastro-tipo-doacao.php');

            if (resultado.success) {
                const selectTipo = document.getElementById('tipo');
                selectTipo.add(new Option(resultado.descricao, resultado.descricao, false, true));
                limparErroCampo(selectTipo);
                fecharModalTipo();
                abrirModal('Tipo cadastrado', resultado.message, 'OK', 'btn-primary', null, false);
                return;
            }

            mostrarErroCampo(campoDescricao, resultado.message);
            campoDescricao.focus();
        } catch (erro) {
            console.error('Erro ao cadastrar tipo de doação:', erro);
            mostrarResultado('Erro no cadastro', 'Não foi possível conectar ao servidor. Tente novamente.');
        }
    }

    async function editarTipo() {
        try {
            const resultado = await enviarTipo('../../actions/editar-tipo-doacao.php');

            if (resultado.success) {
                const opcao = opcaoDoSelect(resultado.descricao_anterior);
                if (opcao) {
                    opcao.value = resultado.descricao;
                    opcao.text = resultado.descricao;
                }
                modoCadastro();
                await carregarTipos();
                mostrarResultado('Tipo editado', resultado.message);
                return;
            }

            mostrarErroCampo(campoDescricao, resultado.message);
            campoDescricao.focus();
        } catch (erro) {
            console.error('Erro ao editar tipo de doação:', erro);
            mostrarResultado('Erro na edição', 'Não foi possível conectar ao servidor. Tente novamente.');
        }
    }

    async function apagarTipo(tipo) {
        try {
            const dados = new FormData();
            dados.append('id_tipo_doacao', tipo.id_tipo_doacao);
            const response = await fetch('../../actions/excluir-tipo-doacao.php', {
                method: 'POST',
                body: dados
            });
            const resultado = await response.json();

            if (resultado.success) {
                const opcao = opcaoDoSelect(resultado.descricao);
                if (opcao) {
                    const selectTipo = document.getElementById('tipo');
                    const estavaSelecionada = opcao.selected;
                    opcao.remove();
                    if (estavaSelecionada) {
                        selectTipo.value = '';
                    }
                }
                if (tipoEmEdicao && tipoEmEdicao.id_tipo_doacao == tipo.id_tipo_doacao) {
                    modoCadastro();
                }
                await carregarTipos();
                mostrarResultado('Tipo apagado', resultado.message);
                return;
            }

            mostrarResultado('Não foi possível apagar', resultado.message);
        } catch (erro) {
            console.error('Erro ao apagar tipo de doação:', erro);
            mostrarResultado('Erro ao apagar', 'Não foi possível conectar ao servidor. Tente novamente.');
        }
    }

});
