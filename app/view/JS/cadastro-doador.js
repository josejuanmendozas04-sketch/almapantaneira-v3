document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formDoador');

    if (!history.state) {
        history.replaceState({ etapa: "tipo" }, "", window.location.pathname);
    }

    form.addEventListener('doador:tipo-selecionado', function(evento) {
        history.pushState(
            { etapa: "dados", tipo: evento.detail.tipo },
            "",
            `?etapa=dados&tipo=${evento.detail.tipo}`
        );
    });

    form.addEventListener('doador:voltou-selecao', function() {
        if (history.state && history.state.etapa === "dados") {
            history.back();
        }
    });

    form.addEventListener('doador:cadastrado', function() {
        window.location.href = './listagem-doador.php';
    });
});

window.addEventListener("popstate", (event) => {
    const state = event.state;

    if (!state || state.etapa === "tipo") {
        mostrarSelecaoDoador();
        return;
    }

    if (state.etapa === "dados") {
        mostrarFormularioDoador(state.tipo);
    }
});

function confirmarVoltar(evento) {
    if (!formDoadorTemDados()) {
        return;
    }
    evento.preventDefault();
    const destino = evento.currentTarget.href;
    abrirModal('Voltar para a lista', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', function() {
        window.location.href = destino;
    }, true);
}
