document.addEventListener('DOMContentLoaded', function () {
    const campoCnpj = document.getElementById('cpf_cnpj');
    if (!campoCnpj) {
        return;
    }

    const formulario = campoCnpj.form;
    if (!formulario) {
        return;
    }

    const status = document.createElement('small');
    status.className = 'cnpj-consulta-status';
    status.setAttribute('aria-live', 'polite');
    status.style.display = 'block';
    campoCnpj.parentElement.appendChild(status);

    let controllerAtual = null;

    campoCnpj.addEventListener('input', function () {
        if (controllerAtual) {
            controllerAtual.abort();
            controllerAtual = null;
        }
        status.textContent = '';
    });

    campoCnpj.addEventListener('blur', async function () {
        const cnpj = campoCnpj.value.replace(/\D/g, '');
        if (campoCnpj.dataset.documento !== 'cnpj' || cnpj.length !== 14 || !validarCNPJ(cnpj)) {
            return;
        }

        if (controllerAtual) {
            controllerAtual.abort();
        }
        controllerAtual = new AbortController();
        const controller = controllerAtual;
        status.textContent = 'Consultando CNPJ...';
        status.style.color = '';

        try {
            const resposta = await fetch(`https://api.opencnpj.org/${cnpj}`, {
                signal: controller.signal
            });
            if (!resposta.ok) {
                throw new Error(`Consulta OpenCNPJ falhou (HTTP ${resposta.status}).`);
            }

            const dados = await resposta.json();
            if (campoCnpj.value.replace(/\D/g, '') !== cnpj) {
                return;
            }

            const telefone = (dados.telefones || []).find(function (item) {
                return item && !item.is_fax && (item.ddd || item.numero);
            });
            const logradouro = [dados.tipo_logradouro, dados.logradouro]
                .filter(Boolean)
                .join(' ');

            const valores = {
                nome_fornecedor: dados.nome_fantasia || dados.razao_social,
                nome_fantasia: dados.nome_fantasia || dados.razao_social,
                razao_social: dados.razao_social,
                telefone: telefone ? `${telefone.ddd || ''}${telefone.numero || ''}` : '',
                email: dados.email,
                cep: dados.cep,
                logradouro: logradouro,
                numero: dados.numero,
                complemento: dados.complemento,
                bairro: dados.bairro,
                cidade: dados.municipio,
                estado: dados.uf
            };

            let preenchidos = 0;
            Object.entries(valores).forEach(function ([id, valor]) {
                const campo = formulario.querySelector(`#${id}`);
                if (!campo || !valor) {
                    return;
                }

                campo.value = valor;
                if (id !== 'numero') {
                    campo.dispatchEvent(new Event('input', { bubbles: true }));
                } else if (typeof limparErroCampo === 'function') {
                    limparErroCampo(campo);
                }
                campo.dispatchEvent(new Event('change', { bubbles: true }));
                preenchidos++;
            });

            if (preenchidos === 0) {
                status.textContent = 'CNPJ encontrado, mas a API não retornou dados para preencher.';
                status.style.color = '#a15c00';
                return;
            }

            status.textContent = 'Dados do CNPJ preenchidos. Confira as informações antes de salvar.';
            status.style.color = '#267346';
        } catch (erro) {
            if (erro.name === 'AbortError') {
                return;
            }
            console.error('Erro ao consultar CNPJ na OpenCNPJ:', erro);
            status.textContent = 'Não foi possível consultar este CNPJ. Você pode preencher os dados manualmente.';
            status.style.color = '#b42318';
        }
    });
});
