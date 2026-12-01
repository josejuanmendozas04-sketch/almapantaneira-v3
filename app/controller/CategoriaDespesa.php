<?php

require_once __DIR__ . '/../model/Database.php';

class CategoriaDespesa
{
    public int $id_categoria_despesa;
    public string $descricao;

    public static function formatarDescricao($descricao)
    {
        $descricao = preg_replace('/\s+/u', ' ', trim($descricao));
        return mb_convert_case(mb_strtolower($descricao, 'UTF-8'), MB_CASE_TITLE, 'UTF-8');
    }

    public function cadastrar()
    {
        $db = new Database('categoria_despesa');

        $res = $db->insertLastId([
            "descricao" => $this->descricao
        ]);

        return (int)$res;
    }

    public function existe($descricao, $ignorarId = 0) {
        $db = new Database('categoria_despesa');
        $res = $db->execute('SELECT id_categoria_despesa FROM categoria_despesa WHERE LOWER(descricao) = LOWER(?) AND id_categoria_despesa <> ? LIMIT 1', [$descricao, (int)$ignorarId]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) !== false : false;
    }

    public function listarTodas() {
        $db = new Database('categoria_despesa');
        $res = $db->execute('SELECT id_categoria_despesa, descricao FROM categoria_despesa ORDER BY descricao');
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function buscarPorId($id) {
        $db = new Database('categoria_despesa');
        $res = $db->execute('SELECT id_categoria_despesa, descricao FROM categoria_despesa WHERE id_categoria_despesa = ?', [(int)$id]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
    }

    public function contarUso($id) {
        $db = new Database('despesa');
        $res = $db->execute('SELECT COUNT(*) AS total FROM despesa WHERE id_categoria_despesa = ?', [(int)$id]);
        $linha = $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
        return $linha ? (int)$linha['total'] : 0;
    }

    public function editar($id, $descricao) {
        $db = new Database('categoria_despesa');
        return $db->execute('UPDATE categoria_despesa SET descricao = ? WHERE id_categoria_despesa = ?', [$descricao, (int)$id]) !== false;
    }

    public function excluir($id) {
        $db = new Database('categoria_despesa');
        return $db->execute('DELETE FROM categoria_despesa WHERE id_categoria_despesa = ?', [(int)$id]) !== false;
    }
}
?>
