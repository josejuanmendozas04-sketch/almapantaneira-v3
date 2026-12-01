<?php

require_once __DIR__ . '/../model/Database.php';
require_once __DIR__ . '/TipoProjeto.php';
require_once __DIR__ . '/../utils/formatacao.php';

class Projeto
{
    public int $id_projeto;
    public string $nome;
    public string $responsavel;
    public string $local_projeto;
    public string $tipo_projeto;
    public float $valor_projeto;
    public string $data_inicio;
    public string $data_termino;
    public string $andamento;
    public string $descricao;
    public ?int $id_usuario;

    public function cadastrar()
    {
        $db = new Database('projeto');

        return $db->insert([
            "nome" => $this->nome,
            "responsavel" => $this->responsavel,
            "local_projeto" => $this->local_projeto,
            "tipo_projeto" => $this->tipo_projeto,
            "valor_projeto" => $this->valor_projeto,
            "data_inicio" => $this->data_inicio,
            "data_termino" => $this->data_termino,
            "andamento" => $this->andamento,
            "descricao" => $this->descricao,
            "id_usuario" => $this->id_usuario
        ]);
    }

    public function existe($nome, $ignorarId = 0)
    {
        $db = new Database('projeto');
        $res = $db->execute('SELECT id_projeto FROM projeto WHERE nome = ? AND id_projeto <> ? LIMIT 1', [$nome, (int) $ignorarId]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) !== false : false;
    }

