<?php $this->layout('login-layout'); ?>

<section class="pui-login">
    <div class="pui-login-arte" aria-hidden="true">
        <img src="./img/inov-logo-claro.svg" alt="">
        <svg class="pui-hexes" viewBox="0 0 600 600" fill="none" stroke-linejoin="round">
            <path d="M230 70 L370 150 L370 310 L230 390 L90 310 L90 150 Z" stroke="var(--pui-hex)" stroke-width="2" />
            <path d="M330 210 L470 290 L470 450 L330 530 L190 450 L190 290 Z" stroke="var(--pui-destaque)" stroke-width="2" />
            <path d="M230 120 L326 175 L326 285 L230 340 L134 285 L134 175 Z" stroke="var(--pui-hex)" stroke-width="1.5" />
            <path d="M330 260 L426 315 L426 425 L330 480 L234 425 L234 315 Z" stroke="var(--pui-destaque)" stroke-width="1.5" opacity=".55" />
            <path d="M230 170 L283 200 L283 260 L230 290 L177 260 L177 200 Z" stroke="var(--pui-hex)" stroke-width="1" />
            <path d="M330 310 L383 340 L383 400 L330 430 L277 400 L277 340 Z" stroke="var(--pui-destaque)" stroke-width="1" opacity=".35" />
        </svg>
        <h1>Painel de <span>integrações</span></h1>
        <div class="pui-login-rodape">
            <div><b>9</b>integrações ativas</div>
            <div><b>24/7</b>monitoramento</div>
        </div>
    </div>

    <div class="pui-login-form">
        <form method="post" data-pui="validar" id="form-login">
            <img class="pui-logo" src="./img/inov-logo.svg" alt="Inov">
            <h2>Entrar no painel</h2>
            <p class="pui-sub">Use o e-mail cadastrado pelo administrador.</p>

            <?php
            /** INFOME: error php */
            if (!empty($_SESSION['error_message'])) {
                echo "<div class=\"pui-alerta pui-alerta--erro\">E-mail ou senha incorretos.</div>";
                unset($_SESSION['error_message']);
            }
            ?>

            <div class="pui-campo">
                <label for="email">E-mail</label>
                <div class="pui-inp"><input id="email" name="email" type="email" autocomplete="username" placeholder="voce@empresa.com.br" required data-pui-msg="Digite seu e-mail."></div>
            </div>

            <div class="pui-campo">
                <label for="senha">Senha</label>
                <div class="pui-inp" data-pui="senha"><input id="senha" name="senha" type="password" autocomplete="current-password" placeholder="Sua senha" required data-pui-msg="Digite sua senha."></div>
            </div>

            <div class="pui-entre" style="margin:4px 0 24px">
                <label class="pui-check"><input type="checkbox" name="lembrar" value="1"> Lembrar este dispositivo por 7 dias</label>
                <a class="pui-btn pui-btn--link" href="redefinir-senha.php" style="font-size:13px">Esqueci a senha</a>
            </div>

            <button class="pui-btn pui-btn--primario pui-btn--g pui-btn--bloco" type="submit">Entrar</button>
        </form>
    </div>
</section>