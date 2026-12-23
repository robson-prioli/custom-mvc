let INTEGRACOES = [];
let RANKING = [];

/* ---------- período e datas ---------- */
const ini = document.getElementById('data-ini'), fim = document.getElementById('data-fim');

async function carregarDados() {
    [INTEGRACOES, RANKING] = await Promise.all(Object.values(API).map(url => fetch(url).then(r => {
        if (!r.ok) throw new Error(`${url} ? HTTP ${r.status}`);
        return r.json();
    })));
}

async function porDia(dias) {
    const json = await fetch(`/api/dashboard/integracao_graph.php?dias=${dias}`)
        .then(r => {
            if (!r.ok) throw new Error('Não foi possivel carregar dados do grafico.');
            return r.json();
        });

    return {
        rot: json.dia ?? [],
        conc: json.concluida ?? [],
        falha: json.falha ?? []
    };
}

const {
    numero: N,
    porcento: P
} = PUI.formatar;

const esc = t => String(t).replace(/[&<>"]/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;'
} [c]));

/* ---------- resumo ---------- */
function resumo() {
    console.log(INTEGRACOES);
    const rec = INTEGRACOES.reduce((a, x) => a + x.recebidas, 0);
    const conc = INTEGRACOES.reduce((a, x) => a + x.concluidas, 0);
    const atencao = INTEGRACOES.filter(x => PUI.faixa(x.concluidas, x.recebidas) === 'bad').length;
    const efic = conc / rec * 100;
    PUI.medidor(document.getElementById('medidor'), efic);
    document.getElementById('k-efic').textContent = P(efic);
    document.getElementById('k-rec').textContent = N(rec);
    document.getElementById('k-conc').textContent = N(conc);
    document.getElementById('k-falha').textContent = N(rec - conc);
    document.getElementById('k-com-trafego').textContent = `${INTEGRACOES.filter(x => x.recebidas).length} integrações com tráfego`;
    document.getElementById('k-atencao').textContent = atencao === 1 ? '1 integração pede atenção' : `${atencao} integrações pedem atenção`;
}

/* ---------- lista de integrações: o que precisa de atenção vem primeiro ---------- */
let filtro = 'todas';
const ORDEM = {
    bad: 0,
    med: 1,
    ok: 2,
    sem: 3
};

function integracoes() {
    const lista = [...INTEGRACOES]
        .map(x => ({
            ...x,
            faixa: PUI.faixa(x.concluidas, x.recebidas)
        }))
        .sort((a, b) => ORDEM[a.faixa] - ORDEM[b.faixa] || b.recebidas - a.recebidas)
        .filter(x => filtro === 'todas' || x.faixa === filtro);

    document.getElementById('integracoes').innerHTML = lista.map(x => {
        const falhas = x.recebidas - x.concluidas,
            pct = x.recebidas ? x.concluidas / x.recebidas * 100 : 0;
        const rotulo = {
            ok: 'Alta',
            med: 'Média',
            bad: 'Baixa',
            sem: 'Sem uso'
        } [x.faixa];
        const vazio = !x.recebidas;
        return `
    <a class="pui-lista-linha" ${x.link ? `href="${x.link}"` : 'data-clicavel tabindex="0"'} data-nome="${esc(x.nome)}">
      <div class="pui-item"><span class="pui-icone-caixa"><i data-pui-icone="${x.icone}"></i></span><div>${esc(x.nome)}<small>${esc(x.desc)}</small></div></div>
      <span class="pui-valor pui-esconder-celular ${vazio ? 'pui-valor--vazio' : ''}">${vazio ? '—' : N(x.recebidas)}</span>
      <span class="pui-valor pui-esconder-celular ${vazio ? 'pui-valor--vazio' : ''}">${vazio ? '—' : N(x.concluidas)}</span>
      <span class="pui-valor pui-esconder-celular ${falhas ? 'pui-valor--bad' : 'pui-valor--vazio'}">${vazio ? '—' : N(falhas)}</span>
      ${vazio
        ? `<div class="pui-barra"><span class="pui-barra-vazia">Nenhuma requisição no período</span><span class="pui-selo">Sem uso</span></div>`
        : `<div class="pui-barra pui-barra--${x.faixa}"><div class="pui-barra-trilho marcas"><i style="width:${pct}%"></i></div><b>${P(pct)}</b><span class="pui-selo pui-selo--${x.faixa}">${rotulo}</span></div>`}
      <span class="pui-seta"><i data-pui-icone="direita"></i></span>
    </a>`;
    }).join('') || '<div class="pui-bloco-corpo" style="color:var(--pui-texto-2)">Nenhuma integração neste filtro.</div>';
    PUI.iniciar(document.getElementById('integracoes')); // ativa os ícones que acabaram de entrar
    PUI.ordenarEntrada([...document.querySelectorAll('#integracoes .pui-lista-linha')]);
}
document.getElementById('filtro').addEventListener('pui:chip', e => {
    filtro = e.detail.valor;
    integracoes();
});
document.getElementById('integracoes').addEventListener('click', e => {
    const l = e.target.closest('[data-clicavel]');
    if (l) PUI.toast(`Detalhe de ${l.dataset.nome}: crie a página e coloque o link em "link"`);
});

