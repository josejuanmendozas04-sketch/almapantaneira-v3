async function carregarDadosPerfil() {
    try {
        const usuario = await buscarPerfil();

        document.getElementById('nome').value = usuario.nome ?? '';
        document.getElementById('cpf').value = formatarCpfPerfil(usuario.cpf);
        document.getElementById('telefone').value = formatarTelefonePerfil(usuario.telefone);
        document.getElementById('tipo').value = usuario.tipo ?? '';
        document.getElementById('email').value = usuario.email ?? '';

        const ativo = Number(usuario.status_usuario) === 1;
        const status = document.getElementById('status_conta');
        status.textContent = ativo ? 'Ativo' : 'Inativo';
        status.className = ativo ? 'status-ativo' : 'status-inativo';

        mostrarFotoPerfil(caminhoFotoPerfil(usuario.foto));
    } catch (error) {
        console.error('Erro ao carregar perfil:', error);
    }
}

window.addEventListener('DOMContentLoaded', carregarDadosPerfil);
