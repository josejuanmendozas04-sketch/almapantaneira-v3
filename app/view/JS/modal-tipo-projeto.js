document.addEventListener('DOMContentLoaded', () => {

    const btnAdicionarTipoProjeto = document.getElementById('btnAdicionarTipoProjeto');
    if (!btnAdicionarTipoProjeto) {
        return;
    }

    const modalTipoProjeto = document.getElementById('modalTipoProjeto');
    const formTipoProjeto = document.getElementById('formCadastroTipoProjeto');
    const campoDescricao = document.getElementById('descricaoTipoProjeto');
    const selectTipoProjeto = document.getElementById('tipo_projeto');

    function abrirModalTipoProjeto() {
        formTipoProjeto.reset();
        limparErroCampo(campoDescricao);
        modalTipoProjeto.classList.remove('oculta');
        campoDescricao.focus();
    }

    function fecharModalTipoProjeto() {
        modalTipoProjeto.classList.add('oculta');
    }

    function tipoProjetoJaExiste(descricao) {
        const nome = descricao.toLowerCase();
        return Array.from(selectTipoProjeto.options).some(opcao => opcao.value !== '' && opcao.text.trim().toLowerCase() === nome);
    }

    function confirmarCancelarTipoProjeto() {
        if (campoDescricao.value.trim() === '') {
            fecharModalTipoProjeto();
            return;
        }
        abrirModal('Cancelar cadastro', 'O tipo digitado será perdido. Deseja continuar?', 'Sim', 'btn-primary', fecharModalTipoProjeto, true);
    }

    btnAdicionarTipoProjeto.addEventListener('click', abrirModalTipoProjeto);
    document.getElementById('btnFecharModalTipoProjeto').addEventListener('click', confirmarCancelarTipoProjeto);
    document.getElementById('btnCancelarTipoProjeto').addEventListener('click', confirmarCancelarTipoProjeto);

    campoDescricao.addEventListener('blur', function () {
        campoDescricao.value = formatarNomeProprio(campoDescricao.value);
        const descricao = campoDescricao.value;
        if (descricao && tipoProjetoJaExiste(descricao)) {
            mostrarErroCampo(campoDescricao, 'Este tipo de projeto já existe.', 'aviso');
        }
    });

    campoDescricao.addEventListener('input', function () {
        limparErroCampo(campoDescricao);
    });

    formTipoProjeto.addEventListener('submit', function (event) {
        event.preventDefault();

        campoDescricao.value = formatarNomeProprio(campoDescricao.value);
        const descricao = campoDescricao.value;
        if (!descricao) {
            mostrarErroCampo(campoDescricao, 'Informe a descrição do tipo.', 'vazio');
            campoDescricao.focus();
            return;
        }

        if (tipoProjetoJaExiste(descricao)) {
            mostrarErroCampo(campoDescricao, 'Este tipo de projeto já existe.');
            campoDescricao.focus();
            return;
        }

        abrirModal('Salvar tipo de projeto', `Deseja cadastrar o tipo "${descricao}"?`, 'Salvar', 'btn-primary', cadastrarTipoProjeto, true);
    });

    async function cadastrarTipoProjeto() {
        try {
            const response = await fetch('../../actions/cadastro-tipo-projeto.php', {
                method: 'POST',
                body: new FormData(formTipoProjeto)
            });

            const resultado = await response.json();

            if (resultado.success) {
                selectTipoProjeto.add(new Option(resultado.descricao, resultado.descricao, false, true));
                limparErroCampo(selectTipoProjeto);
                fecharModalTipoProjeto();
                abrirModal('Tipo cadastrado', resultado.message, 'OK', 'btn-primary', null, false);
                return;
            }

            mostrarErroCampo(campoDescricao, resultado.message);
            campoDescricao.focus();
        } catch (erro) {
            console.error('Erro ao cadastrar tipo de projeto:', erro);
            abrirModal('Erro no cadastro', 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
        }
    }

});
