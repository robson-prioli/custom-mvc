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

    <?= $this->section('content') ?>

    <script src="../js/painel-ui.js"></script>
    <script>
        const INTEGRACOES = [{
                nome: 'Débito Direto',
                desc: 'Consulta de débitos veiculares',
                icone: 'carro',
                recebidas: 18420,
                concluidas: 18102,
                link: 'painel.html'
            },
            {
                nome: 'Api Mastercard',
                desc: 'Autorização e vault de cartões',
                icone: 'cartao',
                recebidas: 12880,
                concluidas: 12611
            },
            {
                nome: 'Transações bancárias',
                desc: 'TED e boletos',
                icone: 'banco',
                recebidas: 9640,
                concluidas: 9318
            },
            {
                nome: 'Opah',
                desc: 'Pedidos e conciliação',
                icone: 'carrinho',
                recebidas: 6210,
                concluidas: 5160
            },
            {
                nome: 'Simulação de pagamento',
                desc: 'Parcelamento e taxas',
                icone: 'calculadora',
                recebidas: 4975,
                concluidas: 4890
            },
            {
                nome: 'Detran/PR',
                desc: 'Consulta de veículos no Paraná',
                icone: 'carro',
                recebidas: 3122,
                concluidas: 1874
            },
            {
                nome: 'Onboarding de clientes',
                desc: 'Cadastro e KYC',
                icone: 'usuario',
                recebidas: 1408,
                concluidas: 1366
            },
            {
                nome: 'Chargeback',
                desc: 'Recebimento de disputas',
                icone: 'volta',
                recebidas: 214,
                concluidas: 209
            },
            {
                nome: 'Nfse Ginfes',
                desc: 'Emissão de notas de serviço',
                icone: 'documento',
                recebidas: 0,
                concluidas: 0
            }
        ];
        const RANKING = [
            ['Melius Pagamentos', 'Débito Direto, Mastercard', 14210],
            ['AutoQuita', 'Débito Direto', 9876],
            ['Banco Parceiro S.A.', 'Transações bancárias', 7420],
            ['Loja Opah', 'Opah', 6210],
            ['Despachante Curitiba', 'Detran/PR', 3122]
        ];

        function porDia(dias) {
            const rot = [],
                conc = [],
                falha = [],
                hoje = new Date();
            for (let i = dias - 1; i >= 0; i--) {
                const d = new Date(hoje);
                d.setDate(d.getDate() - i);
                rot.push(d.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit'
                }));
                const fds = d.getDay() === 0 || d.getDay() === 6;
                conc.push(Math.round((fds ? 2300 : 3700) + Math.sin(i * .8) * 450));
                falha.push(140 + (i * 37 % 9) * 26 + (i === 4 ? 420 : 0));
            }
            return {
                rot,
                conc,
                falha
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
        const g = (() => {
            const d = porDia(dias);
            return PUI.grafico('#grafico', {
                titulo: 'Requisições por dia',
                rotulos: d.rot,
                series: [{
                    nome: 'Concluídas',
                    valores: d.conc,
                    cor: 'marca'
                }, {
                    nome: 'Falhas',
                    valores: d.falha,
                    cor: 'bad'
                }],
                formato: n => N(n) + ' requisições'
            });
        })();

        /* ---------- ranking ---------- */
        document.getElementById('ranking').innerHTML = RANKING.map(r =>
            `<li><div><b>${esc(r[0])}</b><small>${esc(r[1])}</small></div><span class="pui-valor">${N(r[2])}</span></li>`).join('');

        /* ---------- período e datas ---------- */
        const ini = document.getElementById('data-ini'),
            fim = document.getElementById('data-fim');

        function aplicarPeriodo(n) {
            dias = n;
            const f = new Date(),
                i = new Date();
            i.setDate(f.getDate() - (n - 1));
            ini.value = i.toISOString().slice(0, 10);
            fim.value = f.toISOString().slice(0, 10);
            document.getElementById('subtitulo').textContent =
                `Requisições recebidas por integração de ${i.toLocaleDateString('pt-BR')} a ${f.toLocaleDateString('pt-BR')}`;
            const d = porDia(Math.max(n, 2));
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

        resumo();
        integracoes();
        aplicarPeriodo(15);

        const espera = ms => new Promise(r => setTimeout(r, ms));
        espera(600).then(() => PUI.esqueleto(BLOCOS.resumo, false)); // ex.: fetch('resumo.php')
        espera(900).then(() => PUI.esqueleto(BLOCOS.integracoes, false)); // ex.: fetch('integracoes.php')
        espera(1200).then(() => PUI.esqueleto(BLOCOS.grafico, false)); // ex.: fetch('por-dia.php')
        espera(1400).then(() => PUI.esqueleto(BLOCOS.ranking, false)); // ex.: fetch('ranking.php')

        /* ---------- demonstração para o cliente: troca de tema ao vivo ----------
           Remova estas linhas no sistema real (lá o tema vem do banco). */
        PUI.personalizar({
            inicial: 'inov',
            temas: {
                inov: {
                    cliente: 'Inov',
                    principal: '#26304F',
                    destaque: '#BF9152',
                    logo: true
                }, // true = logo original da página
                verdevale: {
                    cliente: 'Verdevale',
                    principal: '#14453D',
                    destaque: '#7CC49A'
                }, // sem logo = gera pelo nome
                aurora: {
                    cliente: 'Aurora Pay',
                    principal: '#F2EEF9',
                    destaque: '#6B3FD4'
                }
            }
        });
    </script>
</body>

</html>