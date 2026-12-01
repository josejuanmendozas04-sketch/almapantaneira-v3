document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formCadastroFornecedor');

    form.addEventListener('fornecedor:salvo', function() {
        window.location.href = './listagem-fornecedor.php';
    });

    form.addEventListener('fornecedor:cancelar', function() {
        if (!formFornecedorTemDados()) {
            return;
        }
        abrirModal('Cancelar cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', limparFormFornecedor, true);
    });
});

function confirmarSairFornecedor(evento) {
    const url = evento.currentTarget.href;
    evento.preventDefault();
    if (!formFornecedorTemDados()) {
        window.location.href = url;
        return;
    }
    abrirModal('Sair do cadastro', 'Os dados preenchidos serão perdidos. Deseja continuar?', 'Sim', 'btn-primary', function() {
        window.location.href = url;
    }, true);
}
