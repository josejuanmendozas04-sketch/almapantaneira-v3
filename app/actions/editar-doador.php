<?php
require_once __DIR__ . '/../controller/Endereco.php';
require_once __DIR__ . '/../controller/Doador.php';

header('Content-Type: application/json; charset=utf-8');

    function somenteNumeros($valor) {
        return preg_replace('/\D/', '', $valor ?? '');
    }

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $id_doador = isset($_GET['id_doador']) ? (int)$_GET['id_doador'] : null;
    if ($id_doador && $id_doador > 0) {
        $doador = new Doador();
        $dados = $doador->buscar_doador_com_endereco($id_doador);

        if (!empty($dados)) {
            echo json_encode(["status" => 200, "data" => $dados]);
        } else {
            echo json_encode(["status" => 404, "msg" => "Doador não encontrado."]);
        }
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $id_doador   = $_POST['id_doador'] ?? null;
    $id_endereco = $_POST['id_endereco'] ?? null;

    if (!$id_doador || !$id_endereco) {
        echo json_encode(['status' => 400, 'msg' => 'IDs do doador ou do endereço ausentes.']);
        exit;
    }

    $tipo = $_POST['tipo'] ?? '';
    if (!in_array($tipo, ['Pessoa Física', 'Pessoa Jurídica'], true)) {
        echo json_encode(['status' => 400, 'msg' => 'Tipo de doador inválido.']);
        exit;
    }

    $telefone = somenteNumeros($_POST['telefone']);
    if (strlen($telefone) < 10 || strlen($telefone) > 11) {
        echo json_encode(['status' => 400, 'msg' => 'Telefone incompleto. Use DDD + número (10 ou 11 dígitos).']);
        exit;
    }

    $cpf_cnpj = somenteNumeros($_POST['cpf_cnpj']);
    $objDoador = new Doador();
    if ($objDoador->documentoJaCadastrado($cpf_cnpj, $id_doador)) {
        $nomeDoc = $tipo === 'Pessoa Jurídica' ? 'CNPJ' : 'CPF';
        echo json_encode(['status' => 400, 'msg' => "Já existe um doador cadastrado com este {$nomeDoc}."]);
        exit;
    }

    $objDoador->id_doador   = $id_doador;
    $objDoador->tipo        = $tipo;
    $objDoador->cpf_cnpj    = $cpf_cnpj;
    $objDoador->telefone    = $telefone;
    $objDoador->email       = $_POST['email'] ?? '';
    $objDoador->id_endereco = $id_endereco;

    if ($tipo === 'Pessoa Física') {
        $objDoador->nome            = $_POST['nome'] ?? '';
        $objDoador->razao_social    = null;
        $objDoador->contato_empresa = null;
    } else {
        // CORREÇÃO: Pega o nome_fantasia do input e joga na propriedade nome do doador
        $objDoador->nome            = $_POST['nome_fantasia'] ?? '';
        $objDoador->razao_social    = $_POST['razao_social'] ?? '';
        $objDoador->contato_empresa = $_POST['contato_empresa'] ?? '';
    }

    $objEndereco = new Endereco();
    $objEndereco->id_endereco = $id_endereco;
    $objEndereco->cep         = somenteNumeros($_POST['cep']);
    $objEndereco->logradouro  = $_POST['logradouro'] ?? '';
    $objEndereco->numero      = $_POST['numero'] ?? '';
    $objEndereco->complemento = $_POST['complemento'] ?? '';
    $objEndereco->bairro      = $_POST['bairro'] ?? '';
    $objEndereco->cidade      = $_POST['cidade'] ?? '';
    $objEndereco->estado      = $_POST['estado'] ?? '';

    $res1 = $objDoador->editar();
    $res2 = $objEndereco->editar();

    if ($res1 !== false && $res2 !== false) {
        echo json_encode(['status' => 200, 'msg' => 'Doador e Endereço atualizados com sucesso!']);
    } else {
        echo json_encode(['status' => 400, 'msg' => 'Erro ao atualizar os dados do doador ou endereço.']);
    }
    exit;
}