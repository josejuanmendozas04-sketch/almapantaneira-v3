<?php

require_once __DIR__ . '/../model/Database.php';

class TipoDoacao
{
    public int $id_tipo_doacao;
    public string $descricao;

    public static function formatarDescricao($descricao)
    {
        $descricao = preg_replace('/\s+/u', ' ', trim($descricao));
        return mb_convert_case(mb_strtolower($descricao, 'UTF-8'), MB_CASE_TITLE, 'UTF-8');
    }

    public function cadastrar()
    {
        $db = new Database('tipo_doacao');

        $res = $db->insertLastId([
            "descricao" => $this->descricao
        ]);

        return $res;
    }

    
    public function existe($descricao, $ignorarId = 0) {
        $db = new Database('tipo_doacao');
        $res = $db->execute('SELECT id_tipo_doacao FROM tipo_doacao WHERE LOWER(descricao) = LOWER(?) AND id_tipo_doacao <> ? LIMIT 1', [$descricao, (int)$ignorarId]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) !== false : false;
    }

    public function listarTodas() {

        $db = new Database('tipo_doacao');
        $res = $db->execute('SELECT id_tipo_doacao, descricao FROM tipo_doacao ORDER BY descricao');
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];

    }

    public function buscarPorId($id) {
        $db = new Database('tipo_doacao');
        $res = $db->execute('SELECT id_tipo_doacao, descricao FROM tipo_doacao WHERE id_tipo_doacao = ?', [(int)$id]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
    }

    public function contarUso($descricao) {
        $db = new Database('doacao');
        $res = $db->execute('SELECT COUNT(*) AS total FROM doacao WHERE tipo = ?', [$descricao]);
        $linha = $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
        return $linha ? (int)$linha['total'] : 0;
    }

    public function editar($id, $descricaoAtual, $novaDescricao) {
        $db = new Database('tipo_doacao');
        $res = $db->execute('UPDATE tipo_doacao SET descricao = ? WHERE id_tipo_doacao = ?', [$novaDescricao, (int)$id]);
        if ($res === false) {
            return false;
        }
        $dbDoacao = new Database('doacao');
        return $dbDoacao->execute('UPDATE doacao SET tipo = ? WHERE tipo = ?', [$novaDescricao, $descricaoAtual]) !== false;
    }

    public function excluir($id) {
        $db = new Database('tipo_doacao');
        return $db->execute('DELETE FROM tipo_doacao WHERE id_tipo_doacao = ?', [(int)$id]) !== false;
    }
    
}
?>
