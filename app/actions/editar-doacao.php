<?php
require '../controller/Doacao.php';
require '../controller/TipoDoacao.php';
header('Content-Type: application/json');

if (isset($_GET['id'])) {

    $objDoacao = new Doacao();
    $dados = $objDoacao->buscarDoacaoPorId($_GET['id']);

    if ($dados == false) {
        echo json_encode([
            'success' => false,
            'message' => 'Doação inexistente.'
        ]);
        exit;
    }

    echo json_encode([
        'success' => true,
        'data' => $dados,
        'comprovantes' => $objDoacao->listarComprovantes($dados['id_doacao'])
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $idDoacao = intval($_POST['id_doacao'] ?? 0);

    $objDoacao = new Doacao();
    $atual = $idDoacao > 0 ? $objDoacao->buscarDoacaoPorId($idDoacao) : false;

    if (!$atual) {
        echo json_encode([
            'success' => false,
            'message' => 'Doação inexistente.'
        ]);
        exit;
    }

    $idProjeto = intval($_POST['id_projeto'] ?? 0);
    $tipo = trim($_POST['tipo'] ?? '');
    $descricao = trim($_POST['descricao'] ?? '');
    $valor = str_replace(',', '.', trim($_POST['valor'] ?? ''));
    $formaPagamento = $_POST['forma_pagamento'] ?? '';
    $dataDoacao = $_POST['data_doacao'] ?? '';

    if (!is_numeric($valor) || (float)$valor <= 0) {
        echo json_encode([
            'success' => false,
            'message' => 'O valor da doação precisa ser maior que zero.'
        ]);
        exit;
    }

    $objTipoDoacao = new TipoDoacao();
    if ($tipo === '' || ($tipo !== $atual['tipo'] && !$objTipoDoacao->existe($tipo))) {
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

    if (strlen($descricao) > 255) {
        echo json_encode([
            'success' => false,
            'message' => 'A descrição pode ter no máximo 255 caracteres.'
        ]);
        exit;
    }

    $salvos = $objDoacao->listarComprovantes($idDoacao);
    $idsRemover = array_map('intval', (array)($_POST['remover_comprovantes'] ?? []));
    $remover = array_values(array_filter($salvos, fn($item) => in_array((int)$item['id_comprovante'], $idsRemover, true)));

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

    $total = count($salvos) - count($remover) + count($arquivos);

    if ($total === 0) {
        echo json_encode(['success' => false, 'message' => 'A doação precisa de pelo menos um comprovante.']);
        exit;
    }

    if ($total > 10) {
        echo json_encode(['success' => false, 'message' => 'Mantenha no máximo 10 comprovantes.']);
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

    $novos = [];

    foreach ($arquivos as $arquivo) {
        $extensao = strtolower(pathinfo($arquivo['name'], PATHINFO_EXTENSION));
        $nomeArquivoFinal = 'doc-doacao-' . uniqid('', true) . '.' . $extensao;

        if (!move_uploaded_file($arquivo['tmp_name'], $pastaDocs . $nomeArquivoFinal)) {
            foreach ($novos as $salvo) {
                unlink(__DIR__ . '/../' . $salvo);
            }
            echo json_encode(['success' => false, 'message' => 'Não foi possível salvar o comprovante ' . $arquivo['name'] . '.']);
            exit;
        }

        $novos[] = 'uploads/comprovantes/' . $nomeArquivoFinal;
    }

    $objDoacao->id_doacao       = $idDoacao;
    $objDoacao->tipo            = $tipo;
    $objDoacao->descricao       = $descricao;
    $objDoacao->valor           = $valor;
    $objDoacao->forma_pagamento = $formaPagamento;
    $objDoacao->data_doacao     = $dataDoacao;
    $objDoacao->id_projeto      = $idProjeto > 0 ? $idProjeto : null;

    try {
        $res = $objDoacao->editar();
    } catch (Exception $erro) {
        $res = false;
    }

    if ($res) {
        foreach ($novos as $comprovante) {
            $objDoacao->salvarComprovante($idDoacao, $comprovante);
        }
        foreach ($remover as $item) {
            if ($objDoacao->removerComprovante($item['id_comprovante'])) {
                $caminho = __DIR__ . '/../' . $item['arquivo'];
                if (is_file($caminho)) {
                    unlink($caminho);
                }
            }
        }
    } else {
        foreach ($novos as $comprovante) {
            unlink(__DIR__ . '/../' . $comprovante);
        }
    }

    echo json_encode([
        'success' => $res,
        'message' => $res ? 'Doação editada com sucesso!' : 'Erro ao salvar a doação no banco de dados.'
    ]);
    exit;
}

echo json_encode([
    'success' => false,
    'message' => 'Método de requisição inválido.'
]);
