<?php

require_once __DIR__ . '/../model/Database.php';

class Relatorio
{
    private const NOME_DOADOR = "COALESCE(NULLIF(dr.nome, ''), dr.razao_social)";

    public function intervalo($dataDe, $dataAte)
    {
        $inicio = $this->dataValida($dataDe) ? $dataDe : date('Y-01-01');
        $fim = $this->dataValida($dataAte) ? $dataAte : date('Y-m-d');

        return $inicio <= $fim ? [$inicio, $fim] : [$fim, $inicio];
    }

    public function porPeriodo($inicio, $fim)
    {
        $entradas = $this->somasPorMes(
            'SELECT SUBSTR(data_doacao, 1, 7) AS mes, SUM(valor) AS total, COUNT(*) AS qtd
             FROM doacao
             WHERE status_doacao = 1 AND conciliada = 1 AND data_doacao >= ? AND data_doacao < ?
             GROUP BY SUBSTR(data_doacao, 1, 7)',
            [$inicio, $this->diaSeguinte($fim)],
            'doacao'
        );

        $saidas = $this->somasPorMes(
            'SELECT SUBSTR(data_pagamento, 1, 7) AS mes, SUM(COALESCE(valor_pago, valor)) AS total, COUNT(*) AS qtd
             FROM despesa
             WHERE status_despesa = 1 AND paga = 1 AND data_pagamento >= ? AND data_pagamento < ?
             GROUP BY SUBSTR(data_pagamento, 1, 7)',
            [$inicio, $this->diaSeguinte($fim)],
            'despesa'
        );

        $linhas = [];
        $mes = substr($inicio, 0, 7);
        $ultimo = substr($fim, 0, 7);

        while ($mes <= $ultimo) {
            $linhas[] = [
                'mes'          => $mes,
                'entradas'     => $entradas[$mes]['total'] ?? 0,
                'qtd_entradas' => $entradas[$mes]['qtd'] ?? 0,
                'saidas'       => $saidas[$mes]['total'] ?? 0,
                'qtd_saidas'   => $saidas[$mes]['qtd'] ?? 0
            ];
            $mes = date('Y-m', strtotime($mes . '-01 +1 month'));
        }

        return $linhas;
    }

    public function porProjeto($inicio, $fim, $idProjeto = 0)
    {
        $params = [$inicio, $this->diaSeguinte($fim), $inicio, $this->diaSeguinte($fim)];
        $sql = 'SELECT p.id_projeto, p.nome, p.status_projeto,
                       COALESCE(e.total, 0) AS entradas, COALESCE(e.qtd, 0) AS qtd_entradas,
                       COALESCE(s.total, 0) AS saidas, COALESCE(s.qtd, 0) AS qtd_saidas
                FROM projeto p
                LEFT JOIN (SELECT id_projeto, SUM(valor) AS total, COUNT(*) AS qtd
                           FROM doacao
                           WHERE status_doacao = 1 AND conciliada = 1 AND data_doacao >= ? AND data_doacao < ?
                           GROUP BY id_projeto) e ON e.id_projeto = p.id_projeto
                LEFT JOIN (SELECT id_projeto, SUM(COALESCE(valor_pago, valor)) AS total, COUNT(*) AS qtd
                           FROM despesa
                           WHERE status_despesa = 1 AND paga = 1 AND data_pagamento >= ? AND data_pagamento < ?
                           GROUP BY id_projeto) s ON s.id_projeto = p.id_projeto';

        if ($idProjeto > 0) {
            $sql .= ' WHERE p.id_projeto = ?';
            $params[] = $idProjeto;
        } else {
            $sql .= ' WHERE p.status_projeto = 1 OR e.qtd > 0 OR s.qtd > 0';
        }

        $sql .= ' ORDER BY p.status_projeto DESC, p.nome';

        $linhas = $this->buscarTodos($sql, $params, 'projeto');

        if ($idProjeto === 0) {
            $semProjeto = $this->semProjeto($inicio, $fim);
            if ($semProjeto['qtd_entradas'] > 0 || $semProjeto['qtd_saidas'] > 0) {
                $linhas[] = $semProjeto;
            }
        }

        return $linhas;
    }

