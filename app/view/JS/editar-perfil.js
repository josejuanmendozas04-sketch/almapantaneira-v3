let valoresCarregadosPerfil = {};
let fotoRecortada = null;
let removerFotoPerfil = false;
let temFotoPerfil = false;

function atualizarBotaoRemoverFoto() {
    document.getElementById('btnRemoverFoto').hidden = !temFotoPerfil;
}

function lerValoresPerfil() {
    return {
        nome: document.getElementById('nome').value,
        telefone: document.getElementById('telefone').value,
        foto: (fotoRecortada ? 'nova' : '') + (removerFotoPerfil ? 'removida' : ''),
        senha: document.getElementById('senha_atual').value + document.getElementById('nova_senha').value + document.getElementById('confirmar_senha').value
    };
}

function perfilAlterado() {
    const atuais = lerValoresPerfil();
    return Object.keys(atuais).some(function (chave) {
        return atuais[chave] !== valoresCarregadosPerfil[chave];
    });
}

function sairEdicaoPerfil(evento) {
    if (evento) {
        evento.preventDefault();
    }
    if (!perfilAlterado()) {
        window.location.href = './perfil.php';
        return;
    }
    abrirModal('Sair da edição', 'As alterações feitas serão perdidas. Deseja continuar?', 'Sim', 'btn-primary', function () {
        window.location.href = './perfil.php';
    }, true);
}

