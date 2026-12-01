document.addEventListener('DOMContentLoaded', () => {

    const btnAdicionarCategoria = document.getElementById('btnAdicionarCategoria');
    const modalCategoria = document.getElementById('modalCategoriaDespesa');
    const formCategoria = document.getElementById('formCadastroCategoria');
    const campoDescricao = document.getElementById('descricaoCategoria');
    const campoId = document.getElementById('idCategoriaDespesa');
    const tituloModalCategoria = document.getElementById('tituloModalCategoria');
    const btnSalvarCategoria = document.getElementById('btnSalvarCategoria');
    const tabelaCategorias = document.getElementById('tabelaCategoriasDespesa');
    const listaCategorias = document.getElementById('listaCategoriasDespesa');

    let categoriasCadastradas = [];
    let categoriaEmEdicao = null;

    function formatarDescricao(descricao) {
        return descricao.trim().replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)(\S)/g, (trecho, espaco, letra) => espaco + letra.toUpperCase());
    }

    function modoCadastro() {
        categoriaEmEdicao = null;
        formCategoria.reset();
        campoId.value = '';
        tituloModalCategoria.textContent = 'Categoria da Despesa';
        btnSalvarCategoria.textContent = 'Salvar';
        limparErroCampo(campoDescricao);
        renderizarCategorias();
    }

    function modoEdicao(categoria) {
        categoriaEmEdicao = categoria;
        campoId.value = categoria.id_categoria_despesa;
        campoDescricao.value = categoria.descricao;
        tituloModalCategoria.textContent = 'Editar Categoria da Despesa';
        btnSalvarCategoria.textContent = 'Salvar alteração';
        limparErroCampo(campoDescricao);
        renderizarCategorias();
        campoDescricao.focus();
    }

    async function carregarCategorias() {
        try {
            const resposta = await fetch('../../actions/listar-categoria-despesa.php');
            const resultado = await resposta.json();
            categoriasCadastradas = resultado.success ? resultado.data : [];
        } catch (erro) {
            console.error('Erro ao listar categorias:', erro);
            categoriasCadastradas = [];
        }
        renderizarCategorias();
    }

    function renderizarCategorias() {
        listaCategorias.innerHTML = '';
        tabelaCategorias.hidden = categoriasCadastradas.length === 0;

        categoriasCadastradas.forEach(categoria => {
            const linha = document.createElement('tr');
            if (categoriaEmEdicao && categoriaEmEdicao.id_categoria_despesa == categoria.id_categoria_despesa) {
                linha.classList.add('categoria-em-edicao');
            }

            const nome = document.createElement('td');
            nome.textContent = categoria.descricao;

            const acoes = document.createElement('td');
            const celula = document.createElement('div');
            celula.className = 'table-actions-cell';

            const btnEditar = document.createElement('button');
            btnEditar.type = 'button';
            btnEditar.title = 'Editar';
            btnEditar.setAttribute('aria-label', 'Editar ' + categoria.descricao);
            btnEditar.innerHTML = '<i class="bi bi-pencil-square"></i>';
            btnEditar.addEventListener('click', () => modoEdicao(categoria));

            const btnApagar = document.createElement('button');
            btnApagar.type = 'button';
            btnApagar.title = 'Apagar';
            btnApagar.setAttribute('aria-label', 'Apagar ' + categoria.descricao);
            btnApagar.innerHTML = '<i class="bi bi-trash"></i>';
            btnApagar.addEventListener('click', () => confirmarApagar(categoria));

            celula.append(btnEditar, btnApagar);
            acoes.appendChild(celula);
            linha.append(nome, acoes);
            listaCategorias.appendChild(linha);
        });
    }

    function abrirModalCategoria() {
        modoCadastro();
        modalCategoria.classList.remove('oculta');
        campoDescricao.focus();
        carregarCategorias();
    }

    function fecharModalCategoria() {
        modalCategoria.classList.add('oculta');
    }

    function categoriaJaExiste(descricao) {
        const nome = descricao.toLowerCase();
        return categoriasCadastradas.some(categoria => categoria.descricao.toLowerCase() === nome && (!categoriaEmEdicao || categoria.id_categoria_despesa != categoriaEmEdicao.id_categoria_despesa));
    }

    function houveAlteracao() {
        const valor = campoDescricao.value.trim();
        return categoriaEmEdicao ? valor !== categoriaEmEdicao.descricao : valor !== '';
    }

    function confirmarCancelarCategoria() {
        if (!houveAlteracao()) {
            if (categoriaEmEdicao) {
                modoCadastro();
                return;
            }
            fecharModalCategoria();
            return;
        }

        if (categoriaEmEdicao) {
            abrirModal('Cancelar edição', 'A alteração da categoria será perdida. Deseja continuar?', 'Sim', 'btn-primary', modoCadastro, true);
            return;
        }

        abrirModal('Cancelar cadastro', 'A categoria digitada será perdida. Deseja continuar?', 'Sim', 'btn-primary', fecharModalCategoria, true);
    }

    function confirmarApagar(categoria) {
        abrirModal('Apagar categoria', `Deseja apagar a categoria "${categoria.descricao}"?`, 'Apagar', 'btn-primary', () => apagarCategoria(categoria), true);
    }

    btnAdicionarCategoria.addEventListener('click', abrirModalCategoria);
    document.getElementById('btnFecharModalCategoria').addEventListener('click', confirmarCancelarCategoria);
    document.getElementById('btnCancelarCategoria').addEventListener('click', confirmarCancelarCategoria);

    campoDescricao.addEventListener('blur', function () {
        const descricao = formatarDescricao(campoDescricao.value);
        campoDescricao.value = descricao;
        if (descricao && categoriaJaExiste(descricao)) {
            mostrarErroCampo(campoDescricao, 'Esta categoria já existe.', 'aviso');
        }
    });

    campoDescricao.addEventListener('input', function () {
        limparErroCampo(campoDescricao);
    });

    formCategoria.addEventListener('submit', function (event) {
        event.preventDefault();

        const descricao = formatarDescricao(campoDescricao.value);
        campoDescricao.value = descricao;

        if (!descricao) {
            mostrarErroCampo(campoDescricao, 'Informe a descrição da categoria.', 'vazio');
            campoDescricao.focus();
            return;
        }

        if (categoriaJaExiste(descricao)) {
            mostrarErroCampo(campoDescricao, 'Esta categoria já existe.');
            campoDescricao.focus();
            return;
        }

        if (categoriaEmEdicao) {
            if (descricao === categoriaEmEdicao.descricao) {
                modoCadastro();
                return;
            }
            abrirModal('Editar categoria', `Deseja trocar "${categoriaEmEdicao.descricao}" por "${descricao}"? As despesas com esta categoria também mudam.`, 'Salvar', 'btn-primary', editarCategoria, true);
            return;
        }

        abrirModal('Salvar categoria', `Deseja cadastrar a categoria "${descricao}"?`, 'Salvar', 'btn-primary', cadastrarCategoria, true);
    });

    function opcaoDoSelect(id) {
        return Array.from(document.getElementById('id_categoria_despesa').options).find(opcao => opcao.value === String(id));
    }

    function mostrarResultado(titulo, mensagem) {
        abrirModal(titulo, mensagem, 'OK', 'btn-primary', null, false);
    }

    async function enviarCategoria(url) {
        const response = await fetch(url, {
            method: 'POST',
            body: new FormData(formCategoria)
        });
        return response.json();
    }

    async function cadastrarCategoria() {
        try {
            const resultado = await enviarCategoria('../../actions/cadastro-categoria-despesa.php');

            if (resultado.success) {
                const selectCategoria = document.getElementById('id_categoria_despesa');
                selectCategoria.add(new Option(resultado.descricao, resultado.id_categoria_despesa, false, true));
                limparErroCampo(selectCategoria);
                fecharModalCategoria();
                abrirModal('Categoria cadastrada', resultado.message, 'OK', 'btn-primary', null, false);
                return;
            }

            mostrarErroCampo(campoDescricao, resultado.message);
            campoDescricao.focus();
        } catch (erro) {
            console.error('Erro ao cadastrar categoria:', erro);
            mostrarResultado('Erro no cadastro', 'Não foi possível conectar ao servidor. Tente novamente.');
        }
    }

    async function editarCategoria() {
        try {
            const resultado = await enviarCategoria('../../actions/editar-categoria-despesa.php');

            if (resultado.success) {
                const opcao = opcaoDoSelect(resultado.id_categoria_despesa);
                if (opcao) {
                    opcao.text = resultado.descricao;
                }
                modoCadastro();
                await carregarCategorias();
                mostrarResultado('Categoria editada', resultado.message);
                return;
            }

            mostrarErroCampo(campoDescricao, resultado.message);
            campoDescricao.focus();
        } catch (erro) {
            console.error('Erro ao editar categoria:', erro);
            mostrarResultado('Erro na edição', 'Não foi possível conectar ao servidor. Tente novamente.');
        }
    }

    async function apagarCategoria(categoria) {
        try {
            const dados = new FormData();
            dados.append('id_categoria_despesa', categoria.id_categoria_despesa);
            const response = await fetch('../../actions/excluir-categoria-despesa.php', {
                method: 'POST',
                body: dados
            });
            const resultado = await response.json();

            if (resultado.success) {
                const opcao = opcaoDoSelect(resultado.id_categoria_despesa);
                if (opcao) {
                    const selectCategoria = document.getElementById('id_categoria_despesa');
                    const estavaSelecionada = opcao.selected;
                    opcao.remove();
                    if (estavaSelecionada) {
                        selectCategoria.value = '';
                    }
                }
                if (categoriaEmEdicao && categoriaEmEdicao.id_categoria_despesa == categoria.id_categoria_despesa) {
                    modoCadastro();
                }
                await carregarCategorias();
                mostrarResultado('Categoria apagada', resultado.message);
                return;
            }

            mostrarResultado('Não foi possível apagar', resultado.message);
        } catch (erro) {
            console.error('Erro ao apagar categoria:', erro);
            mostrarResultado('Erro ao apagar', 'Não foi possível conectar ao servidor. Tente novamente.');
        }
    }

});