/* ---------- gráfico ---------- */
let dias = 15;
const g = PUI.grafico('#grafico', {
    titulo: 'Requisições por dia',
    rotulos: [],
    series: [{
        nome: 'Concluídas',
        valores: [],
        cor: 'marca'
    }, {
        nome: 'Falhas',
        valores: [],
        cor: 'bad'
    }],
    formato: n => N(n) + ' requisições'
});

/* ---------- ranking ---------- */
function ranking() {
    document.getElementById('ranking').innerHTML =
        RANKING.map(r => `<li><div><b>${esc(r[0])}</b><small>${esc(r[1])}</small></div><span class="pui-valor">${N(r[2])}</span></li>`).join('');
}



async function aplicarPeriodo(n) {
    dias = n;
    const f = new Date(),
        i = new Date();
    i.setDate(f.getDate() - (n - 1));
    ini.value = i.toISOString().slice(0, 10);
    fim.value = f.toISOString().slice(0, 10);
    document.getElementById('subtitulo').textContent = `Requisições recebidas por integração de ${i.toLocaleDateString('pt-BR')} a ${f.toLocaleDateString('pt-BR')}`;

    const d = await porDia(Math.max(n, 2));

    g.atualizar({
        rotulos: d.rot,
        series: [{
            nome: 'Concluídas',
            valores: d.conc,
            cor: 'marca'
        }, {
            nome: 'Falhas',
            valores: d.falha,
            cor: 'bad'
        }]
    });
    document.getElementById('ao-vivo').puiMarcar();
}
document.getElementById('periodo').addEventListener('pui:segmento', e => aplicarPeriodo(Number(e.detail.valor)));
document.getElementById('exportar').addEventListener('click', () => PUI.toast('Planilha exportada', 'ok'));

/* ---------- atualização automática a cada 60 s ---------- */
setInterval(() => document.getElementById('ao-vivo').puiMarcar(), 60000);

/* ---------- carregamento: cada bloco aparece quando os dados dele chegam ----------
   Aqui os tempos são simulados. No sistema real, chame PUI.esqueleto(bloco, false)
   no fim de cada fetch: quem responder primeiro aparece primeiro. */
const BLOCOS = {
    resumo: '#resumo',
    integracoes: '#bloco-integracoes',
    grafico: '#bloco-grafico',
    ranking: '#bloco-ranking'
};
Object.values(BLOCOS).forEach(b => PUI.esqueleto(b, true));

async function atualiza() {
    await carregarDados();

    resumo();
    integracoes();
    aplicarPeriodo(15);
    ranking();
}

const espera = ms => new Promise(r => setTimeout(r, ms));
espera(600).then(() => PUI.esqueleto(BLOCOS.resumo, false)); // ex.: fetch('resumo.php')
espera(900).then(() => PUI.esqueleto(BLOCOS.integracoes, false)); // ex.: fetch('integracoes.php')
espera(1200).then(() => PUI.esqueleto(BLOCOS.grafico, false)); // ex.: fetch('por-dia.php')
espera(1400).then(() => PUI.esqueleto(BLOCOS.ranking, false)); // ex.: fetch('ranking.php') 

atualiza();