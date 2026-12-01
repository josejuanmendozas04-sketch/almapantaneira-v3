<?php
require_once __DIR__ . '/../model/Database.php';

class Despesa {
    public $id_despesa;
    public $nome;
    public $data_vencimento;
    public $descricao;
    public $valor;
    public $forma_pagamento;
    public $anexo_nota;
    public $data_lancamento;
    public $id_categoria_despesa;
    public $tipo_despesa;
    public $id_fornecedor;
    public $id_projeto;
    public $status_despesa;

    public function cadastrar() {
        $db = new Database('despesa');

        return (int) $db->insertLastId([
            'nome'                 => $this->nome,
            'id_categoria_despesa' => $this->id_categoria_despesa,
            'tipo_despesa'         => $this->tipo_despesa,
            'data_vencimento'      => $this->data_vencimento,
            'descricao'            => $this->descricao,
            'valor'                => $this->valor,
            'forma_pagamento'      => $this->forma_pagamento,
            'id_fornecedor'        => $this->id_fornecedor,
            'id_projeto'           => $this->id_projeto
        ]);
    }

    public function listarComprovantes($idDespesa) {
        $db = new Database('despesa_comprovante');
        $stmt = $db->execute('SELECT id_comprovante, arquivo FROM despesa_comprovante WHERE id_despesa = ? ORDER BY id_comprovante', [(int) $idDespesa]);
        return $stmt ? $stmt->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function salvarComprovante($idDespesa, $arquivo) {
        $db = new Database('despesa_comprovante');
        return $db->execute('INSERT INTO despesa_comprovante (id_despesa, arquivo) VALUES (?, ?)', [(int) $idDespesa, $arquivo]) !== false;
    }

    public function removerComprovante($idComprovante) {
        $db = new Database('despesa_comprovante');
        return $db->execute('DELETE FROM despesa_comprovante WHERE id_comprovante = ?', [(int) $idComprovante]) !== false;
    }

    public function editar() {
        $db = new Database('despesa');

        return $db->update([
            'id_despesa'           => $this->id_despesa,
            'nome'                 => $this->nome,
            'id_categoria_despesa' => $this->id_categoria_despesa,
            'tipo_despesa'         => $this->tipo_despesa,
            'data_vencimento'      => $this->data_vencimento,
            'descricao'            => $this->descricao,
            'valor'                => $this->valor,
            'forma_pagamento'      => $this->forma_pagamento,
            'id_fornecedor'        => $this->id_fornecedor,
            'id_projeto'           => $this->id_projeto
        ]);
    }

    // Busca a despesa com o nome do fornecedor e do projeto (para preencher a edição)
    public function buscar_despesa_por_id($id_despesa) {
        $db = new Database('despesa');

        $query = "
            SELECT
                d.*,
                f.nome AS nome_fornecedor,
                p.nome AS nome_projeto,
                c.descricao AS nome_categoria
            FROM despesa d
            LEFT JOIN fornecedor f ON f.id_fornecedor = d.id_fornecedor
            LEFT JOIN projeto p    ON p.id_projeto    = d.id_projeto
            LEFT JOIN categoria_despesa c ON c.id_categoria_despesa = d.id_categoria_despesa
            WHERE d.id_despesa = ?;";

        $stmt = $db->execute($query, [(int) $id_despesa]);
        return $stmt ? $stmt->fetch(PDO::FETCH_ASSOC) : false;
    }

    // Listagem com filtros
    public function buscarComFiltros($filtros = []) {
        $db = new Database('despesa');

        $query = "
            SELECT
                d.id_despesa,
                d.nome AS nome_despesa,
                d.data_vencimento,
                d.valor,
                d.forma_pagamento,
                d.status_despesa,
                d.tipo_despesa,
                d.id_categoria_despesa,
                d.id_projeto,
                c.descricao AS nome_categoria,
                p.nome AS nome_projeto,
                f.nome AS nome_fornecedor
            FROM despesa d
            LEFT JOIN categoria_despesa c ON c.id_categoria_despesa = d.id_categoria_despesa
            LEFT JOIN projeto p           ON p.id_projeto           = d.id_projeto
            LEFT JOIN fornecedor f        ON f.id_fornecedor        = d.id_fornecedor
            WHERE 1 = 1";

        $params = [];

        if (!empty($filtros['nome'])) {
            $query .= " AND (d.nome LIKE ? OR f.nome LIKE ?)";
            $params[] = '%' . $filtros['nome'] . '%';
            $params[] = '%' . $filtros['nome'] . '%';
        }

        if (!empty($filtros['tipo_despesa'])) {
            $query .= " AND d.tipo_despesa = ?";
            $params[] = $filtros['tipo_despesa'];
        }

        if (isset($filtros['status']) && in_array($filtros['status'], ['0', '1'], true)) {
            $query .= " AND d.status_despesa = ?";
            $params[] = (int) $filtros['status'];
        }

        if (!empty($filtros['forma_pagamento'])) {
            $query .= " AND d.forma_pagamento = ?";
            $params[] = $filtros['forma_pagamento'];
        }

        if (!empty($filtros['id_categoria_despesa'])) {
            $query .= " AND d.id_categoria_despesa = ?";
            $params[] = (int) $filtros['id_categoria_despesa'];
        }

        if (($filtros['id_projeto'] ?? '') === 'sem_projeto') {
            $query .= " AND d.id_projeto IS NULL";
        } elseif ((int) ($filtros['id_projeto'] ?? 0) > 0) {
            $query .= " AND d.id_projeto = ?";
            $params[] = (int) $filtros['id_projeto'];
        }

        if (!empty($filtros['data_inicio']) && $this->dataValida($filtros['data_inicio'])) {
            $query .= " AND d.data_vencimento >= ?";
            $params[] = $filtros['data_inicio'];
        }

        if (!empty($filtros['data_fim']) && $this->dataValida($filtros['data_fim'])) {
            $query .= " AND d.data_vencimento <= ?";
            $params[] = $filtros['data_fim'];
        }

        $query .= " ORDER BY d.status_despesa DESC, d.data_vencimento ASC;";

        $stmt = $db->execute($query, $params);
        return $stmt ? $stmt->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function buscarPorStatus() {
        return $this->buscarComFiltros();
    }

    public function listarCategorias() {
        $db = new Database('categoria_despesa');
        return $db->select_all_with_where("1 = 1 ORDER BY descricao", "id_categoria_despesa, descricao");
    }

    public function listarFornecedores() {
        $db = new Database('fornecedor');
        return $db->select_all_with_where("status_fornecedor = 1 ORDER BY nome", "id_fornecedor, nome, status_fornecedor");
    }

    public function listarProjetos() {
        $db = new Database('projeto');
        return $db->select_all_with_where("status_projeto = 1 ORDER BY nome", "id_projeto, nome, status_projeto");
    }

    public function listarTodosProjetos() {
        $db = new Database('projeto');
        return $db->select_all_with_where("1 = 1 ORDER BY nome", "id_projeto, nome, status_projeto");
    }

    public function fornecedorAtivo($idFornecedor) {
        $db = new Database('fornecedor');
        $res = $db->execute('SELECT id_fornecedor FROM fornecedor WHERE id_fornecedor = ? AND status_fornecedor = 1', [(int) $idFornecedor]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) !== false : false;
    }

    public function projetoAtivo($idProjeto) {
        $db = new Database('projeto');
        $res = $db->execute('SELECT id_projeto FROM projeto WHERE id_projeto = ? AND status_projeto = 1', [(int) $idProjeto]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) !== false : false;
    }

    public function listarFormasPagamento() {
        return ['PIX', 'Boleto', 'Cartão', 'Transferência Bancária', 'Dinheiro'];
    }

    public function atualizarStatus($id_despesa, $status)
    {
        $db = new Database('despesa');

        $res = $db->update_in_id($id_despesa, [
            "status_despesa" => $status
        ]);

        return $res;
    }

    public function buscarConciliacao($filtros = []) {
        $db = new Database('despesa');

        $condicoes = ['d.status_despesa = 1'];
        $parametros = [];

        $buscar = trim($filtros['buscar'] ?? '');
        if ($buscar !== '') {
            $condicoes[] = '(d.nome LIKE ? OR f.nome LIKE ?)';
            $parametros[] = '%' . $buscar . '%';
            $parametros[] = '%' . $buscar . '%';
        }

        foreach (['data_inicio' => '>=', 'data_fim' => '<='] as $campo => $operador) {
            $data = $filtros[$campo] ?? '';
            if ($this->dataValida($data)) {
                $condicoes[] = "d.data_vencimento $operador ?";
                $parametros[] = $data;
            }
        }

        $status = $filtros['status'] ?? '';
        if ($status === 'a_pagar') {
            $condicoes[] = 'd.paga = 0';
        } elseif ($status === 'vencida') {
            $condicoes[] = 'd.paga = 0 AND d.data_vencimento < CURDATE()';
        } elseif ($status === 'paga') {
            $condicoes[] = 'd.paga = 1';
        }

        $where = 'WHERE ' . implode(' AND ', $condicoes);

        $res = $db->execute("SELECT d.id_despesa, d.nome, d.data_vencimento, d.descricao, d.valor, d.forma_pagamento,
                d.paga, d.data_pagamento, d.valor_pago, d.data_conciliacao,
                f.nome AS nome_fornecedor,
                c.descricao AS nome_categoria,
                COALESCE(p.nome, 'Sem projeto') AS nome_projeto,
                u.nome AS confirmado_por,
                CASE WHEN d.paga = 1 THEN 'paga' WHEN d.data_vencimento < CURDATE() THEN 'vencida' ELSE 'pendente' END AS situacao,
                DATEDIFF(CURDATE(), d.data_vencimento) AS dias_atraso,
                (SELECT COUNT(*) FROM despesa_comprovante dc WHERE dc.id_despesa = d.id_despesa) AS total_comprovantes
            FROM despesa d
            LEFT JOIN fornecedor f ON f.id_fornecedor = d.id_fornecedor
            LEFT JOIN categoria_despesa c ON c.id_categoria_despesa = d.id_categoria_despesa
            LEFT JOIN projeto p ON p.id_projeto = d.id_projeto
            LEFT JOIN usuario u ON u.id_usuario = d.id_usuario_conciliacao
            $where
            ORDER BY d.paga ASC, CASE WHEN d.paga = 0 THEN d.data_vencimento END ASC, d.data_pagamento DESC, d.id_despesa DESC", $parametros);

        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function resumoConciliacao() {
        $db = new Database('despesa');
        $res = $db->execute('SELECT
                SUM(CASE WHEN paga = 0 THEN 1 ELSE 0 END) AS a_pagar_qtd,
                SUM(CASE WHEN paga = 0 THEN valor ELSE 0 END) AS a_pagar_valor,
                SUM(CASE WHEN paga = 0 AND data_vencimento < CURDATE() THEN 1 ELSE 0 END) AS vencidas_qtd,
                SUM(CASE WHEN paga = 0 AND data_vencimento < CURDATE() THEN valor ELSE 0 END) AS vencidas_valor,
                SUM(CASE WHEN paga = 0 AND data_vencimento >= CURDATE() AND DATEDIFF(data_vencimento, CURDATE()) <= 7 THEN 1 ELSE 0 END) AS proximas_qtd,
                SUM(CASE WHEN paga = 0 AND data_vencimento >= CURDATE() AND DATEDIFF(data_vencimento, CURDATE()) <= 7 THEN valor ELSE 0 END) AS proximas_valor,
                SUM(CASE WHEN paga = 1 THEN 1 ELSE 0 END) AS pagas_qtd,
                SUM(CASE WHEN paga = 1 THEN valor_pago ELSE 0 END) AS pagas_valor
            FROM despesa
            WHERE status_despesa = 1');
        $linha = $res ? $res->fetch(PDO::FETCH_ASSOC) : false;

        $resumo = [];
        foreach (['a_pagar', 'vencidas', 'proximas', 'pagas'] as $grupo) {
            $resumo[$grupo . '_qtd'] = (int) ($linha[$grupo . '_qtd'] ?? 0);
            $resumo[$grupo . '_valor'] = (float) ($linha[$grupo . '_valor'] ?? 0);
        }
        return $resumo;
    }

    public function dataHoje() {
        $db = new Database('despesa');
        $res = $db->execute('SELECT CURDATE() AS hoje');
        $linha = $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
        return $linha ? $linha['hoje'] : '';
    }

    public function confirmarPagamento($idDespesa, $dataPagamento, $valorPago, $idUsuario) {
        $db = new Database('despesa');
        $res = $db->execute('UPDATE despesa SET paga = 1, data_pagamento = ?, valor_pago = ?, data_conciliacao = NOW(), id_usuario_conciliacao = ?
            WHERE id_despesa = ? AND status_despesa = 1 AND paga = 0', [$dataPagamento, $valorPago, (int) $idUsuario, (int) $idDespesa]);
        return $res !== false && $res->rowCount() > 0;
    }

    public function desfazerPagamento($idDespesa) {
        $db = new Database('despesa');
        $res = $db->execute('UPDATE despesa SET paga = 0, data_pagamento = NULL, valor_pago = NULL, data_conciliacao = NULL, id_usuario_conciliacao = NULL
            WHERE id_despesa = ? AND status_despesa = 1 AND paga = 1', [(int) $idDespesa]);
        return $res !== false && $res->rowCount() > 0;
    }

    private function dataValida($data) {
        return (bool) preg_match('/^\d{4}-\d{2}-\d{2}$/', $data);
    }

}