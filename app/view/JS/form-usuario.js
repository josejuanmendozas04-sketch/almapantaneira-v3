const CAMPOS_OBRIGATORIOS_USUARIO = [
    ['nome', 'Informe o nome.'],
    ['cpf_cnpj', 'Informe o CPF.'],
    ['telefone', 'Informe o telefone.'],
    ['email', 'Informe o email.'],
    ['tipo', 'Selecione o cargo.']
];

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formUsuario');
    if (!form) {
        return;
    }

    form.addEventListener('input', function(evento) {
        if (evento.target.dataset.erro === 'vazio' && evento.target.value.trim() !== '') {
            limparErroCampo(evento.target);
        }
    });

    form.addEventListener('change', function(evento) {
        if (evento.target.tagName === 'SELECT' && evento.target.value !== '') {
            limparErroCampo(evento.target);
        }
    });

    const campoNome = document.getElementById('nome');
    campoNome.addEventListener('blur', function() {
        campoNome.value = formatarNomeUsuario(campoNome.value);
    });

    document.getElementById('cpf_cnpj').addEventListener('blur', function() {
        verificarDuplicadoUsuario(this, 'cpf', 'Já existe um usuário com este CPF.');
    });

    document.getElementById('email').addEventListener('blur', function() {
        verificarDuplicadoUsuario(this, 'email', 'Já existe um usuário com este email.');
    });

    document.getElementById('btnCancelarUsuario').addEventListener('click', function() {
        form.dispatchEvent(new CustomEvent('usuario:cancelar'));
    });

    form.addEventListener('submit', function(evento) {
        evento.preventDefault();
        campoNome.value = formatarNomeUsuario(campoNome.value);

        if (!validarFormUsuario()) {
            return;
        }

        const texto = form.dataset.idUsuario ? 'Deseja salvar as alterações deste usuário?' : 'Deseja cadastrar este usuário? Uma senha provisória será enviada para o email informado.';
        abrirModal('Salvar usuário', texto, 'Salvar', 'btn-primary', enviarUsuario, true);
    });

    function validarFormUsuario() {
        CAMPOS_OBRIGATORIOS_USUARIO.forEach(function([id, mensagem]) {
            const campo = document.getElementById(id);
            if (!campo.value.trim()) {
                mostrarErroCampo(campo, mensagem, 'vazio');
            }
        });

        const cpf = document.getElementById('cpf_cnpj');
        const numerosCpf = cpf.value.replace(/\D/g, '');
        if (numerosCpf && (numerosCpf.length !== 11 || !validarCPF(numerosCpf))) {
            mostrarErroCampo(cpf, 'CPF inválido. Verifique os dados.');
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

        const primeiroInvalido = form.querySelector('.campo-invalido');
        if (primeiroInvalido) {
            primeiroInvalido.focus();
            return false;
        }
        return true;
    }

    async function verificarDuplicadoUsuario(campo, tipo, mensagem) {
        const valor = campo.value.trim();
        if (!valor || campo.classList.contains('campo-invalido')) {
            return;
        }
        if (tipo === 'cpf' && valor.replace(/\D/g, '').length !== 11) {
            return;
        }

        try {
            const parametros = new URLSearchParams({ campo: tipo, valor: valor, id_usuario: form.dataset.idUsuario || '' });
            const resposta = await fetch('../../actions/verificar-usuario.php?' + parametros.toString());
            const dados = await resposta.json();
            if (dados.existe && campo.value.trim() === valor) {
                mostrarErroCampo(campo, mensagem, 'aviso');
            }
        } catch (erro) {
            console.error('Erro ao verificar o usuário:', erro);
        }
    }

    async function enviarUsuario() {
        const botaoSalvar = form.querySelector('button[type="submit"]');
        const textoBotao = botaoSalvar.textContent;
        botaoSalvar.disabled = true;
        botaoSalvar.textContent = form.dataset.idUsuario ? 'Salvando...' : 'Salvando e enviando email...';
        const idUsuario = form.dataset.idUsuario || '';
        const dados = new FormData(form);
        if (idUsuario) {
            dados.append('id_usuario', idUsuario);
        }
        const tituloErro = idUsuario ? 'Erro ao salvar' : 'Erro no cadastro';

        try {
            const response = await fetch(idUsuario ? '../../actions/editar-usuario.php' : '../../actions/cadastro-usuario.php', {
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

            if (!idUsuario) {
                limparFormUsuario();
            }
            abrirModal(idUsuario ? 'Usuário atualizado' : 'Usuário cadastrado', resultado.message, 'OK', 'btn-primary', function() {
                form.dispatchEvent(new CustomEvent('usuario:salvo'));
            }, false);
        } catch (erro) {
            console.error('Erro ao salvar usuário:', erro);
            abrirModal(tituloErro, 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
        } finally {
            botaoSalvar.disabled = false;
            botaoSalvar.textContent = textoBotao;
        }
    }
});

function formUsuarioTemDados() {
    const campos = document.querySelectorAll('#formUsuario input, #formUsuario select');
    return Array.from(campos).some(function(campo) { return campo.value.trim() !== ''; });
}

function limparFormUsuario() {
    const form = document.getElementById('formUsuario');
    form.reset();
    form.querySelectorAll('.campo-invalido').forEach(limparErroCampo);
}

function formatarNomeUsuario(nome) {
    const minusculas = ['da', 'das', 'de', 'do', 'dos', 'e'];
    return nome.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR').split(' ').map(function(palavra, indice) {
        if (indice > 0 && minusculas.includes(palavra)) {
            return palavra;
        }
        return palavra.charAt(0).toLocaleUpperCase('pt-BR') + palavra.slice(1);
    }).join(' ');
}
