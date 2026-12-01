<?php
require_once __DIR__ . '/../controller/Despesa.php';

header('Content-Type: application/json; charset=utf-8');

$id = (int) ($_GET['id'] ?? 0);

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Despesa inválida.']);
    exit;
}

$objDespesa = new Despesa();
$despesa = $objDespesa->buscar_despesa_por_id($id);

if (!$despesa) {
    echo json_encode(['success' => false, 'message' => 'Despesa não encontrada.']);
    exit;
}

echo json_encode([
    'success'      => true,
    'despesa'      => $despesa,
    'comprovantes' => $objDespesa->listarComprovantes($id)
]);
