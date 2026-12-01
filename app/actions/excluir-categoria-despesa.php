<?php

require "../controller/CategoriaDespesa.php";

header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$id = (int)($_POST['id_categoria_despesa'] ?? 0);

$objCategoriaDespesa = new CategoriaDespesa();

if (!$objCategoriaDespesa->buscarPorId($id)) {
    echo json_encode(['success' => false, 'message' => 'Categoria não encontrada.']);
    exit;
}

$uso = $objCategoriaDespesa->contarUso($id);

if ($uso > 0) {
    echo json_encode([
        'success' => false,
        'message' => $uso === 1 ? 'Esta categoria está em uso em 1 despesa e não pode ser apagada.' : "Esta categoria está em uso em $uso despesas e não pode ser apagada."
    ]);
    exit;
}

$res = $objCategoriaDespesa->excluir($id);

echo json_encode([
    'success' => $res,
    'message' => $res ? 'Categoria apagada com sucesso.' : 'Não foi possível apagar a categoria.',
    'id_categoria_despesa' => $id
]);
