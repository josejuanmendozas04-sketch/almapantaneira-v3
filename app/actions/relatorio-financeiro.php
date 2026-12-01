<?php
require_once __DIR__ . '/../controller/Relatorio.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$objRelatorio = new Relatorio();
[$inicio, $fim] = $objRelatorio->intervalo($_GET['data_de'] ?? '', $_GET['data_ate'] ?? '');
$relatorio = $_GET['relatorio'] ?? 'periodo';
$id = (int) ($_GET['id'] ?? 0);

if (isset($_GET['lancamentos'])) {
    echo json_encode([
        'success'     => true,
        'periodo'     => ['inicio' => $inicio, 'fim' => $fim],
        'lancamentos' => $objRelatorio->lancamentos($relatorio, $_GET['lancamentos'], $inicio, $fim)
    ]);
    exit;
}

if ($relatorio === 'periodo') {
    $linhas = $objRelatorio->porPeriodo($inicio, $fim);
} elseif ($relatorio === 'projeto') {
    $linhas = $objRelatorio->porProjeto($inicio, $fim, $id);
} elseif ($relatorio === 'doador') {
    $linhas = $objRelatorio->porDoador($inicio, $fim, $id);
} elseif ($relatorio === 'fornecedor') {
    $linhas = $objRelatorio->porFornecedor($inicio, $fim, $id);
} else {
    echo json_encode(['success' => false, 'message' => 'Relatório não encontrado.']);
    exit;
}

echo json_encode([
    'success' => true,
    'periodo' => ['inicio' => $inicio, 'fim' => $fim],
    'linhas'  => $linhas
]);
