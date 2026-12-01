<?php

require "../controller/CategoriaDespesa.php";

header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == 'POST') {

    $descricao = CategoriaDespesa::formatarDescricao($_POST['descricao'] ?? '');

    if ($descricao === '') {
        echo json_encode([
            'success' => false,
            'message' => 'A descrição não foi informada.'
        ]);
        exit;
    }

    if (mb_strlen($descricao, 'UTF-8') > 100) {
        echo json_encode([
            'success' => false,
            'message' => 'A descrição pode ter no máximo 100 caracteres.'
        ]);
        exit;
    }

    $objCategoriaDespesa = new CategoriaDespesa();

    if ($objCategoriaDespesa->existe($descricao)) {
        echo json_encode([
            'success' => false,
            'message' => 'Esta categoria já existe.'
        ]);
        exit;
    }

    $objCategoriaDespesa->descricao = $descricao;

    $res = $objCategoriaDespesa->cadastrar();

    echo json_encode([
        'success' => $res > 0,
        'message' => $res > 0 ? 'Categoria cadastrada com sucesso.' : 'Não foi possível cadastrar',
        'id_categoria_despesa' => $res,
        'descricao' => $descricao
    ]);

    exit;
}

echo json_encode([
    'success' => false,
    'message' => 'Método não permitido.'
]);
