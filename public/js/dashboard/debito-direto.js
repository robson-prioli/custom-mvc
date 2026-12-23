const PARC = ['Melius Pagamentos', 'AutoQuita', 'Despachante Curitiba'];
const TIPOS = ['IPVA', 'Licenciamento', 'Multas', 'DPVAT'];
const PLACAS = ['RTB2C41', 'QAZ9H12', 'BEE4R77', 'FXT1A09', 'MOP3K55', 'GHJ8L20', 'PRS6D33', 'KLM0Z81', 'TUV7B46', 'ABC1D23', 'DEF4G56', 'JNM2S90', 'HXA3F18', 'LPO8C27', 'WER5T64', 'ZXC2V39', 'NMB7Q51', 'YTR4E86', 'UIO9P13', 'SDF6G72', 'QWE1R25', 'VBN8M40', 'CVB5N93', 'GHJ2K67', 'RTY7U30', 'ASD4F58', 'POI1U84'];
const dados = PLACAS.map((placa, i) => {
    const falha = [4, 9, 15, 22].includes(i);
    const t = falha ? (i === 4 ? 30012 : 412 + i) : 180 + ((i * 97) % 640);
    const min = 59 - i * 2;
    return {
        id: 48210 - i,
        parceiro: PARC[i % 3],
        placa,
        tipo: TIPOS[i % 4],
        status: falha ? 'Falha' : 'Concluída',
        mensagem: falha ? (i === 4 ? 'Tempo limite do Detran excedido' : 'Placa não encontrada na base') : 'Consulta realizada',
        tempo: t,
        endpoint: '/v1/debitos/sincrono',
        data: `18/12/2026 ${String(15 - Math.floor((59 - min) / 60)).padStart(2, '0')}:${String(((min % 60) + 60) % 60).padStart(2, '0')}`
    };
});

const {
    numero: fmt,
    porcento
} = PUI.formatar;
const esc = t => String(t).replace(/[&<>"]/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;'
} [c]));
const selo = s => `<span class="pui-selo ${s === 'Falha' ? 'pui-selo--bad' : 'pui-selo--ok'}">${s}</span>`;
const tabela = document.getElementById('consultas');

// indicadores
const conc = dados.filter(d => d.status === 'Concluída').length,
    efic = conc / dados.length * 100;
document.getElementById('k-req').textContent = fmt(dados.length);
document.getElementById('k-conc').textContent = fmt(conc);
document.getElementById('k-falha').textContent = fmt(dados.length - conc);
document.getElementById('k-efic').textContent = porcento(efic);
document.getElementById('k-efic-box').classList.add('pui-kpi--' + PUI.faixa(efic));
document.getElementById('k-bil').textContent = fmt(conc);

// linhas (depois de trocar o tbody, avise a paginação com puiPaginar())
let status = '';

function desenharLinhas() {
    document.getElementById('linhas').innerHTML = dados.filter(d => !status || d.status === status).map(d => `
    <tr data-clicavel data-id="${d.id}" tabindex="0">
      <td>${d.id}</td><td>${esc(d.parceiro)}</td><td><span class="pui-placa">${d.placa}</span></td><td>${d.tipo}</td>
      <td>${selo(d.status)}</td><td>${esc(d.mensagem)}</td>
      <td class="pui-num" ${d.tempo > 1000 ? 'style="color:var(--pui-med);font-weight:600"' : ''}>${fmt(d.tempo)}</td><td>${d.data}</td>
    </tr>`).join('');
    tabela.puiPaginar({
        pagina: 1
    });
}
document.getElementById('f-status').addEventListener('pui:segmento', e => {
    status = e.detail.valor;
    desenharLinhas();
});

// carregamento: esqueleto em cada bloco até os dados dele chegarem (tempos simulados)
desenharLinhas();
PUI.esqueleto('#indicadores', true);
PUI.esqueleto('#bloco-tabela', true);
setTimeout(() => PUI.esqueleto('#indicadores', false), 500); // ex.: depois do fetch dos totais
setTimeout(() => PUI.esqueleto('#bloco-tabela', false), 850); // ex.: depois do fetch das linhas

// painel lateral
function abrir(id) {
    const d = dados.find(x => x.id == id);
    document.getElementById('d-titulo').textContent = 'Consulta #' + d.id;
    document.getElementById('d-selo').innerHTML = selo(d.status);
    document.getElementById('d-dados').innerHTML = `
    <dt>Parceiro</dt><dd>${esc(d.parceiro)}</dd><dt>Placa</dt><dd><span class="pui-placa">${d.placa}</span></dd>
    <dt>Tipo de débito</dt><dd>${d.tipo}</dd><dt>Mensagem</dt><dd>${esc(d.mensagem)}</dd>
    <dt>Tempo</dt><dd>${fmt(d.tempo)} ms</dd><dt>Endpoint</dt><dd><span class="pui-codigo-txt">${d.endpoint}</span></dd><dt>Data e hora</dt><dd>${d.data}</dd>`;
    document.getElementById('d-json').textContent = JSON.stringify({
        status: d.status === 'Falha' ? 'error' : 'success',
        licensePlate: d.placa,
        debitType: d.tipo,
        message: d.mensagem,
        timing: d.tempo
    }, null, 2);
    PUI.gaveta.abrir('#detalhe');
}
tabela.addEventListener('click', e => {
    const tr = e.target.closest('tr[data-id]');
    if (tr) abrir(tr.dataset.id);
});
tabela.addEventListener('keydown', e => {
    const tr = e.target.closest('tr[data-id]');
    if (tr && e.key === 'Enter') abrir(tr.dataset.id);
});

document.getElementById('reenviar').onclick = async () => {
    const ok = await PUI.modal.confirmar('Reenviar esta consulta?', 'A consulta será feita de novo na Débito Direto e conta na bilhetagem.', {
        confirmar: 'Reenviar consulta'
    });
    if (ok) {
        PUI.gaveta.fechar();
        PUI.toast('Consulta reenviada', 'ok');
    }
};
document.getElementById('atualizar').onclick = (e) => {
    const botao = e.currentTarget;
    PUI.carregando(botao, true, 'Atualizando…');
    PUI.esqueleto(['#indicadores', '#bloco-tabela'].map(s => document.querySelector(s)), true);
    setTimeout(() => {
        PUI.esqueleto(['#indicadores', '#bloco-tabela'].map(s => document.querySelector(s)), false);
        PUI.carregando(botao, false);
        document.getElementById('ao-vivo').puiMarcar();
        PUI.toast('Monitoramento atualizado', 'ok');
    }, 900);
};
document.getElementById('exportar').onclick = () => PUI.toast('Planilha exportada', 'ok');