document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formUsuario');

    form.addEventListener('usuario:salvo', function() {
        window.location.href = './listagem-usuario.php';
    });

    form.addEventListener('usuario:cancelar', function() {
        if (!formUsuarioTemDados()) {
            return;
        }
        abrirModal('Cancelar cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', limparFormUsuario, true);
    });
});

function confirmarSairUsuario(evento) {
    const url = evento.currentTarget.href;
    evento.preventDefault();
    if (!formUsuarioTemDados()) {
        window.location.href = url;
        return;
    }
    abrirModal('Sair do cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', function() {
        window.location.href = url;
    }, true);
}
