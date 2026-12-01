let acaoConfirmarModal = null;
let acaoCancelarModal = null;

function abrirModal(titulo, texto, textoBotao, classeBotao, aoConfirmar, comCancelar, aoCancelar) {
    const btnConfirmar = document.getElementById('btnModalConfirmar');
    document.getElementById('modalConfirmacaoTitulo').innerText = titulo;
    document.getElementById('modalConfirmacaoTexto').innerText = texto;
    btnConfirmar.innerText = textoBotao;
    btnConfirmar.className = classeBotao;
    document.getElementById('btnModalCancelar').style.display = comCancelar ? '' : 'none';
    document.getElementById('btnFecharModalConfirmacao').style.display = comCancelar ? '' : 'none';
    acaoConfirmarModal = aoConfirmar;
    acaoCancelarModal = aoCancelar || null;
    document.getElementById('modalConfirmacao').classList.remove('oculta');
    btnConfirmar.focus();
}

function fecharModal() {
    document.getElementById('modalConfirmacao').classList.add('oculta');
    acaoConfirmarModal = null;
    acaoCancelarModal = null;
}

function cancelarModal() {
    const acao = acaoCancelarModal;
    fecharModal();
    if (acao) {
        acao();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('btnModalConfirmar').addEventListener('click', function() {
        const acao = acaoConfirmarModal;
        fecharModal();
        if (acao) {
            acao();
        }
    });
    document.getElementById('btnModalCancelar').addEventListener('click', cancelarModal);
    document.getElementById('btnFecharModalConfirmacao').addEventListener('click', cancelarModal);
});
