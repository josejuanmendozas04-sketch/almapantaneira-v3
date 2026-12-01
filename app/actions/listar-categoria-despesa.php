<?php

require "../controller/CategoriaDespesa.php";

header('Content-Type: application/json');

$objCategoriaDespesa = new CategoriaDespesa();

echo json_encode([
    'success' => true,
    'data' => $objCategoriaDespesa->listarTodas()
]);
