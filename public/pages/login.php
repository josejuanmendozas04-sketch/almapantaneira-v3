<!DOCTYPE html>
<html lang="pt-br">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="../css/style-unico.css">
    <link rel="stylesheet" href="../css/login.css">
    <meta name="description" content="Acesso ao sistema de gestão do Instituto Alma Pantaneira.">
    <link rel="icon" type="image/png" href="../imgs/logo1.png">
    <title>Login - Alma Pantaneira</title>
</head>

<body class="tela-login">

    <main class="login-split">

        <!-- Lado esquerdo: o logo se desenha sozinho e depois aparece colorido -->
        <section class="login-arte" aria-label="Alma Pantaneira">
            <div class="arte-conteudo">
                <svg class="arte-logo" viewBox="0 0 700 696" role="img" aria-label="Logo Médicos do Pantanal">
                    <image class="logo-real" href="../imgs/logo-login.webp" x="0" y="0" width="700" height="696"></image>
                    <g class="tracos" fill="none" stroke-linejoin="round" stroke-linecap="round">
                        <path class="traco t-mapa" pathLength="1" style="--atraso:0.00s" d="M156,44 126,84 77,84 87,143 38,260 42,272 44,272 50,280 56,292 48,298 44,298 41,303 28,311 32,321 31,327 35,328 43,347 43,353 46,354 53,370 53,374 50,377 41,379 41,381 51,379 57,380 55,403 53,404 54,414 48,470 106,490 131,489 140,498 139,503 144,502 168,523 194,540 233,558 268,567 271,572 285,638 354,629 381,656 384,656 412,589 418,582 423,583 422,577 473,518 496,506 500,502 524,488 536,478 544,478 543,473 563,458 563,455 592,397 629,332 660,311 669,232 603,194 554,174 548,173 547,171 542,173 512,173 511,144 483,144 481,142 481,94 474,95 470,93 463,97 420,102 414,100 414,95 432,84 432,46 429,46 399,65 393,66 392,69 382,74 369,69 371,52 369,52 365,67 348,65 323,70 317,40 315,40 310,72 303,74 265,57 263,53 258,54 217,35 213,35 197,44Z" />
                        <circle class="traco t-anel" pathLength="1" style="--atraso:0.26s" cx="316" cy="327" r="244" transform="rotate(-90 316 327)" />
                        <circle class="traco t-anel" pathLength="1" style="--atraso:0.38s" cx="316" cy="327" r="232" transform="rotate(-90 316 327)" />
                        <circle class="traco t-anel" pathLength="1" style="--atraso:0.49s" cx="316" cy="327" r="140" transform="rotate(-90 316 327)" />
                        <circle class="traco t-anel" pathLength="1" style="--atraso:0.60s" cx="316" cy="327" r="125" transform="rotate(-90 316 327)" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:0.68s" d="M165,170 155,183 154,189 172,214 173,218 170,219 136,210 125,226 125,228 167,258 174,261 181,252 181,250 159,234 159,232 162,231 187,238 191,238 196,231 196,227 181,205 181,202 184,201 203,215 208,214 214,205 214,203 170,172Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:0.73s" d="M211,116 207,117 197,124 197,141 199,141 207,136Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:0.78s" d="M332,112 331,110 316,110 316,141 315,142 312,141 312,135 308,123 299,114 292,112 280,112 279,113 272,113 266,115 251,117 259,172 256,173 253,168 250,168 228,183 224,183 221,179 221,176 245,160 245,158 239,149 234,150 214,164 212,164 208,159 209,156 233,141 233,138 227,129 221,131 218,134 189,152 187,154 187,156 215,198 216,202 221,204 256,181 259,176 289,172 303,167 310,160 313,151 316,152 316,170 332,170Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:0.83s" d="M270,128 289,127 294,131 296,137 297,149 296,152 292,156 285,159 280,159 279,160 274,160 273,159 270,134 269,133Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:0.89s" d="M344,129 339,143 338,156 342,166 352,174 367,179 382,179 388,176 391,176 393,184 399,194 410,203 423,209 435,209 442,206 451,198 457,189 460,180 459,167 455,160 447,152 441,148 430,143 416,143 413,144 402,153 394,166 393,172 391,174 389,174 383,164 368,165 358,160 355,156 354,152 355,145 359,136 366,131 374,131 380,133 387,140 391,140 401,134 399,129 389,121 372,116 362,116 355,118Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:0.94s" d="M422,158 428,158 437,163 441,167 444,173 444,177 442,182 438,188 430,194 424,194 419,192 410,184 408,180 408,175 410,170 414,164Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:0.99s" d="M482,192 473,192 467,195 460,202 459,205 460,216 469,235 469,240 466,243 464,243 458,237 453,229 450,220 450,212 436,212 437,224 443,238 449,247 457,255 463,258 470,258 477,255 484,248 485,245 485,239 483,232 474,213 474,211 477,208 480,208 487,216 491,225 492,232 507,232 505,221 499,209 491,198Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.04s" d="M534,303 520,302 520,330 519,331 473,330 473,346 533,347 533,309 534,308Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.09s" d="M485,379 486,378 503,378 504,382 500,392 496,391 485,381Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.15s" d="M532,361 487,363 486,364 468,364 463,377 463,381 508,420 512,421 516,411 516,407 511,403 511,399 518,379 520,377 527,377 528,376Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.20s" d="M457,397 450,406 450,409 471,426 471,428 470,429 433,428 423,440 423,442 468,478 470,478 477,470 478,466 454,447 454,445 455,444 496,445 504,436 504,433 461,398Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.25s" d="M411,473 414,472 426,481 427,484 417,491 415,491 412,484Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.30s" d="M406,450 394,458 394,464 397,474 397,479 404,510 405,520 409,521 418,515 418,506 421,503 438,492 441,492 445,495 449,495 459,488 459,486 413,453Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.36s" d="M390,465 386,465 336,480 339,493 343,493 354,489 358,489 360,491 367,518 370,525 371,532 386,528 386,523 375,488 375,484 393,478 393,474Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.41s" d="M275,477 274,479 274,491 273,492 273,505 272,506 272,519 271,520 270,536 285,537 287,505 290,504 312,539 327,540 332,481 331,480 317,480 315,508 312,509 292,478 290,477Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.46s" d="M242,483 245,484 245,495 244,496 244,501 240,502 231,498 230,495Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.52s" d="M245,461 200,504 200,507 202,507 211,512 213,512 218,507 221,507 239,516 241,516 243,518 243,526 255,532 258,532 260,467Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.57s" d="M195,424 156,465 156,468 165,476 167,476 177,466 179,466 191,478 197,482 202,484 213,484 218,481 226,473 229,467 229,458 224,449 198,424Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.62s" d="M197,445 200,445 213,458 213,463 207,469 200,468 188,457 188,454Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.67s" d="M146,382 156,383 163,391 166,399 166,403 164,408 157,414 150,417 140,416 134,410 130,400 130,396 132,391 139,385Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.72s" d="M100,310 103,344 108,357 115,363 121,365 137,365 138,366 137,369 125,375 117,385 116,401 119,411 123,419 132,429 140,433 152,433 169,426 178,417 181,409 181,399 178,389 173,379 165,370 159,367 148,366 147,365 148,362 152,361 157,357 160,352 162,345 162,324 161,323 160,306Z" />
                        <path class="traco t-letra" pathLength="1" style="--atraso:1.78s" d="M146,323 148,328 148,339 147,343 142,348 123,349 119,346 116,340 116,334 115,333 115,326 116,325Z" />
                        <path class="traco t-bandeira" pathLength="1" style="--atraso:1.65s" d="M315,231 171,323 170,327 203,348 204,350 211,353 228,365 232,366 234,369 254,380 264,388 280,397 281,399 285,400 293,407 297,408 316,421 319,421 356,396 360,395 372,386 377,384 378,382 399,370 400,368 404,367 406,364 423,353 426,353 434,346 449,338 450,336 465,327 465,325 319,231Z" />
                        <path class="traco t-bandeira" pathLength="1" style="--atraso:1.84s" d="M306,261 319,260 332,262 341,265 355,273 364,281 373,293 377,301 381,316 380,340 376,352 368,365 350,381 340,386 325,390 303,389 293,386 280,379 267,367 261,359 256,349 252,334 253,311 256,302 265,286 278,273 292,265Z" />
                    </g>
                </svg>

                <svg class="arte-titulo" viewBox="0 0 560 90" role="img" aria-label="Alma Pantaneira">
                    <text x="280" y="66" text-anchor="middle">Alma Pantaneira</text>
                </svg>
                <p class="arte-subtitulo">Médicos do Pantanal</p>
            </div>
        </section>

        <!-- Lado direito: acesso ao sistema -->
        <section class="login-acesso">
            <div class="login-card">

                <p class="login-sobretitulo">Gestão financeira</p>
                <h1>Bem-vindo de volta</h1>
                <p class="login-descricao">Entre com seu e-mail ou CPF e sua senha para acessar o sistema.</p>

                <form id="formCadastro" action="../action/login.php" method="POST">

                    <div class="alert alert-sucesso <?php echo (isset($_GET['sucesso']) && $_GET['sucesso'] === 'senha') ? 'visivel' : ''; ?>" role="alert">
                        Senha alterada com sucesso! Faça login com a nova senha.
                    </div>

                    <div class="alert alert-warning <?php echo (isset($_GET['erro']) && $_GET['erro'] == 1) ? 'visivel' : ''; ?>" role="alert">
                        E-mail ou senha incorretos. Verifique seus dados!
                    </div>

                    <div class="input">
                        <label for="email">E-mail/CPF</label>
                        <div class="campo-icone">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4z" /><path d="m4 7 8 6 8-6" /></svg>
                            <input type="text" id="email" name="email" placeholder="Digite seu Email ou CPF" autocomplete="username">
                        </div>
                    </div>
                    <div class="input">
                        <label for="senha">Senha</label>
                        <div class="campo-icone">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                            <input type="password" id="senha" name="senha" placeholder="Digite sua Senha" autocomplete="current-password">
                        </div>
                    </div>

                    <div class="esqueceu-senha">
                        <a href="recuperacao-senha.php">Esqueceu sua Senha?</a>
                    </div>

                    <div class="entrar">
                        <button name="REQUEST_METHOD" type="submit">
                            Entrar
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
                        </button>
                    </div>

                </form>

                <p class="login-ajuda">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></svg>
                    Problemas para entrar? Fale com o administrador do sistema.
                </p>
            </div>
        </section>

    </main>

    <script>
        /* O logo se desenha uma vez ao abrir a tela e fica pronto. Quem prefere
           menos movimento (configuração do sistema) já vê o logo pronto. */
        (function () {
            var arte = document.querySelector(".login-arte");
            if (!arte || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            arte.classList.add("desenhando");
        })();
    </script>
</body>

</html>
