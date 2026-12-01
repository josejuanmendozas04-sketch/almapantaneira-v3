const CAMPOS_EDICAO_FORNECEDOR = ['nome_fornecedor', 'razao_social', 'cpf_cnpj', 'telefone', 'email', 'contato_fornecedor', 'cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'estado'];
let valoresCarregadosFornecedor = {};

function voltarParaListaFornecedor(titulo, mensagem) {
    abrirModal(titulo, mensagem, 'OK', 'btn-primary', function () {
        window.location.href = './listagem-fornecedor.php';
    }, false);
}

function formatarCnpjEdicao(valor) {
    const limpo = String(valor ?? '').replace(/\D/g, '');
    if (limpo.length !== 14) return limpo;
    return limpo.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

function formatarTelefoneEdicao(valor) {
    const limpo = String(valor ?? '').replace(/\D/g, '');
    if (limpo.length === 11) return limpo.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    if (limpo.length === 10) return limpo.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
    return limpo;
}

function formatarCepEdicao(valor) {
    const limpo = String(valor ?? '').replace(/\D/g, '');
    return limpo.length === 8 ? limpo.replace(/^(\d{5})(\d{3})$/, '$1-$2') : limpo;
}

function lerValoresFornecedor() {
    const valores = {};
    CAMPOS_EDICAO_FORNECEDOR.forEach(function (id) {
        valores[id] = document.getElementById(id).value;
    });
    return valores;
}

function fornecedorAlterado() {
    const atuais = lerValoresFornecedor();
    return CAMPOS_EDICAO_FORNECEDOR.some(function (id) {
        return atuais[id] !== valoresCarregadosFornecedor[id];
    });
}

async function carregarDadosFornecedor(idFornecedor) {
    if (!idFornecedor) {
        voltarParaListaFornecedor('Fornecedor não encontrado', 'Nenhum fornecedor foi informado.');
        return;
    }

    try {
        const resposta = await fetch('../../actions/editar-fornecedor.php?id_fornecedor=' + encodeURIComponent(idFornecedor));
        const resultado = await resposta.json();

        if (!resultado.success) {
            voltarParaListaFornecedor('Fornecedor não encontrado', resultado.message);
            return;
        }

        const dados = resultado.data;
        const valores = {
            nome_fornecedor: dados.nome,
            razao_social: dados.razao_social,
            cpf_cnpj: formatarCnpjEdicao(dados.cpf_cnpj),
            telefone: formatarTelefoneEdicao(dados.telefone),
            email: dados.email,
            contato_fornecedor: dados.contato,
            cep: formatarCepEdicao(dados.cep),
            logradouro: dados.logradouro,
            numero: dados.numero,
            complemento: dados.complemento,
            bairro: dados.bairro,
            cidade: dados.cidade,
            estado: dados.estado
        };
        Object.entries(valores).forEach(function ([id, valor]) {
            document.getElementById(id).value = valor ?? '';
        });

        const semNumero = dados.numero === 'S/N';
        document.getElementById('sem_numero').checked = semNumero;
        document.getElementById('numero').readOnly = semNumero;

        document.getElementById('formCadastroFornecedor').dataset.idFornecedor = dados.id_fornecedor;
        valoresCarregadosFornecedor = lerValoresFornecedor();
    } catch (erro) {
        console.error('Erro ao carregar fornecedor:', erro);
        voltarParaListaFornecedor('Erro', 'Não foi possível carregar o fornecedor. Tente novamente.');
    }
}

function confirmarSairEdicao(evento) {
    if (evento) {
        evento.preventDefault();
    }
    if (!fornecedorAlterado()) {
        window.location.href = './listagem-fornecedor.php';
        return;
    }
    abrirModal('Sair da edição', 'As alterações feitas serão perdidas. Deseja continuar?', 'Sim', 'btn-primary', function () {
        window.location.href = './listagem-fornecedor.php';
    }, true);
}

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('formCadastroFornecedor');
    const parametros = new URLSearchParams(window.location.search);

    carregarDadosFornecedor(parametros.get('id_fornecedor'));

    form.addEventListener('fornecedor:salvo', function () {
        window.location.href = './listagem-fornecedor.php';
    });

    form.addEventListener('fornecedor:cancelar', function () {
        confirmarSairEdicao();
    });
});
