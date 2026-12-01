// ==========================================================
// ESTILO DAS SUGESTÕES
// ==========================================================

const estiloSugestoes = document.createElement("style");

estiloSugestoes.innerHTML = `
        .autocomplete-container {
            position: relative;
        }

        .autocomplete-lista {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: #ffffff;
            border: 1px solid #cccccc;
            border-top: none;
            border-radius: 0 0 6px 6px;
            max-height: 200px;
            overflow-y: auto;
            z-index: 9999;
            display: none;
            box-shadow: 0 3px 8px rgba(0,0,0,0.15);
        }

        .autocomplete-item {
            padding: 12px;
            cursor: pointer;
            background: #ffffff;
            color: #222222;
            font-size: 14px;
        }

        .autocomplete-item:hover {
            background: #f1f1f1;
        }
    `;

document.head.appendChild(estiloSugestoes);

// CADASTRAR DOAÇÃO
document.getElementById("formCadastro").addEventListener('submit', function(event){
    event.preventDefault();

    if (!validarFormulario(this)) {
        return;
    }

    const form = this;
    abrirModal('Salvar doação', 'Deseja salvar esta doação?', 'Salvar', 'btn-primary', function() {
        enviarCadastro(form);
    }, true);
});

document.getElementById('formCadastro').addEventListener('keydown', function(event) {
    if (event.key !== 'Enter' || event.defaultPrevented || event.target.tagName === 'BUTTON') {
        return;
    }
    event.preventDefault();
    const campos = Array.from(this.querySelectorAll('input:not([type="hidden"]):not([type="file"]), select, #salvar'));
    const proximo = campos[campos.indexOf(event.target) + 1];
    if (proximo) {
        proximo.focus();
    }
});

document.getElementById('valor').addEventListener('blur', function() {
    if (this.value !== '' && Number(this.value) <= 0 && !this.classList.contains('campo-invalido')) {
        mostrarErroCampo(this, 'O valor precisa ser maior que zero.', 'aviso');
    }
});

let listaDoadores = [];
let doadorSelecionado = null;

const camposEnderecoDoacao = {
    doacao_cep: 'cep',
    doacao_logradouro: 'logradouro',
    doacao_numero: 'numero',
    doacao_complemento: 'complemento',
    doacao_bairro: 'bairro',
    doacao_cidade: 'cidade',
    doacao_estado: 'estado'
};

function enderecoDoadorCompleto(doador) {
    return !!doador
        && String(doador.cep || '').replace(/\D/g, '').length === 8
        && ['logradouro', 'numero', 'bairro', 'cidade', 'estado'].every(function(campo) {
            return String(doador[campo] || '').trim() !== '';
        });
}

function atualizarEnderecoDoadorDoacao() {
    const valor = Number(document.getElementById('valor').value);
    const painel = document.getElementById('enderecoDoadorDoacao');
    const solicitarEndereco = valor >= 1000
        && document.getElementById('id_doador').value
        && !enderecoDoadorCompleto(doadorSelecionado);

    painel.hidden = !solicitarEndereco;
    if (!solicitarEndereco) {
        Object.keys(camposEnderecoDoacao).forEach(function(id) {
            const campo = document.getElementById(id);
            if (campo.classList.contains('campo-invalido')) {
                limparErroCampo(campo);
            }
        });
    }
}

Object.keys(camposEnderecoDoacao).forEach(function(id) {
    document.getElementById(id).addEventListener('input', function() {
        if (id === 'doacao_cep') {
            const digitos = this.value.replace(/\D/g, '').slice(0, 8);
            this.value = digitos.replace(/^(\d{5})(\d)/, '$1-$2');
        }
    });
});

document.getElementById('valor').addEventListener('input', atualizarEnderecoDoadorDoacao);
document.getElementById('nome_doador').addEventListener('input', function() {
    doadorSelecionado = null;
    document.getElementById('id_doador').value = '';
    Object.keys(camposEnderecoDoacao).forEach(function(id) {
        document.getElementById(id).value = '';
    });
    atualizarEnderecoDoadorDoacao();
});
document.getElementById('formCadastro').addEventListener('doacao:doador-selecionado', function(evento) {
    doadorSelecionado = evento.detail;
    Object.entries(camposEnderecoDoacao).forEach(function([id, propriedade]) {
        document.getElementById(id).value = doadorSelecionado[propriedade] || '';
    });
    atualizarEnderecoDoadorDoacao();
});

document.getElementById('btnNovoDoador').addEventListener('click', function() {
    document.getElementById('modalNovoDoador').classList.remove('oculta');
});
document.getElementById('btnFecharModalDoador').addEventListener('click', function() {
    fecharModalCadastro('modalNovoDoador', formDoadorTemDados, voltarSelecaoDoador);
});
document.getElementById('formDoador').addEventListener('doador:cadastrado', function(evento) {
    document.getElementById('modalNovoDoador').classList.add('oculta');
    voltarSelecaoDoador();
    selecionarDoadorNovo(evento.detail.cpf_cnpj);
});

