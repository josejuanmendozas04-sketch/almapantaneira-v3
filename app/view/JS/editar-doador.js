let valoresIniciais = "";

async function carregarDadosDoador(id_doador) {
    if (!id_doador) {
        abrirModal("Doador não encontrado", "ID do doador não informado na URL.", "OK", "btn-primary", function () {
            window.location.href = './listagem-doador.php';
        }, false);
        return;
    }

    try {
        const resposta = await fetch(`../../actions/editar-doador.php?id_doador=${id_doador}`);
        const textoResposta = await resposta.text();
        
        let result;
        try {
            result = JSON.parse(textoResposta);
            console.log(result);
        } catch (e) {
            console.error("Erro ao converter JSON:", textoResposta);
            return;
        }

        if (result && result.status === 200 && result.data) {
            const doador = result.data;
            console.log("Dados recebidos para preenchimento:", doador);

            // 1. IDs Ocultos
            const inputIdDoador = document.getElementById("id_doador");
            if (inputIdDoador) inputIdDoador.value = doador.id_doador || "";

            const inputIdEndereco = document.getElementById("id_endereco");
            if (inputIdEndereco) inputIdEndereco.value = doador.id_endereco || "";

            // 2. Define o tipo
            const tipoDoador = doador.tipo === "Pessoa Jurídica" ? "Pessoa Jurídica" : "Pessoa Física";
            document.getElementById("tipo").value = tipoDoador;

            // Aplica a visibilidade imediatamente com base no tipo recebido
            aplicarVisibilidadeTipo(tipoDoador);

            // 3. Preenchimento condicional dos campos de nome / razão social
            const isPj = tipoDoador === "Pessoa Jurídica";

            if (isPj) {
                const inputRazao = document.getElementById("razao_social");
                if (inputRazao) inputRazao.value = doador.razao_social || "";

                const inputFantasia = document.getElementById("nome_fantasia");
                if (inputFantasia) inputFantasia.value = doador.nome || ""; // Nome fantasia guardado na coluna nome

                const inputContato = document.getElementById("contato_empresa");
                if (inputContato) inputContato.value = doador.contato_empresa || "";
            } else {
                const inputNome = document.getElementById("nome");
                if (inputNome) inputNome.value = doador.nome || "";
            }

            // 4. Campos Comuns
            const inputEmail = document.getElementById("email");
            if (inputEmail) inputEmail.value = doador.email || "";

            // 5. Endereço
            const inputLogradouro = document.getElementById("logradouro");
            if (inputLogradouro) inputLogradouro.value = doador.logradouro || "";

            const inputNumero = document.getElementById("numero");
            const inputSemNumero = document.getElementById("sem_numero");
            if (inputNumero) {
                inputNumero.value = doador.numero || "";
                if (inputSemNumero && doador.numero === "S/N") {
                    inputSemNumero.checked = true;
                    inputNumero.readOnly = true;
                }
            }

            const inputComplemento = document.getElementById("complemento");
            if (inputComplemento) inputComplemento.value = doador.complemento || "";

            const inputBairro = document.getElementById("bairro");
            if (inputBairro) inputBairro.value = doador.bairro || "";

            const inputCidade = document.getElementById("cidade");
            if (inputCidade) inputCidade.value = doador.cidade || "";

            const inputEstado = document.getElementById("estado");
            if (inputEstado) inputEstado.value = doador.estado || "";

            // 6. Campos com Máscara (CPF/CNPJ, Telefone, CEP)
            const cpfCnpjInput = document.getElementById("cpf_cnpj");
            if (cpfCnpjInput) {
                cpfCnpjInput.value = doador.cpf_cnpj || "";
                cpfCnpjInput.dispatchEvent(new Event('input', { bubbles: true }));
            }

            const telefoneInput = document.getElementById("telefone");
            if (telefoneInput) {
                telefoneInput.value = doador.telefone || "";
                telefoneInput.dispatchEvent(new Event('input', { bubbles: true }));
            }

            const cepInput = document.getElementById("cep");
            if (cepInput) {
                cepInput.value = doador.cep || "";
                cepInput.dispatchEvent(new Event('input', { bubbles: true }));
            }

            valoresIniciais = lerValoresFormulario();
            console.log("Preenchimento concluído com sucesso!");

        } else {
            abrirModal("Erro", "Erro ao carregar dados do doador.", "OK", "btn-primary", function () {
                window.location.href = './listagem-doador.php';
            }, false);
        }
    } catch (error) {
        console.error("Erro crítico na requisição:", error);
    }
}

