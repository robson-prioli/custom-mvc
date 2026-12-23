<?php $this->layout('dashboard-layout'); ?>

<main class="pui-main">
  <!-- ===== TOPO ===== -->
  <div class="pui-topo">
    <button class="pui-menu-botao" data-pui-alternar-menu aria-label="Abrir menu"><i data-pui-icone="menu"></i></button>
    <div class="pui-migalha">Gestão de integrações / <b>Monitoramento</b></div>
    <div class="pui-topo-dir">
      <span class="pui-ao-vivo" data-pui="ao-vivo" id="ao-vivo"></span>
    </div>
  </div>

  <div class="pui-pagina" data-pui="entrada">
    <!-- ===== TÍTULO ===== -->
    <div class="pui-cab">
      <div>
        <h1>Consultas de débitos síncronas</h1>
        <p>Débito Direto · requisições individuais e tempo de resposta</p>
      </div>
      <div class="pui-cab-acoes">
        <label class="pui-datas"><i data-pui-icone="calendario"></i><input type="date" id="data-ini" aria-label="Data inicial" value="2026-12-18"> até <input type="date" id="data-fim" aria-label="Data final" value="2026-12-18"></label>
        <button class="pui-btn" id="exportar"><i data-pui-icone="baixar"></i>Exportar</button>
        <button class="pui-btn pui-btn--primario" id="atualizar"><i data-pui-icone="atualizar"></i>Atualizar</button>
      </div>
    </div>

    <!-- ===== INDICADORES ===== -->
    <div class="pui-kpis" id="indicadores">
      <div class="pui-kpi pui-kpi--marca">
        <div class="pui-kpi-rot">Requisições</div>
        <div class="pui-kpi-val" id="k-req" data-pui-contar></div>
      </div>
      <div class="pui-kpi pui-kpi--ok">
        <div class="pui-kpi-rot">Concluídas</div>
        <div class="pui-kpi-val" id="k-conc" data-pui-contar></div>
      </div>
      <div class="pui-kpi pui-kpi--bad">
        <div class="pui-kpi-rot">Não concluídas</div>
        <div class="pui-kpi-val" id="k-falha" data-pui-contar></div>
      </div>
      <div class="pui-kpi" id="k-efic-box">
        <div class="pui-kpi-rot">Eficiência</div>
        <div class="pui-kpi-val" id="k-efic" data-pui-contar></div>
      </div>
      <div class="pui-kpi pui-kpi--destaque">
        <div class="pui-kpi-rot">Bilhetagem</div>
        <div class="pui-kpi-val" id="k-bil" data-pui-contar></div>
      </div>
    </div>

    <!-- ===== TABELA ===== -->
    <div class="pui-bloco" id="bloco-tabela">
      <div class="pui-filtros">
        <label class="pui-inp pui-inp--p" style="min-width:280px"><i data-pui-icone="busca"></i><input data-pui-busca="#consultas" placeholder="Buscar por placa, parceiro ou mensagem"></label>
        <div class="pui-segmentado" data-pui="segmentado" id="f-status" aria-label="Status" style="margin-left:auto">
          <button data-valor="" class="ativo">Todas</button><button data-valor="Concluída">Concluídas</button><button data-valor="Falha">Falhas</button>
        </div>
      </div>
      <div class="pui-tabela-wrap">
        <table class="pui-tabela" id="consultas" data-pui="tabela paginar" data-por-pagina="10" data-opcoes="10,25,50">
          <thead>
            <tr>
              <th data-ordenar="numero">ID</th>
              <th data-ordenar>Parceiro</th>
              <th>Placa</th>
              <th data-ordenar>Tipo</th>
              <th data-ordenar>Status</th>
              <th>Mensagem</th>
              <th data-ordenar="numero" class="pui-num">Tempo (ms)</th>
              <th data-ordenar>Data e hora</th>
            </tr>
          </thead>
          <tbody id="linhas"></tbody>
        </table>
      </div>
    </div>
  </div>
</main>
</div>

<!-- ===== PAINEL LATERAL ===== -->
<aside class="pui-gaveta" id="detalhe" tabindex="-1" aria-labelledby="d-titulo">
  <header>
    <div>
      <h3 id="d-titulo">Consulta</h3>
      <div id="d-selo" style="margin-top:6px"></div>
    </div>
    <button data-pui-fechar aria-label="Fechar">×</button>
  </header>
  <div class="pui-gaveta-corpo">
    <dl class="pui-dados" id="d-dados"></dl>
    <div class="pui-json">
      <pre id="d-json"></pre><button data-pui-copiar="#d-json" data-pui-aviso="JSON copiado">Copiar</button>
    </div>
  </div>
  <footer>
    <button class="pui-btn pui-btn--primario" id="reenviar">Reenviar consulta</button>
    <button class="pui-btn" data-pui-fechar>Fechar</button>
  </footer>
</aside>
