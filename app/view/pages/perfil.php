<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;

$scriptsPagina = [
    "../js/perfil-comum.js",
    "../js/carregar-perfil.js"
];

echo loadHeader("Perfil - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/perfil.css">

                <section class="content-header">
                    <div>
                        <h1>Meu Perfil</h1>
                        <p>Visualize suas informações pessoais</p>
                    </div>
                </section>

                <section class="card edit-doacao-card">

                    <div class="edit-card-header">
                        <h2 class="edit-h2"> Dados Pessoais </h2>

                        <a href="edicao-perfil.php" class="btn-outline">
                            <i class="bi bi-pencil-square"></i> Editar Perfil
                        </a>
                    </div>

                    <div class="avatar-wrapper">
                        <div class="avatar-container">
                            <div class="edit-card-icon">
                                <i class="bi bi-person-fill" id="iconePerfil"></i>
                                <img id="fotoPerfil" alt="Foto de Perfil" style="display:none;">
                            </div>
                        </div>
                    </div>

                    <form onsubmit="return false;">
                        <div class="edit-form-grid">
                            <div class="form-field-perfil">
                                <label for="nome">Nome Completo</label>
                                <input type="text" class="input-view" id="nome" readonly>
                            </div>

                            <div class="form-field-perfil">
                                <label for="cpf">CPF</label>
                                <input type="text" class="input-view" id="cpf" readonly>
                            </div>

                            <div class="form-field-perfil">
                                <label for="telefone">Telefone</label>
                                <input type="text" class="input-view" id="telefone" readonly>
                            </div>

                            <div class="form-field-perfil">
                                <label for="tipo">Cargo</label>
                                <input type="text" class="input-view" id="tipo" readonly>
                            </div>

                            <div class="form-field-perfil">
                                <label for="email">Email</label>
                                <input type="email" class="input-view" id="email" readonly>
                            </div>

                            <div class="form-field-perfil">
                                <label id="rotuloStatus">Status da Conta</label>
                                <div class="status-view" aria-labelledby="rotuloStatus">
                                    <span id="status_conta"></span>
                                </div>
                            </div>
                        </div>

                        <div class="perfil-nota">
                            <strong>Nota:</strong>
                            Para alterar Email, CPF ou Cargo, entre em contato com o administrador do sistema.
                        </div>
                    </form>

                </section>

<?= loadFooter() ?>
