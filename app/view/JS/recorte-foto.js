const TAMANHO_AREA_RECORTE = 260;
const TAMANHO_FOTO_FINAL = 400;

const recorteFoto = {
    imagem: null,
    escalaBase: 1,
    zoom: 1,
    x: 0,
    y: 0,
    arrastando: false,
    inicioX: 0,
    inicioY: 0,
    aoConfirmar: null,
    url: null
};

function escalaRecorte() {
    return recorteFoto.escalaBase * recorteFoto.zoom;
}

function limitarPosicaoRecorte() {
    const escala = escalaRecorte();
    const largura = recorteFoto.imagem.naturalWidth * escala;
    const altura = recorteFoto.imagem.naturalHeight * escala;
    recorteFoto.x = Math.min(0, Math.max(TAMANHO_AREA_RECORTE - largura, recorteFoto.x));
    recorteFoto.y = Math.min(0, Math.max(TAMANHO_AREA_RECORTE - altura, recorteFoto.y));
}

function desenharRecorte() {
    limitarPosicaoRecorte();
    const escala = escalaRecorte();
    const imagem = recorteFoto.imagem;
    imagem.style.width = (imagem.naturalWidth * escala) + 'px';
    imagem.style.height = (imagem.naturalHeight * escala) + 'px';
    imagem.style.transform = `translate(${recorteFoto.x}px, ${recorteFoto.y}px)`;
}

function alterarZoomRecorte(novoZoom) {
    const centro = TAMANHO_AREA_RECORTE / 2;
    const escalaAntiga = escalaRecorte();
    const pontoX = (centro - recorteFoto.x) / escalaAntiga;
    const pontoY = (centro - recorteFoto.y) / escalaAntiga;
    recorteFoto.zoom = novoZoom;
    const escalaNova = escalaRecorte();
    recorteFoto.x = centro - pontoX * escalaNova;
    recorteFoto.y = centro - pontoY * escalaNova;
    desenharRecorte();
}

function fecharRecorteFoto() {
    document.getElementById('modalRecorteFoto').classList.add('oculta');
    if (recorteFoto.url) {
        URL.revokeObjectURL(recorteFoto.url);
        recorteFoto.url = null;
    }
    recorteFoto.aoConfirmar = null;
}

function abrirRecorteFoto(arquivo, aoConfirmar) {
    const imagem = document.getElementById('imagemRecorte');
    const zoom = document.getElementById('zoomRecorte');

    recorteFoto.imagem = imagem;
    recorteFoto.aoConfirmar = aoConfirmar;
    recorteFoto.url = URL.createObjectURL(arquivo);

    imagem.onload = function () {
        recorteFoto.escalaBase = Math.max(TAMANHO_AREA_RECORTE / imagem.naturalWidth, TAMANHO_AREA_RECORTE / imagem.naturalHeight);
        recorteFoto.zoom = 1;
        zoom.value = 1;
        const escala = escalaRecorte();
        recorteFoto.x = (TAMANHO_AREA_RECORTE - imagem.naturalWidth * escala) / 2;
        recorteFoto.y = (TAMANHO_AREA_RECORTE - imagem.naturalHeight * escala) / 2;
        desenharRecorte();
        document.getElementById('modalRecorteFoto').classList.remove('oculta');
    };
    imagem.onerror = function () {
        fecharRecorteFoto();
        abrirModal('Foto inválida', 'Não foi possível abrir esta imagem. Escolha outra.', 'OK', 'btn-primary', null, false);
    };
    imagem.src = recorteFoto.url;
}

function confirmarRecorteFoto() {
    const escala = escalaRecorte();
    const canvas = document.createElement('canvas');
    canvas.width = TAMANHO_FOTO_FINAL;
    canvas.height = TAMANHO_FOTO_FINAL;
    const contexto = canvas.getContext('2d');
    contexto.fillStyle = '#ffffff';
    contexto.fillRect(0, 0, TAMANHO_FOTO_FINAL, TAMANHO_FOTO_FINAL);
    contexto.drawImage(
        recorteFoto.imagem,
        -recorteFoto.x / escala,
        -recorteFoto.y / escala,
        TAMANHO_AREA_RECORTE / escala,
        TAMANHO_AREA_RECORTE / escala,
        0,
        0,
        TAMANHO_FOTO_FINAL,
        TAMANHO_FOTO_FINAL
    );

    const aoConfirmar = recorteFoto.aoConfirmar;
    canvas.toBlob(function (blob) {
        fecharRecorteFoto();
        if (blob && aoConfirmar) {
            aoConfirmar(blob);
        }
    }, 'image/jpeg', 0.9);
}

document.addEventListener('DOMContentLoaded', function () {
    const area = document.getElementById('areaRecorte');
    if (!area) {
        return;
    }

    area.addEventListener('pointerdown', function (evento) {
        recorteFoto.arrastando = true;
        recorteFoto.inicioX = evento.clientX - recorteFoto.x;
        recorteFoto.inicioY = evento.clientY - recorteFoto.y;
        area.setPointerCapture(evento.pointerId);
        area.classList.add('arrastando');
    });

    area.addEventListener('pointermove', function (evento) {
        if (!recorteFoto.arrastando) return;
        recorteFoto.x = evento.clientX - recorteFoto.inicioX;
        recorteFoto.y = evento.clientY - recorteFoto.inicioY;
        desenharRecorte();
    });

    ['pointerup', 'pointercancel'].forEach(function (tipo) {
        area.addEventListener(tipo, function () {
            recorteFoto.arrastando = false;
            area.classList.remove('arrastando');
        });
    });

    area.addEventListener('wheel', function (evento) {
        evento.preventDefault();
        const zoom = document.getElementById('zoomRecorte');
        const novo = Math.min(Number(zoom.max), Math.max(Number(zoom.min), recorteFoto.zoom - evento.deltaY * 0.002));
        zoom.value = novo;
        alterarZoomRecorte(novo);
    }, { passive: false });

    document.getElementById('zoomRecorte').addEventListener('input', function () {
        alterarZoomRecorte(Number(this.value));
    });

    document.getElementById('btnConfirmarRecorte').addEventListener('click', confirmarRecorteFoto);
    document.getElementById('btnCancelarRecorte').addEventListener('click', fecharRecorteFoto);
    document.getElementById('btnFecharRecorte').addEventListener('click', fecharRecorteFoto);
});