document.getElementById('btnNovoProjeto').addEventListener('click', function() {
    document.getElementById('modalNovoProjeto').classList.remove('oculta');
});
function fecharModalProjeto() {
    fecharModalCadastro('modalNovoProjeto', formProjetoTemDados, limparFormProjeto);
}
document.getElementById('btnFecharModalProjeto').addEventListener('click', fecharModalProjeto);
document.getElementById('formCadastroProjeto').addEventListener('projeto:cancelar', fecharModalProjeto);
document.getElementById('formCadastroProjeto').addEventListener('projeto:salvo', function(evento) {
    if (!evento.detail.sucesso) {
        return;
    }
    document.getElementById('modalNovoProjeto').classList.add('oculta');
    selecionarProjetoNovo(evento.detail.nome);
});

async function selecionarProjetoNovo(nome) {
    try {
        const resposta = await fetch('../../actions/carregar-projetos.php');
        const projetos = await resposta.json();
        const novo = projetos
            .filter(function(projeto) { return projeto.nome === nome; })
            .sort(function(a, b) { return b.id_projeto - a.id_projeto; })[0];
        if (!novo) {
            return;
        }

        const selectProjeto = document.getElementById('projeto');
        const existe = Array.from(selectProjeto.options).some(function(opcao) {
            return opcao.value === String(novo.id_projeto);
        });
        if (!existe) {
            selectProjeto.add(new Option(novo.nome, novo.id_projeto));
        }
        selectProjeto.value = String(novo.id_projeto);
        limparErroCampo(selectProjeto);
    } catch (erro) {
        console.error('Erro ao buscar o projeto cadastrado:', erro);
    }
}

function fecharModalCadastro(idModal, temDados, limpar) {
    const fechar = function() {
        limpar();
        document.getElementById(idModal).classList.add('oculta');
    };
    if (temDados()) {
        abrirModal('Fechar cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', fechar, true);
        return;
    }
    fechar();
}

async function selecionarDoadorNovo(cpfCnpj) {
    const documento = String(cpfCnpj || '').replace(/\D/g, '');

    try {
        const resposta = await fetch('../../actions/buscar-doador-input.php');
        const result = await resposta.json();
        const doador = (result.doadores || []).find(function(item) {
            return String(item.cpf_cnpj).replace(/\D/g, '') === documento;
        });
        if (!doador) {
            return;
        }

        listaDoadores.push(doador);
        const campoTexto = document.getElementById('nome_doador');
        campoTexto.value = doador.nome;
        document.getElementById('id_doador').value = doador.id_doador;
        limparErroCampo(campoTexto);
        document.getElementById('formCadastro').dispatchEvent(new CustomEvent('doacao:doador-selecionado', {
            detail: doador
        }));
    } catch (erro) {
        console.error('Erro ao buscar o doador cadastrado:', erro);
    }
}

function validarFormulario(form) {
    const obrigatorios = [
        ['nome_doador', 'Informe o doador.'],
        ['tipo', 'Selecione o tipo de doação.'],
        ['valor', 'Informe o valor da doação.'],
        ['forma_pagamento', 'Selecione a forma de recibo.'],
        ['data_doacao', 'Informe a data da doação.']
    ];

    obrigatorios.forEach(function([id, mensagem]) {
        const campo = document.getElementById(id);
        if (!campo.value.trim()) {
            mostrarErroCampo(campo, mensagem, 'vazio');
        } else if (campo.dataset.erro === 'vazio') {
            limparErroCampo(campo);
        }
    });

    const campoValor = document.getElementById('valor');
    if (campoValor.value !== '' && Number(campoValor.value) <= 0) {
        mostrarErroCampo(campoValor, 'O valor precisa ser maior que zero.');
    }

    const campoDoador = document.getElementById('nome_doador');
    if (campoDoador.value.trim() && !document.getElementById('id_doador').value) {
        mostrarErroCampo(campoDoador, 'Escolha um doador da lista.');
    }

    const campoComprovante = document.getElementById('doc');
    if (campoComprovante.files.length === 0) {
        mostrarErroCampo(campoComprovante, 'Adicione pelo menos um comprovante.', 'vazio');
    }

    if (Number(campoValor.value) >= 1000 && !enderecoDoadorCompleto(doadorSelecionado)) {
        const camposObrigatoriosEndereco = [
            ['doacao_cep', 'Informe um CEP válido.'],
            ['doacao_logradouro', 'Informe o logradouro do doador.'],
            ['doacao_numero', 'Informe o número do endereço do doador.'],
            ['doacao_bairro', 'Informe o bairro do doador.'],
            ['doacao_cidade', 'Informe a cidade do doador.'],
            ['doacao_estado', 'Informe o estado do doador.']
        ];

        camposObrigatoriosEndereco.forEach(function([id, mensagem]) {
            const campo = document.getElementById(id);
            const valor = campo.value.trim();
            if (id === 'doacao_cep' && valor.replace(/\D/g, '').length !== 8) {
                mostrarErroCampo(campo, mensagem);
            } else if (id !== 'doacao_cep' && !valor) {
                mostrarErroCampo(campo, mensagem, 'vazio');
            }
        });
    }

    const primeiroInvalido = form.querySelector('.campo-invalido');
    if (primeiroInvalido) {
        (primeiroInvalido === campoComprovante ? document.getElementById('btnAdicionarComprovante') : primeiroInvalido).focus();
        return false;
    }
    return true;
}

