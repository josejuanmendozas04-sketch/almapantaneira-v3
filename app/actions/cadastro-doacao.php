<?php

require '../controller/Doacao.php';
require '../controller/TipoDoacao.php';
require_once __DIR__ . '/../controller/Doador.php';
require_once __DIR__ . '/../controller/Endereco.php';

header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] === 'POST') {
    
    // 1. Recebe os dados enviados via FormData do formulário
    $cpf_cnpj        = $_POST['cpf_cnpj'] ?? '';
    $nomeDoador      = $_POST['nome_doador'] ?? '';
    $idDoador        = $_POST['id_doador'] ?? '';
    $tipo            = $_POST['tipo'] ?? '';
    $idProjeto       = $_POST['id_projeto'] ?? '';
    $descricao       = $_POST['descricao'] ?? '';
    $valor           = $_POST['valor'] ?? '';
    $formaPagamento  = $_POST['forma_pagamento'] ?? '';
    $dataDoacao      = $_POST['data_doacao'] ?? '';

    if (intval($idDoador) <= 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Escolha um doador da lista.'
        ]);
        exit;
    }

    $valor = str_replace(',', '.', trim($valor));
    if (!is_numeric($valor) || (float)$valor <= 0) {
        echo json_encode([
            'success' => false,
            'message' => 'O valor da doação precisa ser maior que zero.'
        ]);
        exit;
    }

    $objDoador = new Doador();
    $dadosDoador = $objDoador->buscar_doador_com_endereco((int) $idDoador);
    if (!$dadosDoador) {
        echo json_encode(['success' => false, 'message' => 'O doador selecionado não foi encontrado.']);
        exit;
    }

    $enderecoExistenteCompleto = strlen(preg_replace('/\D/', '', $dadosDoador['cep'] ?? '')) === 8
        && trim($dadosDoador['logradouro'] ?? '') !== ''
        && trim((string) ($dadosDoador['numero'] ?? '')) !== ''
        && trim($dadosDoador['bairro'] ?? '') !== ''
        && trim($dadosDoador['cidade'] ?? '') !== ''
        && trim($dadosDoador['estado'] ?? '') !== '';
    $enderecoParaSalvar = null;

    if ((float) $valor >= 1000 && !$enderecoExistenteCompleto) {
        $enderecoParaSalvar = [
            'cep' => preg_replace('/\D/', '', $_POST['endereco_cep'] ?? ''),
            'logradouro' => trim($_POST['endereco_logradouro'] ?? ''),
            'numero' => trim($_POST['endereco_numero'] ?? ''),
            'complemento' => trim($_POST['endereco_complemento'] ?? ''),
            'bairro' => trim($_POST['endereco_bairro'] ?? ''),
            'cidade' => trim($_POST['endereco_cidade'] ?? ''),
            'estado' => trim($_POST['endereco_estado'] ?? '')
        ];

        if (strlen($enderecoParaSalvar['cep']) !== 8) {
            echo json_encode(['success' => false, 'message' => 'Informe um CEP válido para doações a partir de R$ 1.000,00.']);
            exit;
        }

        foreach (['logradouro', 'numero', 'bairro', 'cidade', 'estado'] as $campo) {
            if ($enderecoParaSalvar[$campo] === '') {
                echo json_encode(['success' => false, 'message' => 'Informe o endereço completo do doador para esta doação.']);
                exit;
            }
        }
    }

    // 2. Validação de segurança dos campos obrigatórios
    if (empty($valor) || empty($formaPagamento)) {
        echo json_encode([
            'success' => false,
            'message' => 'Preencha todos os campos obrigatórios do projeto e da doação.'
        ]);
        exit;
    }

    $idProjeto = intval($idProjeto) > 0 ? intval($idProjeto) : null;

    $tipo = trim($tipo);
    $objTipoDoacao = new TipoDoacao();
    if ($tipo === '' || !$objTipoDoacao->existe($tipo)) {
        echo json_encode([
            'success' => false,
            'message' => 'Selecione um tipo de doação válido.'
        ]);
        exit;
    }

    $formasPermitidas = ['Transferência Bancária', 'PIX', 'Dinheiro', 'Cartão'];
    if (!in_array($formaPagamento, $formasPermitidas, true)) {
        echo json_encode([
            'success' => false,
            'message' => 'Selecione uma forma de recibo válida.'
        ]);
        exit;
    }

    $data = DateTime::createFromFormat('Y-m-d', $dataDoacao);
    if (!$data || $data->format('Y-m-d') !== $dataDoacao) {
        echo json_encode([
            'success' => false,
            'message' => 'Informe uma data da doação válida.'
        ]);
        exit;
    }

    $descricao = trim($descricao);
    if (strlen($descricao) > 255) {
        echo json_encode([
            'success' => false,
            'message' => 'A descrição pode ter no máximo 255 caracteres.'
        ]);
        exit;
    }

    $arquivos = [];

    if (isset($_FILES['docs']) && is_array($_FILES['docs']['name'])) {
        foreach ($_FILES['docs']['name'] as $i => $nome) {
            if ($_FILES['docs']['error'][$i] === UPLOAD_ERR_NO_FILE) {
                continue;
            }
            $arquivos[] = [
                'name'     => $nome,
                'tmp_name' => $_FILES['docs']['tmp_name'][$i],
                'size'     => $_FILES['docs']['size'][$i],
                'error'    => $_FILES['docs']['error'][$i]
            ];
        }
    }

    if (count($arquivos) === 0) {
        echo json_encode(['success' => false, 'message' => 'Adicione pelo menos um comprovante.']);
        exit;
    }

    if (count($arquivos) > 10) {
        echo json_encode(['success' => false, 'message' => 'Envie no máximo 10 comprovantes.']);
        exit;
    }

    foreach ($arquivos as $arquivo) {
        if ($arquivo['error'] === UPLOAD_ERR_INI_SIZE || $arquivo['size'] > 5 * 1024 * 1024) {
            echo json_encode(['success' => false, 'message' => 'O comprovante ' . $arquivo['name'] . ' tem mais de 5MB.']);
            exit;
        }

        if ($arquivo['error'] !== UPLOAD_ERR_OK) {
            echo json_encode(['success' => false, 'message' => 'Falha ao enviar o comprovante ' . $arquivo['name'] . '.']);
            exit;
        }

        $extensao = strtolower(pathinfo($arquivo['name'], PATHINFO_EXTENSION));

        if (!in_array($extensao, ['pdf', 'jpg', 'jpeg', 'png'], true)) {
            echo json_encode(['success' => false, 'message' => 'Formato inválido em ' . $arquivo['name'] . '. Envie PDF, JPG ou PNG.']);
            exit;
        }
    }

    $pastaDocs = __DIR__ . '/../uploads/comprovantes/';

    if (!is_dir($pastaDocs)) {
        mkdir($pastaDocs, 0755, true);
    }

    $comprovantes = [];

    foreach ($arquivos as $arquivo) {
        $extensao = strtolower(pathinfo($arquivo['name'], PATHINFO_EXTENSION));
        $nomeArquivoFinal = 'doc-doacao-' . uniqid('', true) . '.' . $extensao;

        if (!move_uploaded_file($arquivo['tmp_name'], $pastaDocs . $nomeArquivoFinal)) {
            foreach ($comprovantes as $salvo) {
                unlink(__DIR__ . '/../' . $salvo);
            }
            echo json_encode(['success' => false, 'message' => 'Não foi possível salvar o comprovante ' . $arquivo['name'] . '.']);
            exit;
        }

        $comprovantes[] = 'uploads/comprovantes/' . $nomeArquivoFinal;
    }

    if ($enderecoParaSalvar !== null) {
        $endereco = new Endereco();
        $endereco->cep = $enderecoParaSalvar['cep'];
        $endereco->logradouro = $enderecoParaSalvar['logradouro'];
        $endereco->numero = $enderecoParaSalvar['numero'];
        $endereco->complemento = $enderecoParaSalvar['complemento'];
        $endereco->bairro = $enderecoParaSalvar['bairro'];
        $endereco->cidade = $enderecoParaSalvar['cidade'];
        $endereco->estado = $enderecoParaSalvar['estado'];
        $idEndereco = $endereco->cadastrar();

        if (!$idEndereco || !$objDoador->atualizarEndereco((int) $idDoador, (int) $idEndereco)) {
            foreach ($comprovantes as $salvo) {
                unlink(__DIR__ . '/../' . $salvo);
            }
            echo json_encode(['success' => false, 'message' => 'Não foi possível salvar o endereço do doador.']);
            exit;
        }
    }

    // 4. Instancia e cadastra a Doação
    $objDoacao = new Doacao();
    $objDoacao->id_doador       = intval($idDoador);
    $objDoacao->tipo            = $tipo;
    $objDoacao->id_projeto      = $idProjeto;
    $objDoacao->descricao       = $descricao;
    $objDoacao->valor           = $valor;
    $objDoacao->forma_pagamento = $formaPagamento;
    $objDoacao->data_doacao     = $dataDoacao;

    // print_r($objDoacao);
    // exit;
    $res = $objDoacao->cadastrar();

    if ($res) {
        foreach ($comprovantes as $comprovante) {
            $objDoacao->salvarComprovante($res, $comprovante);
        }
    } else {
        foreach ($comprovantes as $comprovante) {
            unlink(__DIR__ . '/../' . $comprovante);
        }
    }

       if ($res) {
        echo json_encode([
            'success' => true,
            'message' => 'Doação cadastrada com sucesso!'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Erro ao registrar a doação no banco de dados.'
        ]);
    }
    exit;
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Método de requisição inválido.'
    ]);
    exit;
}