// Função unificada e robusta para gerir a visibilidade dos campos
function aplicarVisibilidadeTipo(tipo) {
    const isPj = tipo === 'Pessoa Jurídica';

    const camposPF = document.querySelectorAll('.campo-pf');
    const camposPJ = document.querySelectorAll('.campo-pj');
    const labelDoc = document.getElementById('label-doc');
    const inputDoc = document.getElementById('cpf_cnpj');
    const badgeTexto = document.getElementById('badge-texto');
    const badgeIcon = document.getElementById('badge-icon');

    if (badgeTexto) badgeTexto.innerText = tipo;

    if (isPj) {
        camposPF.forEach(el => el.style.display = 'none');
        camposPJ.forEach(el => el.style.display = 'flex');
        if (labelDoc) labelDoc.innerHTML = 'CNPJ da Empresa <span style="color: red;">*</span>';
        if (inputDoc) {
            inputDoc.placeholder = '00.000.000/0001-00';
            inputDoc.dataset.documento = 'cnpj';
        }
        if (badgeIcon) badgeIcon.className = 'bi bi-building-check';
    } else {
        camposPF.forEach(el => el.style.display = 'flex');
        camposPJ.forEach(el => el.style.display = 'none');
        if (labelDoc) labelDoc.innerHTML = 'CPF do Doador <span style="color: red;">*</span>';
        if (inputDoc) {
            inputDoc.placeholder = '000.000.000-00';
            inputDoc.dataset.documento = 'cpf';
        }
        if (badgeIcon) badgeIcon.className = 'bi bi-person-check-fill';
    }
}