async function enviarCadastro(form) {
    const botaoSalvar = document.getElementById('salvar');
    botaoSalvar.disabled = true;

    try {
        const response = await fetch('../../actions/cadastro-doacao.php', {
            method: 'POST',
            body: new FormData(form)
        });

        const resultado = await response.json();

        if (resultado.success) {
            abrirModal('Doação cadastrada', resultado.message, 'OK', 'btn-primary', function() {
                window.location.href = './listagem-doacao.php';
            }, false);
            return;
        }
        abrirModal('Erro no cadastro', resultado.message, 'OK', 'btn-primary', null, false);
    } catch (error) {
        console.error('Erro ao cadastrar doação:', error);
        abrirModal('Erro no cadastro', 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
    }
    botaoSalvar.disabled = false;
}



document.addEventListener('DOMContentLoaded', async function () {

        try {
        const resposta = await fetch("../../actions/buscar-doador-input.php");
        const textoResposta = await resposta.text();

        let result;
        try {
            result = JSON.parse(textoResposta);
        } catch (e) {
            console.error("Resposta do servidor não é JSON:", textoResposta);
            abrirModal('Erro', 'Não foi possível carregar a lista de doadores. Recarregue a página.', 'OK', 'btn-primary', null, false);
            return;
        }

        console.log("Doadores:", result);

        if (!result || !Array.isArray(result.doadores)) {
            console.error("Resposta sem doadores.", result);
            abrirModal('Erro', 'Não foi possível carregar a lista de doadores. Recarregue a página.', 'OK', 'btn-primary', null, false);
            return;
        }

        listaDoadores = result.doadores;

        ativarAutocomplete(
            document.getElementById("nome_doador"),
            document.getElementById("id_doador"),
            document.getElementById("sugestoes_doadores"),
            listaDoadores,
            "id_doador"
        );

    } catch (error) {
        console.error("Erro crítico na requisição:", error);
    }
   
});



// =====================================================
// AUTOCOMPLETAR (fornecedor e projeto)
// Ao clicar no campo já mostra a lista do banco.
// Enquanto digita, a lista vai filtrando.
// Setas ↑ ↓ para navegar, Enter para escolher, Esc para fechar.
// =====================================================

function normalizarTexto(texto) {
    return String(texto || "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .trim();
}

function itemInativo(item) {
    const status = item.status_doador;
    return status !== undefined && status !== null && Number(status) === 0;
}

function perguntarAtivarDoador(doador, aoAtivar) {
    abrirModal('Doador inativo', `O doador "${doador.nome}" está inativo. Deseja ativá-lo?`, 'Sim', 'btn-primary', async function () {
        const dados = new FormData();
        dados.append('id_doador', doador.id_doador);
        dados.append('status', 1);

        try {
            const resposta = await fetch('../../actions/atualizar-status-doador.php', {
                method: 'POST',
                body: dados
            });
            const resultado = await resposta.json();

            if (resultado.sucesso) {
                doador.status_doador = 1;
                aoAtivar();
                return;
            }
            abrirModal('Erro', resultado.mensagem || 'Não foi possível ativar o doador.', 'OK', 'btn-primary', null, false);
        } catch (erro) {
            console.error('Erro ao ativar doador:', erro);
            abrirModal('Erro', 'Não foi possível conectar ao servidor. Tente novamente.', 'OK', 'btn-primary', null, false);
        }
    }, true);
}

function ativarAutocomplete(campoTexto, campoId, lista, itens, chaveId) {
    if (!campoTexto || !campoId || !lista) return;

    let encontrados = [];
    let posicao = -1;

    lista.style.cssText = "display:none; position:absolute; top:100%; left:0; right:0; z-index:50; background:#fff; border:1px solid #d1d5db; border-radius:8px; max-height:240px; overflow-y:auto; box-shadow:0 6px 16px rgba(0,0,0,.08);";

    function fechar() {
        lista.style.display = "none";
        lista.innerHTML = "";
        encontrados = [];
        posicao = -1;
    }

    function selecionar(item) {
        campoTexto.value = item.nome;
        campoId.value = item[chaveId];
        limparErroCampo(campoTexto);
        document.getElementById('formCadastro').dispatchEvent(new CustomEvent('doacao:doador-selecionado', {
            detail: item
        }));
    }

    function escolher(item) {
        fechar();
        if (itemInativo(item)) {
            campoTexto.value = '';
            campoId.value = '';
            perguntarAtivarDoador(item, function () {
                selecionar(item);
            });
            return;
        }
        selecionar(item);
    }

    function destacar() {
        Array.from(lista.children).forEach((el, i) => {
            el.style.background = i === posicao ? "#eef2ff" : "#fff";
        });
        if (lista.children[posicao]) {
            lista.children[posicao].scrollIntoView({ block: "nearest" });
        }
    }

    function mostrarSugestoes() {
        lista.innerHTML = "";
        posicao = -1;

        const texto = normalizarTexto(campoTexto.value);

        // Sem texto: mostra todos. Com texto: filtra.
        // Ordem: quem começa com o texto, depois ativos, depois nome.
        encontrados = itens
            .filter(item => !texto || normalizarTexto(item.nome).includes(texto))
            .sort((a, b) => {
                const aComeca = texto && normalizarTexto(a.nome).startsWith(texto) ? 0 : 1;
                const bComeca = texto && normalizarTexto(b.nome).startsWith(texto) ? 0 : 1;
                return (aComeca - bComeca)
                    || (itemInativo(a) - itemInativo(b))
                    || String(a.nome).localeCompare(String(b.nome));
            })
            .slice(0, 50);

        if (encontrados.length === 0) {
            const vazio = itens.length === 0
                ? "Nenhum cadastro encontrado no banco"
                : "Nenhum resultado para \"" + campoTexto.value.trim() + "\"";
            lista.innerHTML = '<div style="padding:10px 12px; color:#6b7280;">' + vazio + '</div>';
            lista.style.display = "block";
            return;
        }

        encontrados.forEach((item) => {
            const div = document.createElement("div");
            div.textContent = item.nome + (itemInativo(item) ? " (inativo)" : "");
            div.style.cssText = "padding:10px 12px; cursor:pointer;" + (itemInativo(item) ? " color:#9ca3af;" : "");

            // mousedown roda antes do blur do campo
            div.addEventListener("mousedown", function (e) {
                e.preventDefault();
                escolher(item);
            });

            lista.appendChild(div);
        });

        lista.style.display = "block";
    }

    campoTexto.addEventListener("focus", mostrarSugestoes);

    campoTexto.addEventListener("input", function () {
        campoId.value = "";
        mostrarSugestoes();
    });

    campoTexto.addEventListener("keydown", function (e) {
        if (lista.style.display === "none" || encontrados.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            posicao = (posicao + 1) % encontrados.length;
            destacar();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            posicao = posicao <= 0 ? encontrados.length - 1 : posicao - 1;
            destacar();
        } else if (e.key === "Enter") {
            e.preventDefault();
            escolher(encontrados[posicao >= 0 ? posicao : 0]);
        } else if (e.key === "Escape") {
            fechar();
        }
    });

    // Ao sair do campo: se o texto for exatamente um nome da lista, já seleciona
    campoTexto.addEventListener("blur", function () {
        if (!campoId.value && campoTexto.value.trim()) {
            const exato = itens.find(item => normalizarTexto(item.nome) === normalizarTexto(campoTexto.value));
            if (exato) {
                escolher(exato);
                return;
            } else if (!campoTexto.classList.contains('campo-invalido')) {
                mostrarErroCampo(campoTexto, 'Escolha um doador da lista.', 'aviso');
            }
        }
        fechar();
    });
}

function formularioTemDados() {
    const campos = document.querySelectorAll('#formCadastro input:not([type="hidden"]), #formCadastro select');
    return Array.from(campos).some(function(campo) {
        if (campo.type === 'file') {
            return campo.files.length > 0;
        }
        return campo.value.trim() !== '';
    });
}

function limparFormulario() {
    const form = document.getElementById('formCadastro');
    form.reset();
    form.querySelectorAll('.campo-invalido').forEach(limparErroCampo);
    document.getElementById('id_doador').value = '';
    limparComprovantes();
}

function confirmarCancelar() {
    if (!formularioTemDados()) {
        limparFormulario();
        return;
    }
    abrirModal('Cancelar cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', limparFormulario, true);
}

function confirmarVoltar(evento) {
    if (!formularioTemDados()) {
        return;
    }
    evento.preventDefault();
    const destino = evento.currentTarget.href;
    abrirModal('Voltar para a lista', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', function() {
        window.location.href = destino;
    }, true);
}
