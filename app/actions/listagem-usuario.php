<?php
session_start();

require_once __DIR__ . '/../controller/Usuario.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$objUsuario = new Usuario();

echo json_encode([
    'success' => true,
    'data' => $objUsuario->buscarFiltrado([
        'buscar' => $_GET['buscar'] ?? '',
        'cargo'  => $_GET['cargo'] ?? '',
        'status' => $_GET['status'] ?? ''
    ])
]);
