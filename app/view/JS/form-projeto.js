const CAMPOS_OBRIGATORIOS_PROJETO = [
    ['nome_projeto', 'Informe o nome do projeto.'],
    ['responsavel', 'Informe o responsável.'],
    ['local_projeto', 'Informe o local.'],
    ['tipo_projeto', 'Selecione o tipo do projeto.'],
    ['valor_projeto', 'Informe o valor do projeto.'],
    ['data_inicio', 'Informe a data de início.'],
    ['data_termino', 'Informe a data de término.'],
    ['andamento', 'Selecione o status.']
];

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formCadastroProjeto');
    if (!form) {
        return;
    }

    const campoNome = document.getElementById('nome_projeto');
    const campoResponsavel = document.getElementById('responsavel');
    const campoValor = document.getElementById('valor_projeto');
    const campoInicio = document.getElementById('data_inicio');
    const campoTermino = document.getElementById('data_termino');

    campoResponsavel.addEventListener('input', function() {
        const semNumeros = this.value.replace(/\d/g, '');
        if (semNumeros !== this.value) {
            this.value = semNumeros;
            mostrarErroCampo(this, 'O responsável não pode ter números.', 'aviso');
        } else if (this.classList.contains('campo-invalido')) {
            limparErroCampo(this);
        }
    });

    [campoNome, campoValor].forEach(function(campo) {
        campo.addEventListener('input', function() {
            limparErroCampo(this);
        });
    });

    [campoNome, campoResponsavel, document.getElementById('local_projeto')].forEach(function(campo) {
        campo.addEventListener('blur', function() {
            campo.value = formatarNomeProprio(campo.value);
        });
    });

    campoNome.addEventListener('blur', async function() {
        const nome = this.value.trim();
        if (nome && !this.classList.contains('campo-invalido') && await projetoJaExiste(nome)) {
            mostrarErroCampo(this, 'Já existe um projeto com este nome.', 'aviso');
        }
    });

    campoValor.addEventListener('blur', function() {
        if (this.value !== '' && Number(this.value) <= 0 && !this.classList.contains('campo-invalido')) {
            mostrarErroCampo(this, 'O valor precisa ser maior que zero.', 'aviso');
        }
    });

    [campoInicio, campoTermino].forEach(function(campo) {
        campo.addEventListener('change', function() {
            if (campoTermino.dataset.erro === 'aviso' || campoTermino.dataset.erro === 'formato') {
                limparErroCampo(campoTermino);
            }
            if (datasInvertidas()) {
                mostrarErroCampo(campoTermino, 'A data de término não pode ser antes da data de início.', 'aviso');
            }
        });
    });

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

    document.getElementById('btnCancelarProjeto').addEventListener('click', function() {
        form.dispatchEvent(new CustomEvent('projeto:cancelar'));
    });

    form.addEventListener('submit', async function(evento) {
        evento.preventDefault();

        if (!(await validarFormProjeto())) {
            return;
        }

        const texto = form.dataset.idProjeto ? 'Deseja salvar as alterações deste projeto?' : 'Deseja salvar este projeto?';
        abrirModal('Salvar projeto', texto, 'Salvar', 'btn-primary', enviarProjeto, true);
    });

    function datasInvertidas() {
        return campoInicio.value !== '' && campoTermino.value !== '' && campoTermino.value < campoInicio.value;
    }

    async function validarFormProjeto() {
        CAMPOS_OBRIGATORIOS_PROJETO.forEach(function([id, mensagem]) {
            const campo = document.getElementById(id);
            if (!campo.value.trim()) {
                mostrarErroCampo(campo, mensagem, 'vazio');
            }
        });

        if (/\d/.test(campoResponsavel.value)) {
            mostrarErroCampo(campoResponsavel, 'O responsável não pode ter números.');
        }

        if (campoValor.value !== '' && Number(campoValor.value) <= 0) {
            mostrarErroCampo(campoValor, 'O valor precisa ser maior que zero.');
        }

        if (datasInvertidas()) {
            mostrarErroCampo(campoTermino, 'A data de término não pode ser antes da data de início.');
        }

        const nome = campoNome.value.trim();
        if (nome && await projetoJaExiste(nome)) {
            mostrarErroCampo(campoNome, 'Já existe um projeto com este nome.');
        }

        form.querySelectorAll('.campo-invalido').forEach(function(campo) {
            if (campo.dataset.erro === 'aviso') {
                campo.dataset.erro = 'formato';
            }
        });

        const primeiroInvalido = form.querySelector('.campo-invalido');
        if (primeiroInvalido) {
            primeiroInvalido.focus();
            return false;
        }
        return true;
    }

    async function enviarProjeto() {
        const botaoSalvar = form.querySelector('button[type="submit"]');
        botaoSalvar.disabled = true;
        const idProjeto = form.dataset.idProjeto || '';
        const tituloErro = idProjeto ? 'Erro ao salvar' : 'Erro no cadastro';

        try {
            const formData = new FormData(form);
            if (idProjeto) {
                formData.append('id_projeto', idProjeto);
            }
            const response = await fetch(idProjeto ? '../../actions/editar-projeto.php' : '../../actions/cadastro-projeto.php', {
                method: 'POST',
                body: formData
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

            const nome = formData.get('nome').trim();
            if (!idProjeto) {
                form.reset();
            }
            form.querySelectorAll('.campo-invalido').forEach(limparErroCampo);
            abrirModal(idProjeto ? 'Projeto atualizado' : 'Projeto cadastrado', resultado.message, 'OK', 'btn-primary', function() {
                form.dispatchEvent(new CustomEvent('projeto:salvo', { detail: { sucesso: true, nome: nome } }));
            }, false);
        } catch (erro) {
            console.error('Erro ao salvar projeto:', erro);
            abrirModal(tituloErro, 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
        } finally {
            botaoSalvar.disabled = false;
        }
    }
});

function formatarNomeProprio(texto) {
    const minusculas = ['a', 'as', 'da', 'das', 'de', 'do', 'dos', 'e', 'em', 'na', 'nas', 'no', 'nos', 'o', 'os'];
    return String(texto ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR').split(' ').map(function(palavra, indice) {
        if (indice > 0 && minusculas.includes(palavra)) {
            return palavra;
        }
        return palavra.charAt(0).toLocaleUpperCase('pt-BR') + palavra.slice(1);
    }).join(' ');
}

async function projetoJaExiste(nome) {
    try {
        const form = document.getElementById('formCadastroProjeto');
        const parametros = new URLSearchParams({ nome: nome, id_projeto: form.dataset.idProjeto || '' });
        const resposta = await fetch('../../actions/verificar-projeto.php?' + parametros.toString());
        const resultado = await resposta.json();
        return resultado.existe === true;
    } catch (erro) {
        return false;
    }
}

function formProjetoTemDados() {
    const campos = document.querySelectorAll('#formCadastroProjeto input, #formCadastroProjeto select, #formCadastroProjeto textarea');
    return Array.from(campos).some(campo => campo.value.trim() !== '');
}

function limparFormProjeto() {
    const form = document.getElementById('formCadastroProjeto');
    form.reset();
    form.querySelectorAll('.campo-invalido').forEach(limparErroCampo);
}
