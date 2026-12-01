<?php

require "../controller/TipoDoacao.php";

header('Content-Type: application/json');

$objTipoDoacao = new TipoDoacao();

echo json_encode([
    'success' => true,
    'data' => $objTipoDoacao->listarTodas()
]);
