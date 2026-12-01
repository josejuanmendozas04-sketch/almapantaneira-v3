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

$filtros = [
    'nome'     => trim($_GET['nome_projeto'] ?? ''),
    'tipo'     => $_GET['tipo_projeto'] ?? '',
    'data_de'  => $_GET['data_de'] ?? '',
    'data_ate' => $_GET['data_ate'] ?? ''
];

$semProjeto = null;
if ($filtros['nome'] === '' && $filtros['tipo'] === '') {
    $resumo = $objProjeto->resumoSemProjeto($filtros['data_de'], $filtros['data_ate']);
    if ((int) $resumo['qtd_doacoes'] > 0) {
        $semProjeto = $resumo;
    }
}

echo json_encode([
    'success'    => true,
    'data'       => $objProjeto->relatorioDoacoes($filtros),
    'semProjeto' => $semProjeto
]);
