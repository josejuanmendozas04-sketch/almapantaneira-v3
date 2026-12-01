document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById("formDoador");
    if (!form) {
        return;
    }
    const campoNome = document.getElementById('nome');
    if (campoNome){
        campoNome.addEventListener('input', function() {
            this.value = this.value.replace(/[^\p{L}\s]/gu, '');
        });
    }
    const campoContato = document.getElementById('contato_empresa');
    if (campoContato){
        campoContato.addEventListener('input', function() {
            this.value = this.value.replace(/[^\p{L}\s]/gu, '');
        });
    }
    const campoNumero = document.getElementById('numero');
    if (campoNumero){
        campoNumero.addEventListener('input', function() {
            this.value = this.value.replace(/\D/g, '');
        });
    }
    const campoCidade = document.getElementById('cidade');
    if (campoCidade){
        campoCidade.addEventListener('input', function() {
            this.value = this.value.replace(/[^\p{L}\s'-]/gu, '');
        });
    }
    const campoEstado = document.getElementById('estado');
    if (campoEstado){
        campoEstado.addEventListener('input', function() {
            this.value = this.value.replace(/[^\p{L}\s]/gu, '');
        });
    }
    const campoDocumento = document.getElementById('cpf_cnpj');
    const camposEndereco = ['cep', 'logradouro', 'numero', 'bairro', 'cidade', 'estado'];
    const campoValorDoacao = document.getElementById('valor');
    const indicadoresEndereco = form.querySelectorAll('.indicador-endereco-obrigatorio');

    function enderecoObrigatorio() {
        return form.dataset.contexto !== 'doacao'
            || (campoValorDoacao && Number(campoValorDoacao.value) >= 1000);
    }

    function atualizarObrigatoriedadeEndereco() {
        const obrigatorio = enderecoObrigatorio();
        indicadoresEndereco.forEach(function (indicador) {
            indicador.hidden = !obrigatorio;
        });
    }

    if (campoValorDoacao && form.dataset.contexto === 'doacao') {
        campoValorDoacao.addEventListener('input', atualizarObrigatoriedadeEndereco);
        atualizarObrigatoriedadeEndereco();
    }

    if (campoDocumento) {
        campoDocumento.addEventListener('blur', function () {
            verificarDocumentoRepetido(this);
        });
    }
    const campoTelefone = document.getElementById('telefone');
    if (campoTelefone) {
        campoTelefone.addEventListener('blur', function () {
            const digitos = this.value.replace(/\D/g, '');
            if (digitos && digitos.length < 10) {
                mostrarErroCampo(this, 'Telefone incompleto. Use DDD + número (10 ou 11 dígitos).', 'aviso');
            }
        });
    }
    const campoCep = document.getElementById('cep');
    if (campoCep) {
        campoCep.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                this.blur();
            }
        });
    }
    const campoSemNumero = document.getElementById('sem_numero');
    if (campoNumero && campoSemNumero){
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
            limparErroCampo(campoNumero);
        });
    }
    form.addEventListener('reset', function() {
        form.querySelectorAll('.campo-invalido').forEach(limparErroCampo);
    });
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        document.getElementById('valor_doacao_doador').value =
            form.dataset.contexto === 'doacao' && campoValorDoacao ? campoValorDoacao.value : '';
        const exigirEndereco = enderecoObrigatorio();

    // Seleciona todos os inputs do formulário que não sejam hidden
    const inputs = form.querySelectorAll('input:not([type="hidden"])');
    
    let primeiroInvalido = null;

    const campoDoc = document.getElementById('cpf_cnpj');
    const docLimpo = campoDoc.value.replace(/\D/g, '');
    if (docLimpo) {
        const ehCnpj = campoDoc.dataset.documento === 'cnpj';
        const docValido = ehCnpj ? (docLimpo.length === 14 && validarCNPJ(docLimpo)) : (docLimpo.length === 11 && validarCPF(docLimpo));
        if (!docValido) {
            mostrarErroCampo(campoDoc, `${ehCnpj ? 'CNPJ' : 'CPF'} inválido. Verifique os dados.`);
        }
    }

    const campoEmail = document.getElementById('email');
    if (campoEmail.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campoEmail.value)) {
        mostrarErroCampo(campoEmail, 'Insira um Email Válido.');
    }

    const campoTelefone = document.getElementById('telefone');
    const telefoneLimpo = campoTelefone.value.replace(/\D/g, '');
    if (telefoneLimpo && telefoneLimpo.length < 10) {
        mostrarErroCampo(campoTelefone, 'Telefone incompleto. Use DDD + número (10 ou 11 dígitos).');
    }

    for (let input of inputs) {
        // Verifica se o campo está visível na tela (ignora os campos da outra aba que estão ocultos)
        const estaVisivel = input.offsetParent !== null;

        if (estaVisivel) {
            if (camposEndereco.includes(input.id) && !exigirEndereco) {
                if (input.classList.contains('campo-invalido')) {
                    limparErroCampo(input);
                }
                continue;
            }

            const valorTratado = input.value.trim();

            // Ignora o campo de complemento, pois ele é opcional
            if (input.id !== 'complemento' && !valorTratado) {
                const labelText = input.previousElementSibling ? input.previousElementSibling.innerText.replace('*', '').trim() : 'Campo';

                mostrarErroCampo(input, `O campo "${labelText}" não pode ficar vazio.`, 'vazio');
            } else if (input.dataset.erro === 'vazio') {
                limparErroCampo(input);
            }

            if (!primeiroInvalido && input.classList.contains('campo-invalido')) {
                primeiroInvalido = input;
            }
        }
    }

    if (primeiroInvalido) {
        primeiroInvalido.focus();
        return; // Interrompe o envio
    }
        abrirModal('Salvar cadastro', 'Deseja salvar este doador?', 'Salvar', 'btn-primary', function() {
            enviarCadastroDoador(form);
        }, true);
    });
});

