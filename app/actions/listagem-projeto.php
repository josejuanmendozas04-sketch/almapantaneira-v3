<?php
require_once __DIR__ . '/../controller/Projeto.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$objProjeto = new Projeto();

echo json_encode(['success' => true, 'data' => $objProjeto->buscarFiltrado([
    'nome'        => trim($_GET['nome_projeto'] ?? ''),
    'data_inicio' => $_GET['data_inicio'] ?? '',
    'tipo'        => $_GET['tipo_projeto'] ?? '',
    'status'      => $_GET['status'] ?? ''
])]);
