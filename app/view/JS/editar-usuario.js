const CAMPOS_EDICAO_USUARIO = ['nome', 'cpf_cnpj', 'telefone', 'email', 'tipo'];
let valoresCarregadosUsuario = {};

function voltarParaListaUsuario(titulo, mensagem) {
    abrirModal(titulo, mensagem, 'OK', 'btn-primary', function () {
        window.location.href = './listagem-usuario.php';
    }, false);
}

function formatarCpfEdicao(valor) {
    const limpo = String(valor ?? '').replace(/\D/g, '');
    if (limpo.length !== 11) return limpo;
    return limpo.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}

function formatarTelefoneEdicao(valor) {
    const limpo = String(valor ?? '').replace(/\D/g, '');
    if (limpo.length === 11) return limpo.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    if (limpo.length === 10) return limpo.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
    return limpo;
}

function lerValoresUsuario() {
    const valores = {};
    CAMPOS_EDICAO_USUARIO.forEach(function (id) {
        valores[id] = document.getElementById(id).value;
    });
    return valores;
}

function usuarioAlterado() {
    const atuais = lerValoresUsuario();
    return CAMPOS_EDICAO_USUARIO.some(function (id) {
        return atuais[id] !== valoresCarregadosUsuario[id];
    });
}

async function carregarDadosUsuario(idUsuario) {
    if (!idUsuario) {
        voltarParaListaUsuario('Usuário não encontrado', 'Nenhum usuário foi informado.');
        return;
    }

    try {
        const resposta = await fetch('../../actions/editar-usuario.php?id=' + encodeURIComponent(idUsuario));
        const resultado = await resposta.json();

        if (!resultado.success) {
            voltarParaListaUsuario('Usuário não encontrado', resultado.message);
            return;
        }

        const dados = resultado.data;
        const tipo = document.getElementById('tipo');
        if (dados.tipo && !Array.from(tipo.options).some(function (opcao) { return opcao.value === dados.tipo; })) {
            tipo.add(new Option(dados.tipo + ' (cargo antigo)', dados.tipo));
        }

        const valores = {
            nome: dados.nome,
            cpf_cnpj: formatarCpfEdicao(dados.cpf),
            telefone: formatarTelefoneEdicao(dados.telefone),
            email: dados.email,
            tipo: dados.tipo
        };
        Object.entries(valores).forEach(function ([id, valor]) {
            document.getElementById(id).value = valor ?? '';
        });

        document.getElementById('formUsuario').dataset.idUsuario = dados.id_usuario;
        valoresCarregadosUsuario = lerValoresUsuario();
    } catch (erro) {
        console.error('Erro ao carregar usuário:', erro);
        voltarParaListaUsuario('Erro', 'Não foi possível carregar o usuário. Tente novamente.');
    }
}

function confirmarSairEdicaoUsuario(evento) {
    if (evento) {
        evento.preventDefault();
    }
    if (!usuarioAlterado()) {
        window.location.href = './listagem-usuario.php';
        return;
    }
    abrirModal('Sair da edição', 'As alterações feitas serão perdidas. Deseja continuar?', 'Sim', 'btn-primary', function () {
        window.location.href = './listagem-usuario.php';
    }, true);
}

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('formUsuario');
    const parametros = new URLSearchParams(window.location.search);

    carregarDadosUsuario(parametros.get('id'));

    form.addEventListener('usuario:salvo', function () {
        window.location.href = './listagem-usuario.php';
    });

    form.addEventListener('usuario:cancelar', function () {
        confirmarSairEdicaoUsuario();
    });
});
