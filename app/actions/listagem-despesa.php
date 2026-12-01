<?php

require_once __DIR__ . '/../controller/Despesa.php';

header('Content-Type: application/json; charset=utf-8');

$objDespesa = new Despesa();

// Opções dos filtros (tudo vem do banco)
if (isset($_GET['opcoes'])) {
    echo json_encode([
        'categorias'       => $objDespesa->listarCategorias(),
        'formas_pagamento' => $objDespesa->listarFormasPagamento(),
        'projetos'         => $objDespesa->listarTodosProjetos()
    ]);
    exit;
}

// Lista de despesas com os filtros aplicados
$filtros = [
    'nome'                 => trim($_GET['nome'] ?? ''),
    'forma_pagamento'      => trim($_GET['forma_pagamento'] ?? ''),
    'id_categoria_despesa' => (int) ($_GET['id_categoria_despesa'] ?? 0),
    'id_projeto'           => trim($_GET['id_projeto'] ?? ''),
    'tipo_despesa'         => trim($_GET['tipo_despesa'] ?? ''),
    'status'               => trim($_GET['status'] ?? ''),
    'data_inicio'          => trim($_GET['data_inicio'] ?? ''),
    'data_fim'             => trim($_GET['data_fim'] ?? '')
];

$res = $objDespesa->buscarComFiltros($filtros);

echo json_encode($res ?: []);