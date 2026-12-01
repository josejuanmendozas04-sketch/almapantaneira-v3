const CAMPOS_OBRIGATORIOS_FORNECEDOR = [
    ['nome_fornecedor', 'Informe o nome fantasia.'],
    ['razao_social', 'Informe a razão social.'],
    ['cpf_cnpj', 'Informe o CNPJ.'],
    ['telefone', 'Informe o telefone.'],
    ['email', 'Informe o email.'],
    ['contato_fornecedor', 'Informe o contato.'],
    ['cep', 'Informe o CEP.'],
    ['logradouro', 'Informe o logradouro.'],
    ['numero', 'Informe o número.'],
    ['bairro', 'Informe o bairro.'],
    ['cidade', 'Informe a cidade.'],
    ['estado', 'Informe o estado.']
];

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formCadastroFornecedor');
    if (!form) {
        return;
    }

    form.addEventListener('input', function(evento) {
        if (evento.target.dataset.erro === 'vazio' && evento.target.value.trim() !== '') {
            limparErroCampo(evento.target);
        }
    });

    const campoNumero = document.getElementById('numero');
    const campoSemNumero = document.getElementById('sem_numero');
    campoSemNumero.addEventListener('change', function() {
        if (this.checked) {
            campoNumero.value = 'S/N';
            campoNumero.readOnly = true;
            limparErroCampo(campoNumero);
        } else {
            campoNumero.value = '';
            campoNumero.readOnly = false;
            campoNumero.focus();
        }
    });

    form.addEventListener('reset', function() {
        campoNumero.readOnly = false;
    });

    document.getElementById('btnCancelarFornecedor').addEventListener('click', function() {
        form.dispatchEvent(new CustomEvent('fornecedor:cancelar'));
    });

    form.addEventListener('submit', function(evento) {
        evento.preventDefault();

        if (!validarFormFornecedor()) {
            return;
        }

        const texto = form.dataset.idFornecedor ? 'Deseja salvar as alterações deste fornecedor?' : 'Deseja salvar este fornecedor?';
        abrirModal('Salvar fornecedor', texto, 'Salvar', 'btn-primary', enviarFornecedor, true);
    });

    function validarFormFornecedor() {
        CAMPOS_OBRIGATORIOS_FORNECEDOR.forEach(function([id, mensagem]) {
            const campo = document.getElementById(id);
            if (!campo.value.trim()) {
                mostrarErroCampo(campo, mensagem, 'vazio');
            }
        });

        const cnpj = document.getElementById('cpf_cnpj');
        const numerosCnpj = cnpj.value.replace(/\D/g, '');
        if (numerosCnpj && (numerosCnpj.length !== 14 || !validarCNPJ(numerosCnpj))) {
            mostrarErroCampo(cnpj, 'CNPJ inválido. Verifique os dados.');
        }

        const telefone = document.getElementById('telefone');
        const numerosTelefone = telefone.value.replace(/\D/g, '');
        if (numerosTelefone && numerosTelefone.length < 10) {
            mostrarErroCampo(telefone, 'O telefone precisa ter DDD e número.');
        }

        const email = document.getElementById('email');
        if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
            mostrarErroCampo(email, 'Insira um Email Válido.');
        }

        const cep = document.getElementById('cep');
        if (cep.value.trim() && cep.value.replace(/\D/g, '').length !== 8) {
            mostrarErroCampo(cep, 'Formato de CEP inválido.');
        }

        const primeiroInvalido = form.querySelector('.campo-invalido');
        if (primeiroInvalido) {
            primeiroInvalido.focus();
            return false;
        }
        return true;
    }

    async function enviarFornecedor() {
        const botaoSalvar = form.querySelector('button[type="submit"]');
        botaoSalvar.disabled = true;
        const idFornecedor = form.dataset.idFornecedor || '';
        const dados = new FormData(form);
        if (idFornecedor) {
            dados.append('id_fornecedor', idFornecedor);
        }
        const tituloErro = idFornecedor ? 'Erro ao salvar' : 'Erro no cadastro';

        try {
            const response = await fetch(idFornecedor ? '../../actions/editar-fornecedor.php' : '../../actions/cadastro-fornecedor.php', {
                method: 'POST',
                body: dados
            });
            const resultado = await response.json();

            if (!resultado.success) {
                const campo = resultado.campo ? document.getElementById(resultado.campo) : null;
                if (campo) {
                    mostrarErroCampo(campo, resultado.message);
                    campo.focus();
                } else {
                    abrirModal(tituloErro, resultado.message, 'OK', 'btn-primary', null, false);
                }
                return;
            }

            if (!idFornecedor) {
                limparFormFornecedor();
            }
            abrirModal(idFornecedor ? 'Fornecedor atualizado' : 'Fornecedor cadastrado', resultado.message, 'OK', 'btn-primary', function() {
                form.dispatchEvent(new CustomEvent('fornecedor:salvo', { detail: { id_fornecedor: resultado.id_fornecedor, nome: resultado.nome } }));
            }, false);
        } catch (erro) {
            console.error('Erro ao salvar fornecedor:', erro);
            abrirModal(tituloErro, 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
        } finally {
            botaoSalvar.disabled = false;
        }
    }
});

function formFornecedorTemDados() {
    const campos = document.querySelectorAll('#formCadastroFornecedor input:not([type="checkbox"])');
    return Array.from(campos).some(function(campo) { return campo.value.trim() !== ''; });
}

function limparFormFornecedor() {
    const form = document.getElementById('formCadastroFornecedor');
    form.reset();
    form.querySelectorAll('.campo-invalido').forEach(limparErroCampo);
}
