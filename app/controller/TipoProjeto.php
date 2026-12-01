<?php

require_once __DIR__ . '/../model/Database.php';
require_once __DIR__ . '/../utils/formatacao.php';

class TipoProjeto
{
    public int $id_tipo_projeto;
    public string $descricao;

    public function cadastrar()
    {
        $db = new Database('tipo_projeto');

        return $db->insertLastId([
            "descricao" => $this->descricao
        ]);
    }

    public function existe($descricao)
    {
        $db = new Database('tipo_projeto');
        $res = $db->execute('SELECT id_tipo_projeto FROM tipo_projeto WHERE descricao = ? LIMIT 1', [$descricao]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) !== false : false;
    }

    public function listarTodos()
    {
        $db = new Database('tipo_projeto');
        return $db->execute('SELECT id_tipo_projeto, descricao FROM tipo_projeto ORDER BY descricao')->fetchAll(PDO::FETCH_ASSOC);
    }
}
