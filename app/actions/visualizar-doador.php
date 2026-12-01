<?php
session_start();

require_once __DIR__ . '/../controller/Doador.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$idDoador = (int) ($_GET['id'] ?? 0);
$objDoador = new Doador();
$doador = $idDoador > 0 ? $objDoador->buscar_doador_com_endereco($idDoador) : false;

if (empty($doador)) {
    echo json_encode(['success' => false, 'message' => 'Doador não encontrado.']);
    exit;
}

echo json_encode(['success' => true, 'doador' => $doador]);
