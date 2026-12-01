<?php 
function loadHeader($title, $scriptsExtras = []) {
    // Se por acaso vier nulo por algum motivo, garantimos que vira array
    if (!is_array($scriptsExtras)) {
        $scriptsExtras = [$scriptsExtras]; 
    }

    // Inclui a autenticação primeiro para garantir que executa sessões ou redirecionamentos antes de gerar HTML
    require_once '../../../public/includes/autenticacao.php';

    // Inicia o buffer de saída para capturar o sidebar
    ob_start();
    include "../components/sidebar.php";
    $sidebar = ob_get_clean();

    // Inicia o buffer de saída para capturar o menu superior
    ob_start();
    include "../components/menu-superior.php";
    $menuSuperior = ob_get_clean();
    
    $scriptsHtml = '';

    foreach ($scriptsExtras as $script) {
        // echo '<script> ' . $script . '</script>';
        $scriptsHtml .= '<script src="' . $script . '" defer></script>' . "\n";
    }

    // Retorna a string HTML limpa concatenada com os componentes capturados
    return '<!DOCTYPE html> 
    <html lang="pt-br"> 
    <head> 
        <meta charset="UTF-8"> 
        <meta name="viewport" content="width=device-width, initial-scale=1.0"> 
        <meta name="description" content="Sistema de gestão do Instituto Alma Pantaneira: doadores, doações, despesas, projetos e relatórios financeiros.">
        <link rel="icon" type="image/png" href="../imgs/logo-alma-pantaneira.png">
        <title>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</title> 
        <script>
            (function () {
                try {
                    var raiz = document.documentElement;
                    if (localStorage.getItem("temaSistema") === "escuro") raiz.setAttribute("data-tema", "escuro");
                    var fonte = localStorage.getItem("fonteSistema");
                    if (fonte && fonte !== "0") raiz.setAttribute("data-fonte", fonte);
                } catch (e) { }
            })();
        </script>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"> 
        <link rel="stylesheet" href="../css/estilo-padrao/global.css"> 
        <link rel="stylesheet" href="../css/estilo-padrao/layout.css"> 
        <link rel="stylesheet" href="../css/estilo-padrao/forms.css"> 
        <link rel="stylesheet" href="../css/estilo-padrao/buttons.css"> 
        <link rel="stylesheet" href="../css/estilo-padrao/perfil.css"> 
        <link rel="stylesheet" href="../css/estilo-padrao/listagem.css">
        <link rel="stylesheet" href="../css/estilo-padrao/modal-categoria.css">
        <link rel="stylesheet" href="../css/estilo-padrao/calendario.css">
        <link rel="stylesheet" href="../css/dashboard.css">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=optional">
        <link rel="stylesheet" href="../css/estilo-padrao/tema.css">
        <script defer src="../js/sidebar.js"></script>
        <script defer src="../js/calendario.js"></script>
        <script defer src="../js/acessibilidade.js"></script> ' . 
        $scriptsHtml . '
    </head> 
    <body> 
        <div class="app-layout"> ' 
            . $sidebar . 
            ' <div class="app-main"> ' 
            . $menuSuperior . 
            ' <main class="main-content">'; 
}