// Funções de controle de visualização das etapas
function mostrarSelecaoDoador() {
    document.getElementById('step-tipo-doador').style.display = 'block';
    document.getElementById('step-formulario').style.display = 'none';
}

function mostrarFormularioDoador(tipo) {
    document.getElementById('step-tipo-doador').style.display = 'none';
    document.getElementById('step-formulario').style.display = 'block';
    
    // Configura os campos visíveis conforme o tipo
    configurarCamposTipoDoador(tipo);
}

// Função de usabilidade dos cards chamada ao clicar em Pessoa Física / Jurídica
function selecionarTipoDoador(tipoTexto) {
    const inputTipo = document.getElementById('tipo_doador');
    
    // Define o valor interno ('pf' ou 'pj')
    const tipoValor = (tipoTexto === 'Pessoa Física') ? 'Pessoa Física' : 'Pessoa Jurídica';
    inputTipo.value = tipoValor;

    mostrarFormularioDoador(tipoTexto);

    document.getElementById('formDoador').dispatchEvent(new CustomEvent('doador:tipo-selecionado', {
        detail: { tipo: tipoValor }
    }));
}

function configurarCamposTipoDoador(tipo) {
    const badgeTexto = document.getElementById('badge-texto');
    const badgeIcon = document.getElementById('badge-icon');
    const labelDoc = document.getElementById('label-doc');
    const inputDoc = document.getElementById('cpf_cnpj');
    const camposPF = document.querySelectorAll('.campo-pf');
    const camposPJ = document.querySelectorAll('.campo-pj');

    if (tipo === 'Pessoa Física' || tipo === 'Pessoa Física') {
        badgeTexto.innerText = 'Pessoa Física';
        badgeIcon.className = 'bi bi-person-check-fill';
        labelDoc.innerHTML = 'CPF do Doador <span style="color: red;">*</span>';
        inputDoc.placeholder = '000.000.000-00';
        inputDoc.dataset.documento = 'cpf'; // ER-01: avisa a máscara que aqui é CPF

        camposPF.forEach(el => el.style.display = 'flex');
        camposPJ.forEach(el => el.style.display = 'none');
    } else {
        badgeTexto.innerText = 'Pessoa Jurídica';
        badgeIcon.className = 'bi bi-building-check';
        labelDoc.innerHTML = 'CNPJ da Empresa <span style="color: red;">*</span>';
        inputDoc.placeholder = '00.000.000/0001-00';
        inputDoc.dataset.documento = 'cnpj'; // ER-01: avisa a máscara que aqui é CNPJ

        camposPF.forEach(el => el.style.display = 'none');
        camposPJ.forEach(el => el.style.display = 'flex');
    }
}

