<?php
session_start();

require_once __DIR__ . '/../controller/Despesa.php';

header('Content-Type: application/json; charset=utf-8');

$idUsuario = (int) ($_SESSION['usuario_id'] ?? 0);

if ($idUsuario <= 0) {
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$objDespesa = new Despesa();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $idDespesa = (int) ($_GET['id'] ?? 0);

    echo json_encode([
        'success'      => $idDespesa > 0,
        'comprovantes' => $idDespesa > 0 ? $objDespesa->listarComprovantes($idDespesa) : []
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$idDespesa = (int) ($_POST['id_despesa'] ?? 0);
$acao = $_POST['acao'] ?? '';

if ($idDespesa <= 0) {
    echo json_encode(['success' => false, 'message' => 'Despesa não encontrada.']);
    exit;
}

if ($acao === 'confirmar') {
    $dataPagamento = $_POST['data_pagamento'] ?? '';
    $valorPago = str_replace(',', '.', trim($_POST['valor_pago'] ?? ''));

    $data = DateTime::createFromFormat('Y-m-d', $dataPagamento);
    if (!$data || $data->format('Y-m-d') !== $dataPagamento) {
        echo json_encode(['success' => false, 'message' => 'Informe uma data de pagamento válida.']);
        exit;
    }

    if ($dataPagamento > $objDespesa->dataHoje()) {
        echo json_encode(['success' => false, 'message' => 'A data do pagamento não pode ser no futuro.']);
        exit;
    }

    if (!is_numeric($valorPago) || (float) $valorPago <= 0 || (float) $valorPago > 99999999.99) {
        echo json_encode(['success' => false, 'message' => 'Informe um valor pago maior que zero.']);
        exit;
    }

    $res = $objDespesa->confirmarPagamento($idDespesa, $dataPagamento, $valorPago, $idUsuario);
    echo json_encode([
        'success' => $res,
        'message' => $res ? 'Pagamento confirmado com sucesso.' : 'Não foi possível confirmar. A despesa pode já estar paga ou inativa.'
    ]);
    exit;
}

if ($acao === 'desfazer') {
    $res = $objDespesa->desfazerPagamento($idDespesa);
    echo json_encode([
        'success' => $res,
        'message' => $res ? 'Pagamento desfeito. A despesa voltou para a pagar.' : 'Não foi possível desfazer. A despesa pode já estar a pagar ou inativa.'
    ]);
    exit;
}

echo json_encode(['success' => false, 'message' => 'Ação inválida.']);
