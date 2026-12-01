function formatarCpfPerfil(valor) {
    const limpo = String(valor ?? '').replace(/\D/g, '');
    if (limpo.length !== 11) return limpo;
    return limpo.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}

function formatarTelefonePerfil(valor) {
    const limpo = String(valor ?? '').replace(/\D/g, '');
    if (limpo.length === 11) return limpo.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    if (limpo.length === 10) return limpo.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
    return limpo;
}

function caminhoFotoPerfil(foto) {
    if (!foto) return '';
    return foto.startsWith('/') ? foto : '../../' + foto;
}

function mostrarFotoPerfil(src) {
    const fotoPerfil = document.getElementById('fotoPerfil');
    const iconePerfil = document.getElementById('iconePerfil');

    if (src) {
        fotoPerfil.src = src;
        fotoPerfil.style.display = 'block';
        iconePerfil.style.display = 'none';
        fotoPerfil.onerror = function () {
            fotoPerfil.style.display = 'none';
            iconePerfil.style.display = 'block';
        };
    } else {
        fotoPerfil.removeAttribute('src');
        fotoPerfil.style.display = 'none';
        iconePerfil.style.display = 'block';
    }
}

async function buscarPerfil() {
    const resposta = await fetch('../../actions/carregar-perfil.php');
    const resultado = await resposta.json();

    if (resultado.status !== 200) {
        throw new Error(resultado.msg || 'Erro ao carregar o perfil.');
    }

    return resultado.data;
}
