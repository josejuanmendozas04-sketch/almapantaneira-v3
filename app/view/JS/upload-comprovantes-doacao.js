const TAMANHO_MAXIMO_COMPROVANTE = 5 * 1024 * 1024;
const LIMITE_COMPROVANTES = 10;

const arquivoInput = document.getElementById('doc');
const seletorComprovante = document.getElementById('seletorComprovante');
const btnAdicionarComprovante = document.getElementById('btnAdicionarComprovante');
const tabelaComprovantes = document.getElementById('tabelaComprovantes');
const listaComprovantes = document.getElementById('listaComprovantes');
const modalVisualizar = document.getElementById('modalVisualizarComprovante');
const conteudoVisualizar = document.getElementById('conteudoVisualizarComprovante');

let comprovantes = [];

function sincronizarInputComprovantes() {
    const transferencia = new DataTransfer();
    comprovantes.forEach(item => transferencia.items.add(item.arquivo));
    arquivoInput.files = transferencia.files;
}

function renderizarComprovantes() {
    listaComprovantes.innerHTML = '';

    comprovantes.forEach((item, indice) => {
        const linha = document.createElement('tr');

        const celulaNome = document.createElement('td');
        const btnNome = document.createElement('button');
        btnNome.type = 'button';
        btnNome.className = 'nome-comprovante';
        btnNome.title = 'Visualizar';
        btnNome.textContent = item.arquivo.name;
        btnNome.addEventListener('click', () => visualizarComprovante(item));
        celulaNome.appendChild(btnNome);

        const celulaAcao = document.createElement('td');
        const acoes = document.createElement('div');
        acoes.className = 'table-actions-cell';

        const btnVisualizar = document.createElement('button');
        btnVisualizar.type = 'button';
        btnVisualizar.title = 'Visualizar';
        btnVisualizar.setAttribute('aria-label', 'Visualizar ' + item.arquivo.name);
        btnVisualizar.innerHTML = '<i class="bi bi-search"></i>';
        btnVisualizar.addEventListener('click', () => visualizarComprovante(item));

        const btnRemover = document.createElement('button');
        btnRemover.type = 'button';
        btnRemover.title = 'Remover';
        btnRemover.setAttribute('aria-label', 'Remover ' + item.arquivo.name);
        btnRemover.innerHTML = '<i class="bi bi-trash"></i>';
        btnRemover.addEventListener('click', () => removerComprovante(indice));

        acoes.append(btnVisualizar, btnRemover);
        celulaAcao.appendChild(acoes);
        linha.append(celulaNome, celulaAcao);
        listaComprovantes.appendChild(linha);
    });

    tabelaComprovantes.hidden = comprovantes.length === 0;
}

function adicionarComprovantes(arquivos) {
    const recusados = [];

    Array.from(arquivos).forEach(arquivo => {
        if (comprovantes.length >= LIMITE_COMPROVANTES) {
            recusados.push(`${arquivo.name}: limite de ${LIMITE_COMPROVANTES} comprovantes.`);
            return;
        }
        if (!/\.(pdf|jpe?g|png)$/i.test(arquivo.name)) {
            recusados.push(`${arquivo.name}: formato inválido. Envie PDF, JPG ou PNG.`);
            return;
        }
        if (arquivo.size > TAMANHO_MAXIMO_COMPROVANTE) {
            recusados.push(`${arquivo.name}: tem mais de 5MB.`);
            return;
        }
        if (comprovantes.some(item => item.arquivo.name === arquivo.name && item.arquivo.size === arquivo.size)) {
            recusados.push(`${arquivo.name}: já está na lista.`);
            return;
        }
        comprovantes.push({ arquivo, url: URL.createObjectURL(arquivo) });
    });

    sincronizarInputComprovantes();
    renderizarComprovantes();

    if (comprovantes.length > 0) {
        limparErroCampo(arquivoInput);
    }

    if (recusados.length) {
        abrirModal('Comprovante não adicionado', recusados.join('\n'), 'OK', 'btn-primary', null, false);
    }
}

function removerComprovante(indice) {
    URL.revokeObjectURL(comprovantes[indice].url);
    comprovantes.splice(indice, 1);
    sincronizarInputComprovantes();
    renderizarComprovantes();
}

function limparComprovantes() {
    comprovantes.forEach(item => URL.revokeObjectURL(item.url));
    comprovantes = [];
    sincronizarInputComprovantes();
    renderizarComprovantes();
}

function visualizarComprovante(item) {
    conteudoVisualizar.innerHTML = '';
    document.getElementById('tituloVisualizarComprovante').textContent = item.arquivo.name;

    const ehImagem = item.arquivo.type.startsWith('image/');
    document.getElementById('caixaVisualizarComprovante').className = 'modal-content ' + (ehImagem ? 'modal-imagem' : 'modal-grande');

    if (ehImagem) {
        const imagem = document.createElement('img');
        imagem.src = item.url;
        imagem.alt = item.arquivo.name;
        conteudoVisualizar.appendChild(imagem);
    } else {
        const quadro = document.createElement('iframe');
        quadro.src = item.url;
        quadro.title = item.arquivo.name;
        conteudoVisualizar.appendChild(quadro);
    }

    modalVisualizar.classList.remove('oculta');
}

function fecharVisualizarComprovante() {
    modalVisualizar.classList.add('oculta');
    conteudoVisualizar.innerHTML = '';
}

btnAdicionarComprovante.addEventListener('click', () => seletorComprovante.click());

seletorComprovante.addEventListener('change', function () {
    adicionarComprovantes(this.files);
    this.value = '';
});

document.getElementById('btnFecharVisualizarComprovante').addEventListener('click', fecharVisualizarComprovante);

modalVisualizar.addEventListener('click', function (evento) {
    if (evento.target === modalVisualizar) {
        fecharVisualizarComprovante();
    }
});
