<?php

require "../controller/CategoriaDespesa.php";

header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$id = (int)($_POST['id_categoria_despesa'] ?? 0);
$descricao = CategoriaDespesa::formatarDescricao($_POST['descricao'] ?? '');

$objCategoriaDespesa = new CategoriaDespesa();

if (!$objCategoriaDespesa->buscarPorId($id)) {
    echo json_encode(['success' => false, 'message' => 'Categoria não encontrada.']);
    exit;
}

if ($descricao === '') {
    echo json_encode(['success' => false, 'message' => 'A descrição não foi informada.']);
    exit;
}

if (mb_strlen($descricao, 'UTF-8') > 100) {
    echo json_encode(['success' => false, 'message' => 'A descrição pode ter no máximo 100 caracteres.']);
    exit;
}

if ($objCategoriaDespesa->existe($descricao, $id)) {
    echo json_encode(['success' => false, 'message' => 'Esta categoria já existe.']);
    exit;
}

$res = $objCategoriaDespesa->editar($id, $descricao);

echo json_encode([
    'success' => $res,
    'message' => $res ? 'Categoria editada com sucesso.' : 'Não foi possível editar a categoria.',
    'id_categoria_despesa' => $id,
    'descricao' => $descricao
]);
