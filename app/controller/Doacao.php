<?php
require_once __DIR__ . '/../model/Database.php';


class Doacao {
    public ?int $id_doacao;
    public ?int $id_doador;
    public string $tipo;
    public ?int $id_projeto = null;
    public string $descricao;
    public string $valor;
    public string $forma_pagamento;
    public string $data_doacao;

    // Método para cadastrar a doação
    public function cadastrar() {
        $db = new Database('doacao');

        $res = $db->insertLastId([
            "id_doador"       => $this->id_doador,
            "tipo"            => $this->tipo,
            "id_projeto"      => $this->id_projeto,
            "descricao"       => $this->descricao,
            "valor"           => $this->valor,
            "forma_pagamento" => $this->forma_pagamento,
            "data_doacao"     => $this->data_doacao
        ]);

        return (int)$res;
    }

    public function salvarComprovante($idDoacao, $arquivo) {
        $db = new Database('doacao_comprovante');
        return $db->execute('INSERT INTO doacao_comprovante (id_doacao, arquivo) VALUES (?, ?)', [$idDoacao, $arquivo]);
    }

    public function listarComprovantes($idDoacao) {
        $db = new Database('doacao_comprovante');
        $res = $db->execute('SELECT id_comprovante, arquivo FROM doacao_comprovante WHERE id_doacao = ? ORDER BY id_comprovante', [(int)$idDoacao]);
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function removerComprovante($idComprovante) {
        $db = new Database('doacao_comprovante');
        return $db->execute('DELETE FROM doacao_comprovante WHERE id_comprovante = ?', [(int)$idComprovante]) !== false;
    }


    
    public function buscarDoacoes($filtros = []){

            $db = new Database('doacao');

            $condicoes = [];
            $parametros = [];

            $buscar = trim($filtros['buscar'] ?? '');
            if ($buscar !== '') {
                $condicoes[] = '(doador.nome LIKE ? OR doacao.descricao LIKE ?)';
                $parametros[] = '%' . $buscar . '%';
                $parametros[] = '%' . $buscar . '%';
            }

            $periodos = [
                '30_dias'  => date('Y-m-d', strtotime('-30 days')),
                '6_meses'  => date('Y-m-d', strtotime('-6 months')),
                'este_ano' => date('Y') . '-01-01'
            ];
            $periodo = $filtros['periodo'] ?? '';
            if (isset($periodos[$periodo])) {
                $condicoes[] = 'doacao.data_doacao >= ?';
                $parametros[] = $periodos[$periodo];
            }

            $tipo = trim($filtros['tipo'] ?? '');
            if ($tipo !== '') {
                $condicoes[] = 'doacao.tipo = ?';
                $parametros[] = $tipo;
            }

            $projeto = $filtros['projeto'] ?? '';
            if ($projeto === 'sem_projeto') {
                $condicoes[] = 'doacao.id_projeto IS NULL';
            } elseif (intval($projeto) > 0) {
                $condicoes[] = 'doacao.id_projeto = ?';
                $parametros[] = intval($projeto);
            }

            $status = $filtros['status'] ?? '';
            if (in_array($status, ['0', '1'], true)) {
                $condicoes[] = 'doacao.status_doacao = ?';
                $parametros[] = (int)$status;
            }

            $where = $condicoes ? 'WHERE ' . implode(' AND ', $condicoes) : '';

            $res = $db->execute("SELECT doador.nome AS nome_doador, doacao.tipo, doacao.data_doacao,
                    COALESCE(projeto.nome, 'Sem projeto') AS projeto, doacao.valor, doacao.id_doacao, doacao.status_doacao
                FROM doacao
                INNER JOIN doador ON doador.id_doador = doacao.id_doador
                LEFT JOIN projeto ON projeto.id_projeto = doacao.id_projeto
                $where
                ORDER BY doacao.status_doacao DESC, doacao.data_cadastro DESC", $parametros);

            return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function buscarConciliacao($filtros = []) {
        $db = new Database('doacao');

        $condicoes = ['doacao.status_doacao = 1'];
        $parametros = [];

        $buscar = trim($filtros['buscar'] ?? '');
        if ($buscar !== '') {
            $condicoes[] = 'doador.nome LIKE ?';
            $parametros[] = '%' . $buscar . '%';
        }

        foreach (['data_inicio' => '>=', 'data_fim' => '<='] as $campo => $operador) {
            $data = DateTime::createFromFormat('Y-m-d', $filtros[$campo] ?? '');
            if ($data && $data->format('Y-m-d') === $filtros[$campo]) {
                $condicoes[] = "doacao.data_doacao $operador ?";
                $parametros[] = $filtros[$campo];
            }
        }

        $projeto = $filtros['projeto'] ?? '';
        if ($projeto === 'sem_projeto') {
            $condicoes[] = 'doacao.id_projeto IS NULL';
        } elseif (intval($projeto) > 0) {
            $condicoes[] = 'doacao.id_projeto = ?';
            $parametros[] = intval($projeto);
        }

        $status = $filtros['status'] ?? '';
        if ($status === 'pendente') {
            $condicoes[] = 'doacao.conciliada = 0';
        } elseif ($status === 'confirmada') {
            $condicoes[] = 'doacao.conciliada = 1';
        }

        $where = 'WHERE ' . implode(' AND ', $condicoes);

        $res = $db->execute("SELECT doacao.id_doacao, doacao.data_doacao, doacao.tipo, doacao.descricao, doacao.valor,
                doacao.forma_pagamento, doacao.conciliada, doacao.data_conciliacao,
                doador.nome AS nome_doador, doador.email AS email_doador,
                COALESCE(projeto.nome, 'Sem projeto') AS projeto,
                usuario.nome AS confirmado_por,
                (SELECT COUNT(*) FROM doacao_comprovante WHERE doacao_comprovante.id_doacao = doacao.id_doacao) AS total_comprovantes
            FROM doacao
            INNER JOIN doador ON doador.id_doador = doacao.id_doador
            LEFT JOIN projeto ON projeto.id_projeto = doacao.id_projeto
            LEFT JOIN usuario ON usuario.id_usuario = doacao.id_usuario_conciliacao
            $where
            ORDER BY doacao.conciliada ASC, doacao.data_doacao DESC, doacao.id_doacao DESC", $parametros);

        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function resumoConciliacao() {
        $db = new Database('doacao');
        $res = $db->execute('SELECT
                SUM(CASE WHEN conciliada = 0 THEN 1 ELSE 0 END) AS pendentes_qtd,
                SUM(CASE WHEN conciliada = 0 THEN valor ELSE 0 END) AS pendentes_valor,
                SUM(CASE WHEN conciliada = 1 THEN 1 ELSE 0 END) AS confirmadas_qtd,
                SUM(CASE WHEN conciliada = 1 THEN valor ELSE 0 END) AS confirmadas_valor
            FROM doacao
            WHERE status_doacao = 1');
        $linha = $res ? $res->fetch(PDO::FETCH_ASSOC) : false;

        return [
            'pendentes_qtd' => (int)($linha['pendentes_qtd'] ?? 0),
            'pendentes_valor' => (float)($linha['pendentes_valor'] ?? 0),
            'confirmadas_qtd' => (int)($linha['confirmadas_qtd'] ?? 0),
            'confirmadas_valor' => (float)($linha['confirmadas_valor'] ?? 0)
        ];
    }

    public function confirmarConciliacao($idDoacao, $idUsuario) {
        $db = new Database('doacao');
        $res = $db->execute('UPDATE doacao SET conciliada = 1, data_conciliacao = NOW(), id_usuario_conciliacao = ?
            WHERE id_doacao = ? AND status_doacao = 1 AND conciliada = 0', [(int)$idUsuario, (int)$idDoacao]);
        return $res !== false && $res->rowCount() > 0;
    }

    public function desfazerConciliacao($idDoacao) {
        $db = new Database('doacao');
        $res = $db->execute('UPDATE doacao SET conciliada = 0, data_conciliacao = NULL, id_usuario_conciliacao = NULL
            WHERE id_doacao = ? AND status_doacao = 1 AND conciliada = 1', [(int)$idDoacao]);
        return $res !== false && $res->rowCount() > 0;
    }

//BUSCAR POR ID PARA EDITAR POR ID
    public function editar()
    {
        $db = new Database('doacao');

        $res = $db->execute("UPDATE doacao SET tipo = ?, descricao = ?, valor = ?, forma_pagamento = ?, data_doacao = ?, id_projeto = ?
            WHERE id_doacao = ?", [
            $this->tipo,
            $this->descricao,
            $this->valor,
            $this->forma_pagamento,
            $this->data_doacao,
            $this->id_projeto,
            $this->id_doacao
        ]);

        return $res !== false;
    }

    public function buscarDoacaoPorId($id_doacao)
    {
         $db = new Database('doacao');
            $consulta = $db->execute("SELECT doacao.id_doacao, doador.id_doador, doador.nome, doacao.tipo, doacao.descricao, doacao.valor,
                    doacao.forma_pagamento, doacao.data_doacao, doacao.id_projeto, projeto.nome AS projeto_nome
                FROM doacao
                INNER JOIN doador ON doador.id_doador = doacao.id_doador
                LEFT JOIN projeto ON projeto.id_projeto = doacao.id_projeto
                WHERE doacao.id_doacao = ?", [(int)$id_doacao]);
            $res = $consulta ? $consulta->fetch(PDO::FETCH_ASSOC) : false;

            return $res ? $res : false;
    }

    public function atualizarStatus($id_doacao, $status) 
        {
            $db = new Database('doacao');

            $res = $db->update_in_id($id_doacao, [
                "status_doacao" => $status
            ]);

            return $res;
        }

    public function buscarPorStatus() {

        $db = new Database('doacao');

        $order = "ORDER BY status_doacao DESC";

        return $db->select_order_by($order);

    }

}