    public function buscar_por_id($id_projeto)
    {
        $db = new Database('projeto');
        $res = $db->execute('SELECT * FROM projeto WHERE id_projeto = ? LIMIT 1', [(int) $id_projeto]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
    }

    public function listarTodos()
    {
        $db = new Database('projeto');
        return $db->select();
    }

    public function editar()
    {
        $db = new Database('projeto');

        return $db->update_in_id($this->id_projeto, [
            "nome" => $this->nome,
            "responsavel" => $this->responsavel,
            "local_projeto" => $this->local_projeto,
            "tipo_projeto" => $this->tipo_projeto,
            "data_inicio" => $this->data_inicio,
            "valor_projeto" => $this->valor_projeto,
            "data_termino" => $this->data_termino,
            "andamento" => $this->andamento,
            "descricao" => $this->descricao
        ]);
    }

    public function buscarParaSelect()
    {
        $db = new Database('projeto');
        $res = $db->execute('SELECT id_projeto, nome, tipo_projeto, data_inicio, andamento, responsavel, local_projeto, status_projeto FROM projeto WHERE status_projeto = 1 ORDER BY nome');
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function atualizarStatus($id_projeto, $status)
    {
        $db = new Database('projeto');

        return $db->update_in_id((int) $id_projeto, [
            "status_projeto" => $status ? 1 : 0
        ]);
    }

    public function buscarFiltrado($filtros)
    {
        $db = new Database('projeto');

        $sql = 'SELECT id_projeto, nome, responsavel, local_projeto, tipo_projeto, valor_projeto, data_inicio, data_termino, andamento, status_projeto FROM projeto WHERE 1 = 1';
        $params = [];

        if (($filtros['nome'] ?? '') !== '') {
            $sql .= ' AND nome LIKE ?';
            $params[] = '%' . $filtros['nome'] . '%';
        }
        if (($filtros['data_inicio'] ?? '') !== '') {
            $sql .= ' AND data_inicio = ?';
            $params[] = $filtros['data_inicio'];
        }
        if (($filtros['tipo'] ?? '') !== '') {
            $sql .= ' AND tipo_projeto = ?';
            $params[] = $filtros['tipo'];
        }
        if (($filtros['status'] ?? '') === '0' || ($filtros['status'] ?? '') === '1') {
            $sql .= ' AND status_projeto = ?';
            $params[] = (int) $filtros['status'];
        }

        $sql .= ' ORDER BY status_projeto DESC, nome';

        $res = $db->execute($sql, $params);
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function validarDados($entrada, $ignorarId = 0, $tipoAtual = null)
    {
        $dados = [
            'nome'          => formatarNomeProprio($entrada['nome'] ?? ''),
            'responsavel'   => formatarNomeProprio($entrada['responsavel'] ?? ''),
            'local_projeto' => formatarNomeProprio($entrada['local_projeto'] ?? ''),
            'tipo_projeto'  => trim($entrada['tipo_projeto'] ?? ''),
            'valor_projeto' => trim($entrada['valor_projeto'] ?? ''),
            'data_inicio'   => trim($entrada['data_inicio'] ?? ''),
            'data_termino'  => trim($entrada['data_termino'] ?? ''),
            'andamento'     => trim($entrada['andamento'] ?? ''),
            'descricao'     => trim($entrada['descricao'] ?? '')
        ];

        $obrigatorios = [
            'nome'          => ['nome_projeto', 'Informe o nome do projeto.'],
            'responsavel'   => ['responsavel', 'Informe o responsável.'],
            'local_projeto' => ['local_projeto', 'Informe o local.'],
            'tipo_projeto'  => ['tipo_projeto', 'Selecione o tipo do projeto.'],
            'valor_projeto' => ['valor_projeto', 'Informe o valor do projeto.'],
            'data_inicio'   => ['data_inicio', 'Informe a data de início.'],
            'data_termino'  => ['data_termino', 'Informe a data de término.'],
            'andamento'     => ['andamento', 'Selecione o status.']
        ];
        foreach ($obrigatorios as $chave => [$campo, $mensagem]) {
            if ($dados[$chave] === '') {
                return ['erro' => $mensagem, 'campo' => $campo];
            }
        }

        if (mb_strlen($dados['nome']) > 100) {
            return ['erro' => 'O nome pode ter no máximo 100 caracteres.', 'campo' => 'nome_projeto'];
        }
        if (mb_strlen($dados['responsavel']) > 100 || preg_match('/\d/', $dados['responsavel'])) {
            return ['erro' => 'O responsável não pode ter números.', 'campo' => 'responsavel'];
        }
        if (mb_strlen($dados['local_projeto']) > 100) {
            return ['erro' => 'O local pode ter no máximo 100 caracteres.', 'campo' => 'local_projeto'];
        }
        if (!is_numeric($dados['valor_projeto']) || (float) $dados['valor_projeto'] <= 0) {
            return ['erro' => 'O valor precisa ser maior que zero.', 'campo' => 'valor_projeto'];
        }
        if ($dados['tipo_projeto'] !== $tipoAtual && !(new TipoProjeto())->existe($dados['tipo_projeto'])) {
            return ['erro' => 'Tipo de projeto inválido.', 'campo' => 'tipo_projeto'];
        }
        if (!in_array($dados['andamento'], ['Em planejamento', 'Em andamento', 'Concluído'], true)) {
            return ['erro' => 'Status inválido.', 'campo' => 'andamento'];
        }

        $inicio = DateTime::createFromFormat('!Y-m-d', $dados['data_inicio']);
        $termino = DateTime::createFromFormat('!Y-m-d', $dados['data_termino']);
        if (!$inicio || $inicio->format('Y-m-d') !== $dados['data_inicio']) {
            return ['erro' => 'Data de início inválida.', 'campo' => 'data_inicio'];
        }
        if (!$termino || $termino->format('Y-m-d') !== $dados['data_termino']) {
            return ['erro' => 'Data de término inválida.', 'campo' => 'data_termino'];
        }
        if ($termino < $inicio) {
            return ['erro' => 'A data de término não pode ser antes da data de início.', 'campo' => 'data_termino'];
        }

        if ($this->existe($dados['nome'], $ignorarId)) {
            return ['erro' => 'Já existe um projeto com este nome.', 'campo' => 'nome_projeto'];
        }

        $dados['valor_projeto'] = (float) $dados['valor_projeto'];
        return ['dados' => $dados];
    }

    public function relatorioDoacoes($filtros)
    {
        $db = new Database('projeto');

        $join = 'LEFT JOIN doacao d ON d.id_projeto = p.id_projeto AND d.status_doacao = 1';
        $where = 'WHERE 1 = 1';
        $paramsJoin = [];
        $paramsWhere = [];

        if ($this->dataValida($filtros['data_de'] ?? '')) {
            $join .= ' AND d.data_doacao >= ?';
            $paramsJoin[] = $filtros['data_de'];
        }
        if ($this->dataValida($filtros['data_ate'] ?? '')) {
            $join .= ' AND d.data_doacao <= ?';
            $paramsJoin[] = $filtros['data_ate'];
        }
        if (($filtros['nome'] ?? '') !== '') {
            $where .= ' AND p.nome LIKE ?';
            $paramsWhere[] = '%' . $filtros['nome'] . '%';
        }
        if (($filtros['tipo'] ?? '') !== '') {
            $where .= ' AND p.tipo_projeto = ?';
            $paramsWhere[] = $filtros['tipo'];
        }

        $res = $db->execute(
            "SELECT p.id_projeto, p.nome, p.tipo_projeto, p.valor_projeto, p.status_projeto,
                    COUNT(d.id_doacao) AS qtd_doacoes, COALESCE(SUM(d.valor), 0) AS arrecadado
             FROM projeto p
             $join
             $where
             GROUP BY p.id_projeto, p.nome, p.tipo_projeto, p.valor_projeto, p.status_projeto
             ORDER BY arrecadado DESC, p.nome",
            array_merge($paramsJoin, $paramsWhere)
        );
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function doacoesDoProjeto($idProjeto, $dataDe = '', $dataAte = '')
    {
        $db = new Database('doacao');

        $sql = 'SELECT d.id_doacao, d.data_doacao, d.tipo, d.valor, d.conciliada, dr.nome AS nome_doador
                FROM doacao d
                INNER JOIN doador dr ON dr.id_doador = d.id_doador
                WHERE d.status_doacao = 1';
        $params = [];

        if ($idProjeto === null) {
            $sql .= ' AND d.id_projeto IS NULL';
        } else {
            $sql .= ' AND d.id_projeto = ?';
            $params[] = (int) $idProjeto;
        }

        if ($this->dataValida($dataDe)) {
            $sql .= ' AND d.data_doacao >= ?';
            $params[] = $dataDe;
        }
        if ($this->dataValida($dataAte)) {
            $sql .= ' AND d.data_doacao <= ?';
            $params[] = $dataAte;
        }

        $sql .= ' ORDER BY d.data_doacao DESC, d.id_doacao DESC';

        $res = $db->execute($sql, $params);
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function resumoSemProjeto($dataDe = '', $dataAte = '')
    {
        $db = new Database('doacao');

        $sql = 'SELECT COUNT(*) AS qtd_doacoes, COALESCE(SUM(valor), 0) AS arrecadado
                FROM doacao
                WHERE id_projeto IS NULL AND status_doacao = 1';
        $params = [];

        if ($this->dataValida($dataDe)) {
            $sql .= ' AND data_doacao >= ?';
            $params[] = $dataDe;
        }
        if ($this->dataValida($dataAte)) {
            $sql .= ' AND data_doacao <= ?';
            $params[] = $dataAte;
        }

        $res = $db->execute($sql, $params);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) : ['qtd_doacoes' => 0, 'arrecadado' => 0];
    }

    private function dataValida($data)
    {
        $convertida = DateTime::createFromFormat('!Y-m-d', (string) $data);
        return $convertida && $convertida->format('Y-m-d') === $data;
    }

    public function preencher($dados)
    {
        foreach ($dados as $campo => $valor) {
            $this->$campo = $valor;
        }
    }
}