window.addEventListener("DOMContentLoaded", function () {
    const parametros = new URLSearchParams(window.location.search);
    const id_doador = parametros.get("id_doador");
    carregarDadosDoador(id_doador);

    const campoNome = document.getElementById('nome');
    if (campoNome) {
        campoNome.addEventListener('input', function () {
            this.value = this.value.replace(/[^\p{L}\s]/gu, '');
        });
    }
    const campoContato = document.getElementById('contato_empresa');
    if (campoContato) {
        campoContato.addEventListener('input', function () {
            this.value = this.value.replace(/[^\p{L}\s]/gu, '');
        });
    }
    const campoNumero = document.getElementById('numero');
    if (campoNumero) {
        campoNumero.addEventListener('input', function () {
            this.value = this.value.replace(/\D/g, '');
        });
    }
    const campoCidade = document.getElementById('cidade');
    if (campoCidade) {
        campoCidade.addEventListener('input', function () {
            this.value = this.value.replace(/[^\p{L}\s'-]/gu, '');
        });
    }
    const campoEstado = document.getElementById('estado');
    if (campoEstado) {
        campoEstado.addEventListener('input', function () {
            this.value = this.value.replace(/[^\p{L}\s]/gu, '');
        });
    }
    const campoSemNumero = document.getElementById('sem_numero');
    if (campoNumero && campoSemNumero) {
        campoSemNumero.addEventListener('change', function () {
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
    }
    const campoDocumento = document.getElementById('cpf_cnpj');
    if (campoDocumento) {
        campoDocumento.addEventListener('blur', function () {
            verificarDocumentoRepetido(this, document.getElementById('id_doador').value);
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

    document.getElementById('btnModalConfirmar').addEventListener('click', function () {
        const acao = acaoConfirmarModal;
        fecharModal();
        if (acao) {
            acao();
        }
    });
    document.getElementById('btnModalCancelar').addEventListener('click', fecharModal);
    document.getElementById('btnFecharModalConfirmacao').addEventListener('click', fecharModal);
});

// Manipulação do Envio do Formulário de Edição
const formulario = document.getElementById("formEdicaoDoador");

if (formulario) {
    formulario.addEventListener("submit", function (event) {
        event.preventDefault();

        const inputs = formulario.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"])');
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
            const estaVisivel = input.offsetParent !== null;

            if (estaVisivel) {
                const valorTratado = input.value.trim();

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
            return;
        }

        abrirModal('Salvar alterações', 'Deseja salvar as alterações deste doador?', 'Salvar', 'btn-primary', function () {
            enviarEdicao(formulario);
        }, true);
    });
}

async function enviarEdicao(form) {
    const formData = new FormData(form);

    try {
        const response = await fetch('../../actions/editar-doador.php', {
            method: 'POST',
            body: formData
        });

        const textoResposta = await response.text();
        let result;

        try {
            result = JSON.parse(textoResposta);
        } catch (e) {
            console.error("A resposta do POST não é um JSON válido:", textoResposta);
            abrirModal('Erro ao salvar', 'Ocorreu um erro no servidor ao salvar.', 'OK', 'btn-primary', null, false);
            return;
        }

        if (result.status === 200) {
            abrirModal('Alterações salvas', result.msg, 'OK', 'btn-primary', function () {
                window.location.href = './listagem-doador.php';
            }, false);
        } else {
            abrirModal('Erro ao salvar', result.msg, 'OK', 'btn-primary', null, false);
        }
    } catch (error) {
        console.error("Erro no envio:", error);
        abrirModal('Erro ao salvar', 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
    }
}

let acaoConfirmarModal = null;

function abrirModal(titulo, texto, textoBotao, classeBotao, aoConfirmar, comCancelar) {
    const btnConfirmar = document.getElementById('btnModalConfirmar');
    document.getElementById('modalConfirmacaoTitulo').innerText = titulo;
    document.getElementById('modalConfirmacaoTexto').innerText = texto;
    btnConfirmar.innerText = textoBotao;
    btnConfirmar.className = classeBotao;
    document.getElementById('btnModalCancelar').style.display = comCancelar ? '' : 'none';
    document.getElementById('btnFecharModalConfirmacao').style.display = comCancelar ? '' : 'none';
    acaoConfirmarModal = aoConfirmar;
    document.getElementById('modalConfirmacao').classList.remove('oculta');
    btnConfirmar.focus();
}

function fecharModal() {
    document.getElementById('modalConfirmacao').classList.add('oculta');
    acaoConfirmarModal = null;
}

function lerValoresFormulario() {
    const campos = document.querySelectorAll('#formEdicaoDoador input:not([type="hidden"])');
    return Array.from(campos).map(campo => campo.type === 'checkbox' ? campo.checked : campo.value).join('|');
}

function formularioAlterado() {
    return lerValoresFormulario() !== valoresIniciais;
}

function confirmarCancelar() {
    if (!formularioAlterado()) {
        window.location.href = './listagem-doador.php';
        return;
    }
    abrirModal('Cancelar edição', 'As alterações feitas serão perdidas. Deseja continuar?', 'Sim', 'btn-primary', function () {
        window.location.href = './listagem-doador.php';
    }, true);
}

function confirmarVoltar(evento) {
    if (!formularioAlterado()) {
        return;
    }
    evento.preventDefault();
    const destino = evento.currentTarget.href;
    abrirModal('Voltar para a lista', 'As alterações feitas serão perdidas. Deseja continuar?', 'Sim', 'btn-primary', function () {
        window.location.href = destino;
    }, true);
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
