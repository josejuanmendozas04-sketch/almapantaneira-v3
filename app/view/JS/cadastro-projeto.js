document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formCadastroProjeto');

    form.addEventListener('projeto:salvo', function() {
        window.location.href = 'listagem-projeto.php';
    });

    form.addEventListener('projeto:cancelar', function() {
        if (!formProjetoTemDados()) {
            return;
        }
        abrirModal('Cancelar cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', limparFormProjeto, true);
    });
});
