<!DOCTYPE html>
<html lang="pt-BR">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Dashboard de consumo — Painel de integrações</title>
    <link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../css/painel-ui.css">
    <style>
        :root {
            --pui-principal: #26304F;
            --pui-destaque: #BF9152;
        }

        /* única regra própria da página: proporção das duas colunas de baixo */
        .duas {
            --pui-colunas: 2;
            grid-template-columns: 2fr 1fr
        }

        @media (max-width:1100px) {
            .duas {
                grid-template-columns: 1fr
            }
        }
    </style>
</head>

<body>
    <div class="pui-app">

        <!-- ===== MENU ===== -->
        <aside class="pui-menu" data-pui="menu">
            <div class="pui-menu-marca"><img src="logo.png" alt="GruPag" data-pui-logo="claro"><small>Painel de integrações</small></div>
            <label class="pui-menu-busca"><i data-pui-icone="busca"></i><input placeholder="Buscar no menu" aria-label="Buscar no menu"></label>
            <nav>
                <div class="pui-grupo">
                    <button><i data-pui-icone="rede"></i>Gestão de integrações</button>
                    <ul>
                        <li><a href="/dashboard" aria-current="page">Dashboard de consumo</a></li>
                        <li><a href="/dashboard/debito-direto">Débito veicular <span class="pui-contador">3</span></a></li>
                    </ul>
                </div>
            </nav>
            <div class="pui-menu-usuario">
                <div class="pui-avatar">RP</div>
                <div><b>Robson Prioli</b><small>Administrador</small></div>
                <a class="sair" href="login.html" title="Sair" aria-label="Sair"><i data-pui-icone="sair"></i></a>
            </div>
        </aside>
        <?= $this->section('content') ?>

        <script src="../js/painel-ui.js"></script>
        <script src="../js/comum.js"></script>

        <?php if ($_SERVER['PATH_INFO'] === '/dashboard/debito-direto'): ?>
            <script src="../js/dashboard/debito-direto.js"></script>
        <?php else: ?>
            <script src="../js/dashboard.js"></script>
        <?php endif; ?>

    </div>
</body>

</html>