async function carregarEdicaoPerfil() {
    try {
        const usuario = await buscarPerfil();

        document.getElementById('nome').value = usuario.nome ?? '';
        document.getElementById('cpf').value = formatarCpfPerfil(usuario.cpf);
        document.getElementById('telefone').value = formatarTelefonePerfil(usuario.telefone);
        document.getElementById('tipo').value = usuario.tipo ?? '';
        document.getElementById('email').value = usuario.email ?? '';
        mostrarFotoPerfil(caminhoFotoPerfil(usuario.foto));
        temFotoPerfil = Boolean(usuario.foto);
        atualizarBotaoRemoverFoto();

        valoresCarregadosPerfil = lerValoresPerfil();
    } catch (error) {
        console.error('Erro ao carregar perfil:', error);
        abrirModal('Erro', 'Não foi possível carregar o perfil. Tente novamente.', 'OK', 'btn-primary', function () {
            window.location.href = './perfil.php';
        }, false);
    }
}

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('formEditarPerfil');
    const uploadFoto = document.getElementById('uploadFoto');
    const camposSenha = document.getElementById('camposSenha');
    const botaoSenha = document.getElementById('btnAlterarSenha');

    carregarEdicaoPerfil();

    document.getElementById('btnTrocarFoto').addEventListener('click', function () {
        uploadFoto.click();
    });

    uploadFoto.addEventListener('change', function () {
        const arquivo = this.files && this.files[0];
        if (!arquivo) return;

        if (!['image/jpeg', 'image/png'].includes(arquivo.type)) {
            abrirModal('Foto inválida', 'Use uma imagem JPG ou PNG.', 'OK', 'btn-primary', null, false);
            this.value = '';
            return;
        }
        if (arquivo.size > 15 * 1024 * 1024) {
            abrirModal('Foto muito grande', 'A foto deve ter no máximo 15 MB.', 'OK', 'btn-primary', null, false);
            this.value = '';
            return;
        }

        this.value = '';
        abrirRecorteFoto(arquivo, function (blob) {
            fotoRecortada = blob;
            removerFotoPerfil = false;
            temFotoPerfil = true;
            mostrarFotoPerfil(URL.createObjectURL(blob));
            atualizarBotaoRemoverFoto();
        });
    });

    document.getElementById('btnRemoverFoto').addEventListener('click', function () {
        abrirModal('Remover foto', 'Deseja ficar sem foto de perfil? A remoção vale quando você clicar em Salvar.', 'Remover', 'btn-primary', function () {
            fotoRecortada = null;
            removerFotoPerfil = true;
            temFotoPerfil = false;
            mostrarFotoPerfil('');
            atualizarBotaoRemoverFoto();
        }, true);
    });

    botaoSenha.addEventListener('click', function () {
        const abrir = camposSenha.hidden;
        camposSenha.hidden = !abrir;
        botaoSenha.innerHTML = abrir ? '<i class="bi bi-x-lg"></i> Não alterar a senha' : '<i class="bi bi-key-fill"></i> Alterar senha';
        camposSenha.querySelectorAll('input').forEach(function (campo) {
            campo.value = '';
            limparErroCampo(campo);
        });
        if (abrir) {
            document.getElementById('senha_atual').focus();
        }
    });

    document.querySelectorAll('.toggle-senha').forEach(function (botao) {
        botao.addEventListener('click', function () {
            const campo = botao.previousElementSibling;
            const oculta = campo.type === 'password';
            campo.type = oculta ? 'text' : 'password';
            botao.querySelector('i').className = oculta ? 'bi bi-eye-slash' : 'bi bi-eye';
            botao.setAttribute('aria-label', oculta ? 'Ocultar senha' : 'Mostrar senha');
        });
    });

    document.getElementById('nome').addEventListener('blur', function () {
        this.value = formatarNomePerfil(this.value);
    });

    document.getElementById('btnCancelarPerfil').addEventListener('click', function () {
        sairEdicaoPerfil();
    });

    form.addEventListener('submit', function (evento) {
        evento.preventDefault();
        if (!validarPerfil()) {
            return;
        }
        abrirModal('Salvar perfil', 'Deseja salvar as alterações do seu perfil?', 'Salvar', 'btn-primary', enviarPerfil, true);
    });

    function validarPerfil() {
        const nome = document.getElementById('nome');
        nome.value = formatarNomePerfil(nome.value);
        if (!nome.value) {
            mostrarErroCampo(nome, 'Informe o nome.', 'vazio');
        }

        const telefone = document.getElementById('telefone');
        const numeros = telefone.value.replace(/\D/g, '');
        if (!numeros) {
            mostrarErroCampo(telefone, 'Informe o telefone.', 'vazio');
        } else if (numeros.length < 10) {
            mostrarErroCampo(telefone, 'O telefone precisa ter DDD e número.');
        }

        if (!camposSenha.hidden) {
            const atual = document.getElementById('senha_atual');
            const nova = document.getElementById('nova_senha');
            const confirmar = document.getElementById('confirmar_senha');
            if (!atual.value) {
                mostrarErroCampo(atual, 'Informe a senha atual.', 'vazio');
            }
            if (nova.value.length < 6) {
                mostrarErroCampo(nova, 'A nova senha precisa ter pelo menos 6 caracteres.');
            }
            if (confirmar.value !== nova.value) {
                mostrarErroCampo(confirmar, 'As senhas não coincidem.');
            }
        }

        const primeiroInvalido = form.querySelector('.campo-invalido');
        if (primeiroInvalido) {
            primeiroInvalido.focus();
            return false;
        }
        return true;
    }

    async function enviarPerfil() {
        const botaoSalvar = form.querySelector('button[type="submit"]');
        botaoSalvar.disabled = true;

        try {
            const dados = new FormData(form);
            if (fotoRecortada) {
                dados.append('uploadFoto', fotoRecortada, 'foto.jpg');
            } else if (removerFotoPerfil) {
                dados.append('remover_foto', '1');
            }

            const resposta = await fetch('../../actions/editar-perfil.php', {
                method: 'POST',
                body: dados
            });
            const resultado = await resposta.json();

            if (!resultado.success) {
                const campo = resultado.campo ? document.getElementById(resultado.campo) : null;
                if (campo) {
                    mostrarErroCampo(campo, resultado.message);
                    campo.focus();
                } else {
                    abrirModal('Erro ao salvar', resultado.message, 'OK', 'btn-primary', null, false);
                }
                return;
            }

            abrirModal('Perfil atualizado', resultado.message, 'OK', 'btn-primary', function () {
                window.location.href = './perfil.php';
            }, false);
        } catch (erro) {
            console.error('Erro ao salvar perfil:', erro);
            abrirModal('Erro ao salvar', 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
        } finally {
            botaoSalvar.disabled = false;
        }
    }
});

function formatarNomePerfil(nome) {
    const minusculas = ['da', 'das', 'de', 'do', 'dos', 'e'];
    return nome.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR').split(' ').map(function (palavra, indice) {
        if (indice > 0 && minusculas.includes(palavra)) {
            return palavra;
        }
        return palavra.charAt(0).toLocaleUpperCase('pt-BR') + palavra.slice(1);
    }).join(' ');
}