    private function semProjeto($inicio, $fim)
    {
        $entrada = $this->buscarUm(
            'SELECT COUNT(*) AS qtd, COALESCE(SUM(valor), 0) AS total
             FROM doacao
             WHERE id_projeto IS NULL AND status_doacao = 1 AND conciliada = 1 AND data_doacao >= ? AND data_doacao < ?',
            [$inicio, $this->diaSeguinte($fim)],
            'doacao'
        );

        $saida = $this->buscarUm(
            'SELECT COUNT(*) AS qtd, COALESCE(SUM(COALESCE(valor_pago, valor)), 0) AS total
             FROM despesa
             WHERE id_projeto IS NULL AND status_despesa = 1 AND paga = 1 AND data_pagamento >= ? AND data_pagamento < ?',
            [$inicio, $this->diaSeguinte($fim)],
            'despesa'
        );

        return [
            'id_projeto'     => 'sem_projeto',
            'nome'           => 'Sem projeto',
            'status_projeto' => 1,
            'entradas'       => (float) $entrada['total'],
            'qtd_entradas'   => (int) $entrada['qtd'],
            'saidas'         => (float) $saida['total'],
            'qtd_saidas'     => (int) $saida['qtd']
        ];
    }

    public function listarProjetos()
    {
        return $this->buscarTodos('SELECT id_projeto, nome FROM projeto ORDER BY status_projeto DESC, nome', [], 'projeto');
    }

    public function porDoador($inicio, $fim, $idDoador = 0)
    {
        $params = [$inicio, $this->diaSeguinte($fim)];
        $sql = 'SELECT dr.id_doador, ' . self::NOME_DOADOR . ' AS nome, dr.cpf_cnpj, dr.tipo,
                       COUNT(d.id_doacao) AS qtd, SUM(d.valor) AS total, MAX(d.data_doacao) AS ultima
                FROM doacao d
                INNER JOIN doador dr ON dr.id_doador = d.id_doador
                WHERE d.status_doacao = 1 AND d.conciliada = 1 AND d.data_doacao >= ? AND d.data_doacao < ?';

        if ($idDoador > 0) {
            $sql .= ' AND d.id_doador = ?';
            $params[] = $idDoador;
        }

        $sql .= ' GROUP BY dr.id_doador, dr.nome, dr.razao_social, dr.cpf_cnpj, dr.tipo ORDER BY total DESC, nome';

        return $this->buscarTodos($sql, $params, 'doacao');
    }

    public function listarDoadores()
    {
        return $this->buscarTodos(
            'SELECT dr.id_doador, ' . self::NOME_DOADOR . ' AS nome FROM doador dr ORDER BY dr.status_doador DESC, nome',
            [],
            'doador'
        );
    }

    public function porFornecedor($inicio, $fim, $idFornecedor = 0)
    {
        $params = [$inicio, $this->diaSeguinte($fim)];
        $sql = "SELECT COALESCE(f.id_fornecedor, 'sem_fornecedor') AS id_fornecedor,
                       COALESCE(f.nome, 'Sem fornecedor') AS nome, f.cpf_cnpj,
                       COUNT(s.id_despesa) AS qtd, SUM(COALESCE(s.valor_pago, s.valor)) AS total,
                       MAX(s.data_pagamento) AS ultima
                FROM despesa s
                LEFT JOIN fornecedor f ON f.id_fornecedor = s.id_fornecedor
                WHERE s.status_despesa = 1 AND s.paga = 1 AND s.data_pagamento >= ? AND s.data_pagamento < ?";

        if ($idFornecedor > 0) {
            $sql .= ' AND s.id_fornecedor = ?';
            $params[] = $idFornecedor;
        }

        $sql .= " GROUP BY f.id_fornecedor, f.nome, f.cpf_cnpj ORDER BY f.id_fornecedor IS NULL, total DESC, nome";

        return $this->buscarTodos($sql, $params, 'despesa');
    }

    public function listarFornecedores()
    {
        return $this->buscarTodos(
            'SELECT id_fornecedor, nome FROM fornecedor ORDER BY status_fornecedor DESC, nome',
            [],
            'fornecedor'
        );
    }

