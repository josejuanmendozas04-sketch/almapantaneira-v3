<?php
require_once __DIR__ . '/../controller/Dashboard.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$objDashboard = new Dashboard();

echo json_encode(['success' => true, 'data' => $objDashboard->dados([
    'periodo'     => $_GET['periodo'] ?? '6_meses',
    'data_inicio' => $_GET['data_inicio'] ?? '',
    'data_fim'    => $_GET['data_fim'] ?? '',
    'projeto'     => $_GET['projeto'] ?? ''
])]);
