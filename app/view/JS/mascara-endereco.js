document.addEventListener('DOMContentLoaded', () => {
    const campoCep = document.getElementById('cep');
    const campoLogradouro = document.getElementById('logradouro');
    const campoBairro = document.getElementById('bairro');
    const campoCidade = document.getElementById('cidade');
    const campoEstado = document.getElementById('estado');

    function avisarCep(mensagem) {
        if (typeof mostrarErroCampo === 'function') {
            mostrarErroCampo(campoCep, mensagem);
        } else {
            alert(mensagem);
        }
    }

    function limpaFormularioCep() {
        campoLogradouro.value = '';
        campoBairro.value = '';
        campoCidade.value = '';
        campoEstado.value = '';
    }

    campoCep.addEventListener('change', async () => {
        const cep = campoCep.value.replace(/\D/g, '');

        // console.log(cep)

        if (cep.length === 8) {
            campoLogradouro.value = 'Buscando...';

            try {
                const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);                
                const dados = await resposta.json();

                if (dados.erro) {
                    limpaFormularioCep();
                    avisarCep('CEP não encontrado. Confira o número.');
                    return;
                }

                campoLogradouro.value = dados.logradouro || '';
                campoBairro.value = dados.bairro || '';
                campoCidade.value = dados.localidade || '';
                campoEstado.value = dados.estado || '';
                [campoLogradouro, campoBairro, campoCidade, campoEstado].forEach((campo) => {
                    campo.dispatchEvent(new Event('input', { bubbles: true }));
                });

            } catch (erro) {
                limpaFormularioCep();
                avisarCep('Erro ao consultar o CEP.');
            }
        } else if (cep.length > 0) {
            limpaFormularioCep();
            avisarCep('Formato de CEP inválido.');
        }
    });
}); 