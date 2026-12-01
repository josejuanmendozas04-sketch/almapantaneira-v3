<?php
require_once __DIR__ . '/../controller/Despesa.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $objDespesa = new Despesa();

    echo json_encode([
        'success'      => true,
        'fornecedores' => $objDespesa->listarFornecedores(),
        'projetos'     => $objDespesa->listarProjetos()
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $nome                 = trim($_POST['nome'] ?? '');
    $id_categoria_despesa = (int) ($_POST['id_categoria_despesa'] ?? 0);
    $tipo_despesa         = $_POST['tipo_despesa'] ?? '';
    $id_fornecedor        = (int) ($_POST['id_fornecedor'] ?? 0);
    $id_projeto           = (int) ($_POST['id_projeto'] ?? 0);
    $valor                = str_replace(',', '.', trim($_POST['valor'] ?? ''));
    $data_vencimento      = $_POST['data_vencimento'] ?? '';
    $forma_pagamento      = $_POST['forma_pagamento'] ?? '';
    $descricao            = trim($_POST['descricao'] ?? '');

    if ($nome === '') {
        echo json_encode(['success' => false, 'message' => 'Informe o nome da despesa.']);
        exit;
    }

    if ($id_categoria_despesa <= 0) {
        echo json_encode(['success' => false, 'message' => 'Selecione a categoria da despesa.']);
        exit;
    }

    if (!in_array($tipo_despesa, ['Fixa', 'Variável'], true)) {
        echo json_encode(['success' => false, 'message' => 'Selecione se a despesa é fixa ou variável.']);
        exit;
    }

    if ($id_fornecedor <= 0) {
        echo json_encode(['success' => false, 'message' => 'Selecione um fornecedor da lista.']);
        exit;
    }

    if (mb_strlen($nome, 'UTF-8') > 100) {
        echo json_encode(['success' => false, 'message' => 'O nome pode ter no máximo 100 caracteres.']);
        exit;
    }

    if (!is_numeric($valor) || (float) $valor <= 0) {
        echo json_encode(['success' => false, 'message' => 'O valor precisa ser maior que zero.']);
        exit;
    }

    $data = DateTime::createFromFormat('Y-m-d', $data_vencimento);
    if (!$data || $data->format('Y-m-d') !== $data_vencimento) {
        echo json_encode(['success' => false, 'message' => 'Informe uma data de vencimento válida.']);
        exit;
    }

    $formasPermitidas = ['PIX', 'Boleto', 'Cartão', 'Transferência Bancária', 'Dinheiro'];
    if (!in_array($forma_pagamento, $formasPermitidas, true)) {
        echo json_encode(['success' => false, 'message' => 'Selecione uma forma de pagamento válida.']);
        exit;
    }

    if (mb_strlen($descricao, 'UTF-8') > 100) {
        echo json_encode(['success' => false, 'message' => 'A descrição pode ter no máximo 100 caracteres.']);
        exit;
    }

    $objDespesa = new Despesa();

    if (!$objDespesa->fornecedorAtivo($id_fornecedor)) {
        echo json_encode(['success' => false, 'message' => 'Selecione um fornecedor ativo da lista.']);
        exit;
    }

    if ($id_projeto > 0 && !$objDespesa->projetoAtivo($id_projeto)) {
        echo json_encode(['success' => false, 'message' => 'Selecione um projeto ativo da lista.']);
        exit;
    }

    $arquivos = [];

    if (isset($_FILES['docs']) && is_array($_FILES['docs']['name'])) {
        foreach ($_FILES['docs']['name'] as $i => $nomeArquivo) {
            if ($_FILES['docs']['error'][$i] === UPLOAD_ERR_NO_FILE) {
                continue;
            }
            $arquivos[] = [
                'name'     => $nomeArquivo,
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
        $nomeArquivoFinal = 'doc-despesa-' . uniqid('', true) . '.' . $extensao;

        if (!move_uploaded_file($arquivo['tmp_name'], $pastaDocs . $nomeArquivoFinal)) {
            foreach ($comprovantes as $salvo) {
                unlink(__DIR__ . '/../' . $salvo);
            }
            echo json_encode(['success' => false, 'message' => 'Não foi possível salvar o comprovante ' . $arquivo['name'] . '.']);
            exit;
        }

        $comprovantes[] = 'uploads/comprovantes/' . $nomeArquivoFinal;
    }

    $objDespesa->nome                 = $nome;
    $objDespesa->id_categoria_despesa = $id_categoria_despesa;
    $objDespesa->tipo_despesa         = $tipo_despesa;
    $objDespesa->id_fornecedor        = $id_fornecedor;
    $objDespesa->id_projeto           = $id_projeto > 0 ? $id_projeto : null;
    $objDespesa->valor                = $valor;
    $objDespesa->data_vencimento      = $data_vencimento;
    $objDespesa->forma_pagamento      = $forma_pagamento;
    $objDespesa->descricao            = $descricao;

    $res = $objDespesa->cadastrar();

    if ($res) {
        foreach ($comprovantes as $comprovante) {
            $objDespesa->salvarComprovante($res, $comprovante);
        }
    } else {
        foreach ($comprovantes as $comprovante) {
            unlink(__DIR__ . '/../' . $comprovante);
        }
    }

    echo json_encode([
        'success' => (bool) $res,
        'message' => $res ? 'Cadastrado com Sucesso!' : 'Não foi possível cadastrar a despesa.'
    ]);
    exit;
}