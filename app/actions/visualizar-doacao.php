<?php
session_start();

require_once __DIR__ . '/../controller/Doacao.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$idDoacao = (int) ($_GET['id'] ?? 0);
$objDoacao = new Doacao();
$doacao = $idDoacao > 0 ? $objDoacao->buscarDoacaoPorId($idDoacao) : false;

if (!$doacao) {
    echo json_encode(['success' => false, 'message' => 'Doação não encontrada.']);
    exit;
}

echo json_encode([
    'success' => true,
    'doacao' => $doacao,
    'comprovantes' => $objDoacao->listarComprovantes($idDoacao)
]);
