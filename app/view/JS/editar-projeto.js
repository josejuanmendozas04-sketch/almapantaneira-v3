const CAMPOS_EDICAO_PROJETO = ['nome_projeto', 'responsavel', 'local_projeto', 'tipo_projeto', 'valor_projeto', 'data_inicio', 'data_termino', 'andamento', 'descricao_projeto'];
let valoresCarregadosProjeto = {};

function voltarParaListaProjeto(titulo, mensagem) {
    abrirModal(titulo, mensagem, 'OK', 'btn-primary', function () {
        window.location.href = './listagem-projeto.php';
    }, false);
}

function lerValoresProjeto() {
    const valores = {};
    CAMPOS_EDICAO_PROJETO.forEach(function (id) {
        valores[id] = document.getElementById(id).value;
    });
    return valores;
}

function projetoAlterado() {
    const atuais = lerValoresProjeto();
    return CAMPOS_EDICAO_PROJETO.some(function (id) {
        return atuais[id] !== valoresCarregadosProjeto[id];
    });
}

async function carregarDadosProjeto(idProjeto) {
    if (!idProjeto) {
        voltarParaListaProjeto('Projeto não encontrado', 'Nenhum projeto foi informado.');
        return;
    }

    try {
        const resposta = await fetch('../../actions/editar-projeto.php?id=' + encodeURIComponent(idProjeto));
        const resultado = await resposta.json();

        if (!resultado.success) {
            voltarParaListaProjeto('Projeto não encontrado', resultado.message);
            return;
        }

        const dados = resultado.data;
        const tipo = document.getElementById('tipo_projeto');
        if (dados.tipo_projeto && !Array.from(tipo.options).some(function (opcao) { return opcao.value === dados.tipo_projeto; })) {
            tipo.add(new Option(dados.tipo_projeto, dados.tipo_projeto));
        }

        const valores = {
            nome_projeto: dados.nome,
            responsavel: dados.responsavel,
            local_projeto: dados.local_projeto,
            tipo_projeto: dados.tipo_projeto,
            valor_projeto: dados.valor_projeto,
            data_inicio: dados.data_inicio,
            data_termino: dados.data_termino,
            andamento: dados.andamento,
            descricao_projeto: dados.descricao
        };
        Object.entries(valores).forEach(function ([id, valor]) {
            document.getElementById(id).value = valor ?? '';
        });

        document.getElementById('formCadastroProjeto').dataset.idProjeto = dados.id_projeto;
        valoresCarregadosProjeto = lerValoresProjeto();
    } catch (erro) {
        console.error('Erro ao carregar projeto:', erro);
        voltarParaListaProjeto('Erro', 'Não foi possível carregar o projeto. Tente novamente.');
    }
}

function confirmarSairEdicaoProjeto(evento) {
    if (evento) {
        evento.preventDefault();
    }
    if (!projetoAlterado()) {
        window.location.href = './listagem-projeto.php';
        return;
    }
    abrirModal('Sair da edição', 'As alterações feitas serão perdidas. Deseja continuar?', 'Sim', 'btn-primary', function () {
        window.location.href = './listagem-projeto.php';
    }, true);
}

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('formCadastroProjeto');
    const parametros = new URLSearchParams(window.location.search);

    carregarDadosProjeto(parametros.get('id_projeto'));

    form.addEventListener('projeto:salvo', function () {
        window.location.href = './listagem-projeto.php';
    });

    form.addEventListener('projeto:cancelar', function () {
        confirmarSairEdicaoProjeto();
    });
});