function voltarSelecaoDoador() {
    const form = document.getElementById('formDoador');
    form.reset();
    mostrarSelecaoDoador();
    form.dispatchEvent(new CustomEvent('doador:voltou-selecao'));
}

async function enviarCadastroDoador(form) {
    const campoValorDoacao = document.getElementById('valor');
    document.getElementById('valor_doacao_doador').value =
        form.dataset.contexto === 'doacao' && campoValorDoacao ? campoValorDoacao.value : '';
    const formData = new FormData(form);

    try {
        const response = await fetch('../../actions/cadastro-doador.php', {
            method: 'POST',
            body: formData
        });

        const resposta = await response.json();

        if (resposta.success) {
            abrirModal('Cadastro concluído', resposta.message, 'OK', 'btn-primary', function() {
                form.dispatchEvent(new CustomEvent('doador:cadastrado', {
                    detail: { cpf_cnpj: formData.get('cpf_cnpj') }
                }));
            }, false);
        } else {
            abrirModal('Erro no cadastro', resposta.message, 'OK', 'btn-primary', null, false);
        }
    } catch (error) {
        console.error("Erro ao cadastrar doador:", error);
        abrirModal('Erro no cadastro', 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
    }
}

function confirmarLimparDoador() {
    if (!formDoadorTemDados()) {
        document.getElementById('formDoador').reset();
        return;
    }
    abrirModal('Limpar campos', 'Deseja apagar tudo o que foi preenchido?', 'Limpar', 'btn-danger', function() {
        document.getElementById('formDoador').reset();
    }, true);
}

function confirmarSaidaDoador(origem) {
    if (!formDoadorTemDados()) {
        voltarSelecaoDoador();
        return;
    }
    const titulo = (origem === 'tipo') ? 'Alterar tipo de doador' : 'Cancelar cadastro';
    abrirModal(titulo, 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', voltarSelecaoDoador, true);
}

function formDoadorTemDados() {
    const campos = document.querySelectorAll('#formDoador input:not([type="hidden"]):not([type="checkbox"])');
    return Array.from(campos).some(campo => campo.value.trim() !== '');
}

async function verificarDocumentoRepetido(campo, idDoador = '') {
    const documento = campo.value.replace(/\D/g, '');
    const ehCnpj = campo.dataset.documento === 'cnpj';
    const valido = ehCnpj ? (documento.length === 14 && validarCNPJ(documento)) : (documento.length === 11 && validarCPF(documento));
    if (!valido) return;

    try {
        const resposta = await fetch(`../../actions/verificar-documento-doador.php?cpf_cnpj=${documento}&id_doador=${idDoador}`);
        const dados = await resposta.json();
        if (dados.existe && campo.value.replace(/\D/g, '') === documento) {
            mostrarErroCampo(campo, `Já existe um doador cadastrado com este ${ehCnpj ? 'CNPJ' : 'CPF'}.`, 'aviso');
        }
    } catch (erro) {
        console.error('Erro ao verificar o documento:', erro);
    }
}
