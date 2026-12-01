<?php
session_start();

require_once __DIR__ . '/../controller/Usuario.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['existe' => false]);
    exit;
}

$campo = $_GET['campo'] ?? '';
$valor = trim($_GET['valor'] ?? '');
$ignorarId = (int) ($_GET['id_usuario'] ?? 0);
$objUsuario = new Usuario();

if ($campo === 'cpf') {
    $cpf = preg_replace('/\D/', '', $valor);
    echo json_encode(['existe' => strlen($cpf) === 11 && $objUsuario->cpfExiste($cpf, $ignorarId)]);
    exit;
}

if ($campo === 'email') {
    echo json_encode(['existe' => $valor !== '' && $objUsuario->emailExiste($valor, $ignorarId)]);
    exit;
}

echo json_encode(['existe' => false]);