    public function lancamentos($relatorio, $chave, $inicio, $fim)
    {
        $filtroEntrada = '';
        $filtroSaida = '';
        $paramsEntrada = [];
        $paramsSaida = [];
        $comEntradas = true;
        $comSaidas = true;

        if ($relatorio === 'periodo') {
            if (!preg_match('/^\d{4}-\d{2}$/', (string) $chave)) {
                return [];
            }
            $inicioMes = max($inicio, $chave . '-01');
            $fimMes = min($fim, date('Y-m-t', strtotime($chave . '-01')));
            [$inicio, $fim] = [$inicioMes, $fimMes];
        } elseif ($relatorio === 'projeto') {
            if ($chave === 'sem_projeto') {
                $filtroEntrada = ' AND d.id_projeto IS NULL';
                $filtroSaida = ' AND s.id_projeto IS NULL';
            } else {
                $filtroEntrada = ' AND d.id_projeto = ?';
                $filtroSaida = ' AND s.id_projeto = ?';
                $paramsEntrada[] = (int) $chave;
                $paramsSaida[] = (int) $chave;
            }
        } elseif ($relatorio === 'doador') {
            $comSaidas = false;
            $filtroEntrada = ' AND d.id_doador = ?';
            $paramsEntrada[] = (int) $chave;
        } elseif ($relatorio === 'fornecedor') {
            $comEntradas = false;
            if ($chave === 'sem_fornecedor') {
                $filtroSaida = ' AND s.id_fornecedor IS NULL';
            } else {
                $filtroSaida = ' AND s.id_fornecedor = ?';
                $paramsSaida[] = (int) $chave;
            }
        } else {
            return [];
        }

        $lancamentos = [];

        if ($comEntradas) {
            $lancamentos = array_merge($lancamentos, $this->buscarTodos(
                "SELECT d.data_doacao AS data, 'Entrada' AS movimento, d.tipo AS descricao,
                        " . self::NOME_DOADOR . " AS pessoa, COALESCE(p.nome, 'Sem projeto') AS projeto, d.valor
                 FROM doacao d
                 LEFT JOIN doador dr ON dr.id_doador = d.id_doador
                 LEFT JOIN projeto p ON p.id_projeto = d.id_projeto
                 WHERE d.status_doacao = 1 AND d.conciliada = 1 AND d.data_doacao >= ? AND d.data_doacao < ?" . $filtroEntrada,
                array_merge([$inicio, $this->diaSeguinte($fim)], $paramsEntrada),
                'doacao'
            ));
        }

        if ($comSaidas) {
            $lancamentos = array_merge($lancamentos, $this->buscarTodos(
                "SELECT s.data_pagamento AS data, 'Saída' AS movimento, s.nome AS descricao,
                        COALESCE(f.nome, 'Sem fornecedor') AS pessoa, COALESCE(p.nome, 'Sem projeto') AS projeto,
                        COALESCE(s.valor_pago, s.valor) AS valor
                 FROM despesa s
                 LEFT JOIN fornecedor f ON f.id_fornecedor = s.id_fornecedor
                 LEFT JOIN projeto p ON p.id_projeto = s.id_projeto
                 WHERE s.status_despesa = 1 AND s.paga = 1 AND s.data_pagamento >= ? AND s.data_pagamento < ?" . $filtroSaida,
                array_merge([$inicio, $this->diaSeguinte($fim)], $paramsSaida),
                'despesa'
            ));
        }

        usort($lancamentos, function ($a, $b) {
            return strcmp($a['data'], $b['data']);
        });

        return $lancamentos;
    }

    private function somasPorMes($sql, $params, $tabela)
    {
        $somas = [];

        foreach ($this->buscarTodos($sql, $params, $tabela) as $linha) {
            $somas[$linha['mes']] = ['total' => (float) $linha['total'], 'qtd' => (int) $linha['qtd']];
        }

        return $somas;
    }

    private function buscarTodos($sql, $params, $tabela)
    {
        $db = new Database($tabela);
        $res = $db->execute($sql, $params);
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    private function buscarUm($sql, $params, $tabela)
    {
        $db = new Database($tabela);
        $res = $db->execute($sql, $params);
        $linha = $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
        return $linha ?: ['qtd' => 0, 'total' => 0];
    }

    private function diaSeguinte($data)
    {
        return date('Y-m-d', strtotime($data . ' +1 day'));
    }

    private function dataValida($data)
    {
        $convertida = DateTime::createFromFormat('!Y-m-d', (string) $data);
        return $convertida && $convertida->format('Y-m-d') === $data;
    }
}
