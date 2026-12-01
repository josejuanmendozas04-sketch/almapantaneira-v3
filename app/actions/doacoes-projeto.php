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
$dataDe = $_GET['data_de'] ?? '';
$dataAte = $_GET['data_ate'] ?? '';

if (($_GET['id'] ?? '') === 'sem_projeto') {
    echo json_encode([
        'success' => true,
        'projeto' => null,
        'doacoes' => $objProjeto->doacoesDoProjeto(null, $dataDe, $dataAte)
    ]);
    exit;
}

$projeto = $objProjeto->buscar_por_id((int) ($_GET['id'] ?? 0));

if (!$projeto) {
    echo json_encode(['success' => false, 'message' => 'Projeto não encontrado.']);
    exit;
}

echo json_encode([
    'success' => true,
    'projeto' => $projeto,
    'doacoes' => $objProjeto->doacoesDoProjeto($projeto['id_projeto'], $dataDe, $dataAte)
]);
