<?php $this->layout('dashboard-layout'); ?>

<main class="pui-main">
    <!-- ===== TOPO ===== -->
    <div class="pui-topo">
        <button class="pui-menu-botao" data-pui-alternar-menu aria-label="Abrir menu"><i data-pui-icone="menu"></i></button>
        <div class="pui-migalha">Gestão de integrações / <b>Dashboard de consumo</b></div>
        <div class="pui-topo-dir">
            <span class="pui-ao-vivo" data-pui="ao-vivo" id="ao-vivo"></span>
            <div class="pui-segmentado" data-pui="segmentado" id="periodo" aria-label="Período">
                <button data-valor="1">Hoje</button>
                <button data-valor="7">7 dias</button>
                <button data-valor="15" class="ativo">15 dias</button>
                <button data-valor="30">30 dias</button>
            </div>
        </div>
    </div>

    <div class="pui-pagina" data-pui="entrada">
        <!-- ===== TÍTULO ===== -->
        <div class="pui-cab">
            <div>
                <h1>Dashboard de consumo</h1>
                <p id="subtitulo">Requisições recebidas por integração</p>
            </div>
            <div class="pui-cab-acoes">
                <label class="pui-datas"><i data-pui-icone="calendario"></i><input type="date" id="data-ini" aria-label="Data inicial"> até <input type="date" id="data-fim" aria-label="Data final"></label>
                <select class="pui-select" id="cliente" aria-label="Cliente ou parceiro" style="min-width:210px">
                    <option value="">Todos os clientes e parceiros</option>
                    <option>Melius Pagamentos</option>
                    <option>AutoQuita</option>
                    <option>Loja Opah</option>
                </select>
                <button class="pui-btn" id="exportar"><i data-pui-icone="baixar"></i>Exportar</button>
            </div>
        </div>

        <!-- ===== RESUMO (o primeiro indicador tem o medidor) ===== -->
        <div class="pui-kpis" id="resumo">
            <div class="pui-kpi">
                <div class="pui-kpi-medidor">
                    <span class="pui-medidor" data-pui="medidor" id="medidor" data-valor="0"></span>
                    <div>
                        <div class="pui-kpi-rot">Eficiência geral</div>
                        <div class="pui-kpi-val" id="k-efic" data-pui-contar>–</div>
                        <div class="pui-kpi-var sobe">+1,8 pp vs. 15 dias anteriores</div>
                    </div>
                </div>
            </div>
            <div class="pui-kpi">
                <div class="pui-kpi-rot">Requisições recebidas</div>
                <div class="pui-kpi-val" id="k-rec" data-pui-contar>–</div>
                <div class="pui-kpi-var sobe">+12% vs. período anterior</div>
            </div>
            <div class="pui-kpi">
                <div class="pui-kpi-rot">Concluídas</div>
                <div class="pui-kpi-val" id="k-conc" data-pui-contar>–</div>
                <div class="pui-kpi-var" id="k-com-trafego"></div>
            </div>
            <div class="pui-kpi">
                <div class="pui-kpi-rot">Não concluídas</div>
                <div class="pui-kpi-val" style="color:var(--pui-bad)" id="k-falha" data-pui-contar>–</div>
                <div class="pui-kpi-var desce" id="k-atencao"></div>
            </div>
        </div>

        <!-- ===== INTEGRAÇÕES ===== -->
        <div class="pui-bloco" id="bloco-integracoes">
            <div class="pui-bloco-cab">
                <h2>Integrações</h2>
                <div class="pui-dir pui-chips" data-pui-chips id="filtro">
                    <button class="pui-chip ativo" data-valor="todas">Todas</button>
                    <button class="pui-chip" data-valor="bad">Atenção</button>
                    <button class="pui-chip" data-valor="med">Média</button>
                    <button class="pui-chip" data-valor="ok">Saudáveis</button>
                    <button class="pui-chip" data-valor="sem">Sem uso</button>
                </div>
            </div>
            <div class="pui-lista-linha pui-lista-cab">
                <span>Integração</span><span class="pui-esconder-celular">Recebidas</span><span class="pui-esconder-celular">Concluídas</span><span class="pui-esconder-celular">Falhas</span><span>Eficiência</span><span></span>
            </div>
            <div id="integracoes"></div>
            <div class="pui-bloco-rodape pui-legenda">
                <span class="ok"><i></i>Alta: 90% ou mais</span>
                <span class="med"><i></i>Média: 70% a 89%</span>
                <span class="bad"><i></i>Baixa: abaixo de 70%</span>
                <span class="sem"><i></i>Sem requisições no período</span>
            </div>
        </div>

        <!-- ===== GRÁFICO + RANKING ===== -->
        <div class="pui-grade duas">
            <div class="pui-bloco" style="margin-bottom:0" id="bloco-grafico">
                <div class="pui-bloco-cab">
                    <h2>Requisições por dia</h2>
                    <div class="pui-dir pui-legenda"><span class="marca" style="--pui-leg-cor:var(--pui-marca)"><i></i>Concluídas</span><span class="bad"><i></i>Falhas</span></div>
                </div>
                <div class="pui-bloco-corpo">
                    <div class="pui-grafico" id="grafico"></div>
                </div>
            </div>
            <div class="pui-bloco" style="margin-bottom:0" id="bloco-ranking">
                <div class="pui-bloco-cab">
                    <h2>Parceiros que mais consomem</h2>
                </div>
                <ol class="pui-ranking" id="ranking"></ol>
            </div>
        </div>
    </div>
</main>