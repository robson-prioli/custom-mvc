/*!
 * Painel UI 1.2 — JavaScript
 * Inclua no fim do <body>:  <script src="painel-ui.js"></script>
 *
 * Funciona sozinho pelos atributos data-pui (não precisa escrever JS para o básico):
 *   data-pui="senha"          no .pui-inp com senha   → botão Mostrar/Ocultar
 *   data-pui="codigo"         no .pui-codigo          → 6 caixas do autenticador
 *   data-pui="menu"           no .pui-menu            → grupos abrem/fecham e busca no menu
 *   data-pui="validar"        no <form>               → valida campos required antes de enviar
 *   data-pui="tabela"         na .pui-tabela          → ordenação por coluna (th com data-ordenar)
 *   data-pui-busca="#tabela"  num input               → filtra as linhas da tabela
 *   data-pui-abrir="#id"      em qualquer botão       → abre gaveta
 *   data-pui-fechar           dentro da gaveta        → fecha gaveta
 *   data-pui-alternar-menu    no botão do topo        → abre o menu no celular
 *   data-pui-chips            num grupo de .pui-chip  → só um ativo por vez (evento "pui:chip")
 *   data-pui="paginar"        na .pui-tabela          → paginação (data-por-pagina, data-opcoes, data-total)
 *   data-pui="segmentado"     no .pui-segmentado      → seletor de período (evento "pui:segmento")
 *   data-pui="medidor"        num .pui-medidor        → anel de porcentagem (data-valor)
 *   data-pui="ao-vivo"        num .pui-ao-vivo        → "Atualizado há X s" (el.puiMarcar())
 *   data-pui="validade"       num .pui-validade       → anel de 30 s do código 2FA
 *   data-pui-icone="carro"    num <i>                 → ícone SVG (lista em PUI.icones)
 *   data-pui-copiar="#id"     num botão               → copia o texto do elemento
 *   data-pui="entrada"        num container           → blocos e linhas entram em cascata
 *   data-pui-contar           num número              → conta até o valor quando o bloco carrega
 *
 * E tem uma API para usar no seu código:
 *   PUI.tema({ principal:'#26304F', destaque:'#BF9152' })
 *   PUI.modal.erro / aviso / sucesso / info (titulo, mensagem, opcoes)
 *   await PUI.modal.confirmar(titulo, mensagem, { confirmar:'Excluir', perigo:true })
 *   PUI.toast('Salvo', 'ok' | 'erro' | 'aviso')
 *   PUI.gaveta.abrir('#id') / PUI.gaveta.fechar()
 *   PUI.carregando(botao, true | false)
 *   PUI.erroCampo(input, 'mensagem') / PUI.erroCampo(input) para limpar
 */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ================= TEMA ================= */
  function luminancia(hex) {
    const c = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255)
      .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  const ehClara = (hex) => luminancia(hex) > 0.45;
  const textoSobre = (hex) => ehClara(hex) ? '#1B2236' : '#FFFFFF';

  /**
   * Aplica as cores do cliente. Só precisa das duas cores: o resto é calculado.
   * Se a principal for clara, o menu passa a ter texto escuro e os botões usam o destaque.
   */
  function tema({ principal, destaque } = {}) {
    const r = document.documentElement.style;
    if (principal) r.setProperty('--pui-principal', principal);
    if (destaque) r.setProperty('--pui-destaque', destaque);
    const p = principal || getComputedStyle(document.documentElement).getPropertyValue('--pui-principal').trim();
    const d = destaque || getComputedStyle(document.documentElement).getPropertyValue('--pui-destaque').trim();
    const clara = ehClara(p);
    const marca = clara ? d : p;
    r.setProperty('--pui-sobre', textoSobre(p));
    r.setProperty('--pui-sobre-destaque', textoSobre(d));
    r.setProperty('--pui-marca', marca);
    r.setProperty('--pui-acao', marca);
    r.setProperty('--pui-sobre-acao', textoSobre(marca));
    r.setProperty('--pui-logo-filtro', clara ? 'none' : 'brightness(0) invert(1)');
    r.setProperty('--pui-hex', `color-mix(in srgb, ${p} 70%, ${clara ? '#000' : '#fff'})`);
    return { principal: p, destaque: d, clara };
  }

  /* ================= MODAL ================= */
  const ICONES = {
    erro: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>',
    aviso: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    sucesso: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    confirmar: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2M12 17h.01"/>'
  };
  let filaModal = Promise.resolve();

  function abrirModal(tipo, titulo, mensagem, op = {}) {
    const executar = () => new Promise((resolver) => {
      const anterior = document.activeElement;
      const confirma = tipo === 'confirmar';
      const id = 'pui-m' + Date.now();
      const fundo = document.createElement('div');
      fundo.className = 'pui-modal-fundo';
      fundo.innerHTML = `
        <div class="pui-modal pui-modal--${tipo} ${op.perigo ? 'pui-modal--perigo' : ''}"
             role="${confirma || tipo === 'erro' ? 'alertdialog' : 'dialog'}" aria-modal="true"
             aria-labelledby="${id}t" aria-describedby="${id}m">
          <div class="pui-modal-topo"></div>
          <div class="pui-modal-corpo">
            <div class="pui-modal-icone" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONES[tipo]}</svg></div>
            <div>
              <h2 id="${id}t">${esc(titulo)}</h2>
              <p id="${id}m">${esc(mensagem)}</p>
              ${op.detalhe ? `<div class="pui-modal-detalhe">${esc(op.detalhe)}</div>` : ''}
            </div>
          </div>
          <div class="pui-modal-acoes">
            ${confirma ? `<button type="button" class="pui-btn" data-r="0">${esc(op.cancelar || 'Cancelar')}</button>` : ''}
            <button type="button" class="pui-btn pui-btn--primario" data-r="1">${esc(confirma ? (op.confirmar || 'Confirmar') : (op.botao || 'Entendi'))}</button>
          </div>
        </div>`;
      document.body.appendChild(fundo);
      const overflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => fundo.classList.add('aberto'));

      const botoes = $$('.pui-btn', fundo);
      (confirma && op.perigo ? botoes[0] : botoes[botoes.length - 1]).focus();

      const fechar = (res) => {
        document.removeEventListener('keydown', teclado);
        fundo.classList.remove('aberto');
        setTimeout(() => {
          fundo.remove();
          document.body.style.overflow = overflow;
          anterior?.focus?.();
          resolver(res);
        }, 180);
      };
      const teclado = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); fechar(false); }
        if (e.key === 'Tab') {
          e.preventDefault();
          const i = botoes.indexOf(document.activeElement);
          botoes[e.shiftKey ? (i <= 0 ? botoes.length - 1 : i - 1) : (i + 1) % botoes.length].focus();
        }
      };
      document.addEventListener('keydown', teclado);
      botoes.forEach(b => b.addEventListener('click', () => fechar(b.dataset.r === '1')));
      fundo.addEventListener('click', (e) => { if (e.target === fundo && !confirma) fechar(false); });
    });
    const p = filaModal.then(executar);
    filaModal = p.catch(() => {});
    return p;
  }
  const modal = {
    erro: (t, m, o) => abrirModal('erro', t, m, o),
    aviso: (t, m, o) => abrirModal('aviso', t, m, o),
    sucesso: (t, m, o) => abrirModal('sucesso', t, m, o),
    info: (t, m, o) => abrirModal('info', t, m, o),
    confirmar: (t, m, o) => abrirModal('confirmar', t, m, o)
  };

  /* ================= TOAST ================= */
  function toast(mensagem, tipo = '', duracao = 2600) {
    let pilha = $('.pui-toasts');
    if (!pilha) {
      pilha = document.createElement('div');
      pilha.className = 'pui-toasts';
      pilha.setAttribute('role', 'status');
      pilha.setAttribute('aria-live', 'polite');
      document.body.appendChild(pilha);
    }
    const t = document.createElement('div');
    t.className = 'pui-toast' + (tipo ? ' pui-toast--' + tipo : '');
    t.textContent = mensagem;
    pilha.appendChild(t);
    requestAnimationFrame(() => t.classList.add('on'));
    setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 250); }, duracao);
  }

  /* ================= GAVETA ================= */
  let gavetaAberta = null, focoAntes = null;
  function fundoGaveta() {
    let f = $('.pui-gaveta-fundo');
    if (!f) {
      f = document.createElement('div');
      f.className = 'pui-gaveta-fundo';
      f.addEventListener('click', () => gaveta.fechar());
      document.body.appendChild(f);
    }
    return f;
  }
  const gaveta = {
    abrir(alvo) {
      const g = typeof alvo === 'string' ? $(alvo) : alvo;
      if (!g) return;
      focoAntes = document.activeElement;
      g.setAttribute('role', 'dialog');
      g.setAttribute('aria-modal', 'true');
      fundoGaveta().classList.add('aberto');
      g.classList.add('aberto');
      gavetaAberta = g;
      setTimeout(() => (g.querySelector('[data-pui-fechar]') || g).focus(), 50);
      g.dispatchEvent(new CustomEvent('pui:abriu'));
    },
    fechar() {
      if (!gavetaAberta) return;
      gavetaAberta.classList.remove('aberto');
      $('.pui-gaveta-fundo')?.classList.remove('aberto');
      gavetaAberta.dispatchEvent(new CustomEvent('pui:fechou'));
      gavetaAberta = null;
      focoAntes?.focus?.();
    }
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && gavetaAberta && !$('.pui-modal-fundo')) gaveta.fechar(); });

  /* ================= AJUDANTES ================= */
  function carregando(botao, ligado = true, texto) {
    if (ligado) {
      botao.dataset.puiTexto = botao.textContent;
      botao.classList.add('carregando');
      botao.disabled = true;
      if (texto) botao.textContent = texto;
    } else {
      botao.classList.remove('carregando');
      botao.disabled = false;
      if (botao.dataset.puiTexto) botao.textContent = botao.dataset.puiTexto;
    }
  }

  function erroCampo(input, mensagem) {
    const campo = input.closest('.pui-campo');
    if (!campo) return;
    let ajuda = $('.pui-ajuda[data-pui-erro]', campo);
    if (mensagem) {
      campo.classList.add('erro');
      input.setAttribute('aria-invalid', 'true');
      if (!ajuda) {
        ajuda = document.createElement('div');
        ajuda.className = 'pui-ajuda';
        ajuda.dataset.puiErro = '';
        ajuda.id = (input.id || 'pui') + '-erro';
        campo.appendChild(ajuda);
        input.setAttribute('aria-describedby', ajuda.id);
      }
      ajuda.textContent = mensagem;
    } else {
      campo.classList.remove('erro');
      input.removeAttribute('aria-invalid');
      ajuda?.remove();
    }
  }

  /* ================= COMPONENTES AUTOMÁTICOS ================= */
  const iniciar = {
    senha(inp) {
      const input = $('input', inp);
      let btn = $('button', inp);
      if (!btn) { btn = document.createElement('button'); btn.type = 'button'; inp.appendChild(btn); }
      btn.textContent = 'Mostrar';
      btn.setAttribute('aria-label', 'Mostrar senha');
      btn.addEventListener('click', () => {
        const mostrar = input.type === 'password';
        input.type = mostrar ? 'text' : 'password';
        btn.textContent = mostrar ? 'Ocultar' : 'Mostrar';
        btn.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
      });
    },

    /* Código de 6 dígitos. Dispara o evento "pui:completo" com detail.codigo
       e preenche o input hidden indicado em data-pui-nome (se existir). */
    codigo(grupo) {
      const n = Number(grupo.dataset.puiDigitos || 6);
      if (!$('input', grupo)) {
        grupo.innerHTML = Array.from({ length: n }, (_, i) =>
          (i === n / 2 ? '<span class="sep" aria-hidden="true"></span>' : '') +
          `<input inputmode="numeric" maxlength="1" aria-label="Dígito ${i + 1}" ${i === 0 ? 'autocomplete="one-time-code"' : ''}>`).join('');
      }
      grupo.setAttribute('role', 'group');
      const caixas = $$('input', grupo);
      let oculto = null;
      if (grupo.dataset.puiNome) {
        oculto = document.createElement('input');
        oculto.type = 'hidden';
        oculto.name = grupo.dataset.puiNome;
        grupo.after(oculto);
      }
      const valor = () => caixas.map(c => c.value).join('');
      const atualizar = () => {
        caixas.forEach(c => c.classList.toggle('cheio', !!c.value));
        grupo.classList.remove('erro');
        if (oculto) oculto.value = valor();
        if (valor().length === n) grupo.dispatchEvent(new CustomEvent('pui:completo', { detail: { codigo: valor() }, bubbles: true }));
      };
      caixas.forEach((c, i) => {
        c.addEventListener('input', () => { c.value = c.value.replace(/\D/g, '').slice(-1); if (c.value && i < n - 1) caixas[i + 1].focus(); atualizar(); });
        c.addEventListener('keydown', (e) => {
          if (e.key === 'Backspace' && !c.value && i > 0) { caixas[i - 1].value = ''; caixas[i - 1].focus(); atualizar(); }
          if (e.key === 'ArrowLeft' && i > 0) caixas[i - 1].focus();
          if (e.key === 'ArrowRight' && i < n - 1) caixas[i + 1].focus();
        });
        c.addEventListener('focus', () => c.select());
        c.addEventListener('paste', (e) => {
          e.preventDefault();
          const nums = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, n);
          nums.split('').forEach((d, j) => { caixas[j].value = d; });
          caixas[Math.min(nums.length, n - 1)].focus();
          atualizar();
        });
      });
      grupo.puiLimpar = () => { caixas.forEach(c => c.value = ''); atualizar(); caixas[0].focus(); };
      grupo.puiErro = () => { grupo.classList.remove('erro'); void grupo.offsetWidth; grupo.classList.add('erro'); };
      grupo.puiValor = valor;
    },

    menu(menu) {
      $$('.pui-grupo>button', menu).forEach(b => {
        const g = b.parentElement;
        b.setAttribute('aria-expanded', g.classList.contains('aberto'));
        b.addEventListener('click', () => b.setAttribute('aria-expanded', g.classList.toggle('aberto')));
      });
      // abre o grupo que contém a página atual
      $$('a.ativo, a[aria-current="page"]', menu).forEach(a => a.closest('.pui-grupo')?.classList.add('aberto'));
      const busca = $('.pui-menu-busca input', menu);
      if (busca) busca.addEventListener('input', () => {
        const q = busca.value.trim().toLowerCase();
        $$('.pui-grupo', menu).forEach(g => {
          const titulo = $('button', g).textContent.toLowerCase();
          let algum = false;
          $$('li', g).forEach(li => {
            const ok = !q || titulo.includes(q) || li.textContent.toLowerCase().includes(q);
            li.classList.toggle('pui-oculto', !ok);
            algum ||= ok;
          });
          g.classList.toggle('pui-oculto', !!q && !algum);
          if (q) g.classList.add('aberto');
        });
      });
    },

    /* Valida campos required, type=email e minlength. Mensagens em português. */
    validar(form) {
      form.setAttribute('novalidate', '');
      form.addEventListener('submit', (e) => {
        let primeiro = null;
        $$('input, select, textarea', form).forEach(el => {
          if (el.type === 'hidden' || el.disabled) return;
          let msg = '';
          if (el.required && !el.value.trim()) msg = el.dataset.puiMsg || 'Preencha este campo.';
          else if (el.type === 'email' && el.value && !el.checkValidity()) msg = 'Digite um e-mail válido.';
          else if (el.minLength > 0 && el.value && el.value.length < el.minLength) msg = `Use pelo menos ${el.minLength} caracteres.`;
          erroCampo(el, msg);
          if (msg && !primeiro) primeiro = el;
        });
        if (primeiro) { e.preventDefault(); e.stopImmediatePropagation(); primeiro.focus(); }
      });
      form.addEventListener('input', (e) => { if (e.target.closest('.pui-campo.erro')) erroCampo(e.target); });
    },

    /* Ordena ao clicar em th[data-ordenar]. Use data-ordenar="numero" para colunas numéricas. */
    tabela(tabela) {
      $$('th[data-ordenar]', tabela).forEach((th, _, ths) => {
        th.tabIndex = 0;
        const ordenar = () => {
          const col = [...th.parentElement.children].indexOf(th);
          const asc = th.getAttribute('aria-sort') !== 'ascending';
          ths.forEach(t => t.removeAttribute('aria-sort'));
          th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
          const corpo = tabela.tBodies[0];
          const num = th.dataset.ordenar === 'numero';
          const val = (tr) => {
            const t = tr.children[col]?.textContent.trim() || '';
            return num ? parseFloat(t.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')) || 0 : t.toLowerCase();
          };
          [...corpo.rows].filter(r => !r.classList.contains('pui-vazio'))
            .sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * (asc ? 1 : -1))
            .forEach(r => corpo.appendChild(r));
          tabela.dispatchEvent(new CustomEvent('pui:ordenou', { detail: { coluna: col, crescente: asc } }));
        };
        th.addEventListener('click', ordenar);
        th.addEventListener('keydown', e => { if (e.key === 'Enter') ordenar(); });
      });
    }
  };

  function filtrarTabela(input) {
    const tabela = $(input.dataset.puiBusca);
    if (!tabela) return;
    const corpo = tabela.tBodies[0];
    const colunas = tabela.tHead.rows[0].cells.length;
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let visiveis = 0;
      [...corpo.rows].forEach(r => {
        if (r.classList.contains('pui-vazio')) return;
        const ok = !q || r.textContent.toLowerCase().includes(q);
        r.classList.toggle('pui-oculto', !ok);
        if (ok) visiveis++;
      });
      let vazio = $('.pui-vazio', corpo);
      if (!visiveis) {
        if (!vazio) {
          vazio = corpo.insertRow();
          vazio.className = 'pui-vazio';
          vazio.innerHTML = `<td colspan="${colunas}">Nada encontrado. Confira a busca ou limpe o filtro.</td>`;
        }
      } else vazio?.remove();
      ordenarEntrada([...corpo.rows].filter(r => !r.classList.contains('pui-oculto')));
      tabela.dispatchEvent(new CustomEvent('pui:filtrou', { detail: { busca: q, visiveis } }));
    });
  }


  /* =====================================================================
     COMPONENTES DE DASHBOARD (versão 1.1)
     ===================================================================== */

  /* ---------- faixas de eficiência ---------- */
  const faixas = { alta: 90, media: 70 };
  /** 'ok' | 'med' | 'bad' | 'sem'. Aceita porcentagem (94.1) ou concluídas/recebidas. */
  function faixa(valor, total) {
    if (total !== undefined) { if (!total) return 'sem'; valor = valor / total * 100; }
    if (valor === null || valor === undefined || isNaN(valor)) return 'sem';
    return valor >= faixas.alta ? 'ok' : valor >= faixas.media ? 'med' : 'bad';
  }
  const COR_FAIXA = { ok: 'var(--pui-ok)', med: 'var(--pui-med)', bad: 'var(--pui-bad)', sem: '#D5D9E3' };
  const ROTULO_FAIXA = { ok: 'Alta', med: 'Média', bad: 'Baixa', sem: 'Sem uso' };
  const numero = (n, casas = 0) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: casas });
  const porcento = (n) => numero(n, 1) + '%';

  /* ---------- ícones ---------- */
  const ICONES_SVG = {
    rede: '<path d="M6 6h4v4H6zM14 14h4v4h-4zM14 6h4v4h-4z"/><path d="M10 8h4M16 10v4"/>',
    cartao: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
    volta: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    carro: '<path d="M5 16v-5l2-5h10l2 5v5"/><path d="M3 16h18v3H3zM7 19v1M17 19v1M8 13h.01M16 13h.01"/>',
    documento: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 13.5a7 7 0 0 1 4 6.5"/>',
    carrinho: '<path d="M3 4h2l2 11h11l2-8H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    calculadora: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
    banco: '<path d="M3 10h18L12 4zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>',
    grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    olho: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    frasco: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
    parceria: '<path d="M7 11l3-3 4 1 3 3M3 12l4-1 5 5-2 2-7-6zM21 12l-4-1"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    escudo: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
    robo: '<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
    moeda: '<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6v2M12 16v2"/>',
    busca: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
    calendario: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    atualizar: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>',
    baixar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    sair: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    fechar: '<path d="M6 6l12 12M18 6 6 18"/>',
    cadeado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    direita: '<path d="m9 6 6 6-6 6"/>',
    esquerda: '<path d="m15 6-6 6 6 6"/>',
    filtro: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
    lixeira: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  /** Devolve o SVG de um ícone. PUI.icone('carro') */
  function icone(nome) {
    const p = ICONES_SVG[nome];
    return p ? `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>` : '';
  }

  /* ---------- medidor circular ---------- */
  function medidor(el, valor, cor) {
    const r = 34, circ = 2 * Math.PI * r;
    const v = Math.max(0, Math.min(100, Number(valor) || 0));
    const f = cor || el.dataset.cor || faixa(valor);
    if (!el.querySelector('svg')) {
      el.innerHTML = `<svg viewBox="0 0 84 84" role="img"><circle class="trilho" cx="42" cy="42" r="${r}"/><circle class="valor" cx="42" cy="42" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${circ}"/></svg>`;
    }
    const arco = el.querySelector('.valor');
    arco.style.stroke = COR_FAIXA[f] || f;
    requestAnimationFrame(() => { arco.style.strokeDashoffset = circ * (1 - v / 100); });
    el.querySelector('svg').setAttribute('aria-label', `${porcento(v)}`);
    el.dataset.valor = v;
  }

  /* ---------- gráfico de barras (empilhadas ou lado a lado) ---------- */
  const COR_SERIE = { marca: 'var(--pui-marca)', destaque: 'var(--pui-destaque)', ok: 'var(--pui-ok)', med: 'var(--pui-med)', bad: 'var(--pui-bad)', neutro: '#C3C9D6' };
  /**
   * PUI.grafico('#el', {
   *   rotulos: ['03/12','04/12',...],
   *   series: [{ nome:'Concluídas', valores:[...], cor:'marca' }, { nome:'Falhas', valores:[...], cor:'bad' }],
   *   empilhado: true,          // false = barras lado a lado
   *   formato: n => n + ' req'  // texto dos valores na dica
   * })
   */
  function grafico(alvo, cfg) {
    const el = typeof alvo === 'string' ? $(alvo) : alvo;
    el.classList.add('pui-grafico');
    el.puiConfig = cfg;
    const desenhar = (animar = false) => {
      const { rotulos, series, empilhado = true } = el.puiConfig;
      const fmt = el.puiConfig.formato || (n => numero(n));
      const W = el.clientWidth || 600, H = el.clientHeight || 220;
      const pl = 44, pb = 24, pt = 8, pr = 4;
      const totais = rotulos.map((_, i) => empilhado ? series.reduce((a, s) => a + (s.valores[i] || 0), 0) : Math.max(...series.map(s => s.valores[i] || 0)));
      const bruto = Math.max(1, ...totais);
      const passo = Math.pow(10, Math.floor(Math.log10(bruto)));
      const max = Math.ceil(bruto / passo / 2) * passo * 2 || 1;
      const y = v => H - pb - (v / max) * (H - pb - pt);
      const larg = (W - pl - pr) / rotulos.length;
      const cadaRotulo = Math.max(1, Math.ceil(rotulos.length / Math.floor((W - pl) / 52)));
      const abrev = v => v >= 1e6 ? numero(v / 1e6, 1) + ' mi' : v >= 1000 ? numero(v / 1000, 1) + ' mil' : numero(v);
      let s = '';
      [0, max / 2, max].forEach(v => { s += `<line class="grade" x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${abrev(v)}</text>`; });
      rotulos.forEach((rot, i) => {
        const x0 = pl + i * larg + larg * 0.18, w = larg * 0.64;
        let barras = '', base = H - pb;
        series.forEach((se, k) => {
          const v = se.valores[i] || 0, h = (v / max) * (H - pb - pt);
          const cor = COR_SERIE[se.cor] || se.cor || COR_SERIE.marca;
          if (empilhado) { barras += `<rect x="${x0}" y="${base - h}" width="${w}" height="${Math.max(0, h - (k ? 1 : 0))}" rx="2" fill="${cor}"/>`; base -= h; }
          else { const wl = w / series.length; barras += `<rect x="${x0 + k * wl}" y="${H - pb - h}" width="${wl - 1}" height="${h}" rx="2" fill="${cor}"/>`; }
        });
        s += `<g class="coluna" data-i="${i}" style="--pui-ordem:${i}">${barras}<rect x="${pl + i * larg}" y="${pt}" width="${larg}" height="${H - pb - pt}" fill="transparent"/></g>`;
        if (i % cadaRotulo === 0) s += `<text x="${x0 + w / 2}" y="${H - 6}" text-anchor="middle">${esc(rot)}</text>`;
      });
      el.classList.toggle('anima', animar);
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(el.puiConfig.titulo || 'Gráfico de barras')}">${s}</svg><div class="pui-grafico-dica"></div>`;
      const dica = $('.pui-grafico-dica', el);
      $$('.coluna', el).forEach(g => {
        g.addEventListener('mouseenter', () => {
          const i = +g.dataset.i;
          dica.innerHTML = `<b>${esc(rotulos[i])}</b>` + series.map(se => `${esc(se.nome)}: ${fmt(se.valores[i] || 0)}`).join('<br>');
          dica.style.left = (pl + i * larg + larg / 2) + 'px';
          dica.style.top = y(totais[i]) + 'px';
          dica.classList.add('on');
        });
        g.addEventListener('mouseleave', () => dica.classList.remove('on'));
      });
    };
    desenhar(true);
    if (!el.puiObservado && 'ResizeObserver' in window) {
      let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => desenhar(false), 80); }).observe(el);
      el.puiObservado = true;
    }
    return { atualizar: (novo) => { el.puiConfig = { ...el.puiConfig, ...novo }; desenhar(true); } };
  }

  /* ---------- "Atualizado há X s" ---------- */
  function textoTempo(seg) {
    if (seg < 5) return 'Atualizado agora';
    if (seg < 60) return `Atualizado há ${seg} s`;
    const min = Math.floor(seg / 60);
    return min < 60 ? `Atualizado há ${min} min` : `Atualizado há ${Math.floor(min / 60)} h`;
  }

  /* ---------- copiar ---------- */
  function copiar(texto, aviso = 'Copiado') {
    const ok = () => toast(aviso, 'ok'), falha = () => toast('Não foi possível copiar', 'erro');
    if (navigator.clipboard) return navigator.clipboard.writeText(texto).then(ok, falha);
    const t = document.createElement('textarea'); t.value = texto; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); ok(); } catch (e) { falha(); } t.remove();
  }

  /* ---------- logo gerado a partir do nome ---------- */
  function logoPorNome(nome, { cor = '#1B2236', destaque = '#BF9152', letra = '#fff' } = {}) {
    const ini = (nome.trim()[0] || '?').toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 120"><rect x="102" y="6" width="56" height="56" rx="14" fill="${destaque}"/><text x="130" y="46" font-family="Arial,sans-serif" font-size="32" font-weight="700" fill="${letra}" text-anchor="middle">${esc(ini)}</text><text x="130" y="104" font-family="Arial,sans-serif" font-size="34" font-weight="700" fill="${cor}" text-anchor="middle">${esc(nome)}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  /* ---------- painel "Personalizar" ---------- */
  function personalizar({ temas = {}, inicial, aoMudar } = {}) {
    const chaves = Object.keys(temas);
    let atual = { ...(temas[inicial] || temas[chaves[0]] || { cliente: 'Cliente', principal: '#26304F', destaque: '#BF9152' }) };
    const logoOriginal = {};
    $$('[data-pui-logo]').forEach((im, i) => { logoOriginal[i] = im.getAttribute('src'); });

    const botao = document.createElement('button');
    botao.className = 'pui-tema-botao';
    botao.setAttribute('aria-expanded', 'false');
    botao.innerHTML = '<span class="bolas"><i></i><i></i></span>Personalizar';
    const painel = document.createElement('div');
    painel.className = 'pui-tema-painel';
    painel.setAttribute('role', 'dialog');
    painel.setAttribute('aria-label', 'Personalizar para o cliente');
    painel.innerHTML = `
      <header><h3>Personalizar para o cliente</h3><p>O mesmo painel, com a identidade de cada cliente.</p></header>
      ${chaves.length ? `<div class="sec"><b>Clientes</b><div class="pui-tema-presets">${chaves.map(k => `<button type="button" data-k="${esc(k)}"><div class="amostra"><i style="background:${temas[k].principal}"></i><i style="background:${temas[k].destaque}"></i></div>${esc(temas[k].cliente || k)}</button>`).join('')}</div></div>` : ''}
      <div class="sec"><b>Logo</b><div class="pui-tema-logo"><div class="prev"><img alt=""></div><label class="pui-btn pui-btn--p" style="cursor:pointer">Enviar imagem<input type="file" accept="image/*" hidden></label></div></div>
      <div class="sec"><b>Cores</b><div class="pui-tema-cores">
        <label><input type="color" data-c="principal"> Principal</label>
        <label><input type="color" data-c="destaque"> Destaque</label></div>
        <div class="pui-tema-aviso pui-oculto">A cor principal é clara: os textos do menu passaram para escuro automaticamente.</div></div>
      <div class="sec"><button type="button" class="pui-btn pui-btn--p" data-acao="restaurar" style="flex:1">Restaurar</button><button type="button" class="pui-btn pui-btn--primario pui-btn--p" data-acao="copiar" style="flex:1">Copiar tema</button></div>`;
    document.body.append(painel, botao);

    const aplicarTema = () => {
      const r = tema({ principal: atual.principal, destaque: atual.destaque });
      const gerado = !atual.logo;
      $$('[data-pui-logo]').forEach((im, i) => {
        const mono = im.dataset.puiLogo === 'claro' && !r.clara;   // logo sobre fundo escuro
        const src = gerado
          ? logoPorNome(atual.cliente || 'Cliente', mono ? { cor: '#fff', destaque: atual.destaque, letra: atual.principal } : { cor: r.clara ? '#1B2236' : atual.principal, destaque: atual.destaque })
          : (atual.logo === true ? logoOriginal[i] : atual.logo);
        im.src = src; im.alt = atual.cliente || '';
        im.style.filter = gerado ? 'none' : '';
      });
      $('.prev img', painel).src = gerado ? logoPorNome(atual.cliente || 'Cliente', { cor: atual.principal, destaque: atual.destaque }) : (atual.logo === true ? logoOriginal[0] : atual.logo);
      $('[data-c=principal]', painel).value = atual.principal;
      $('[data-c=destaque]', painel).value = atual.destaque;
      $('.pui-tema-aviso', painel).classList.toggle('pui-oculto', !r.clara);
      const bolas = $$('.bolas i', botao); bolas[0].style.background = atual.principal; bolas[1].style.background = atual.destaque;
      $$('.pui-tema-presets button', painel).forEach(b => b.classList.toggle('ativo', temas[b.dataset.k]?.principal === atual.principal && temas[b.dataset.k]?.destaque === atual.destaque));
      aoMudar?.({ ...atual });
    };

    botao.addEventListener('click', () => botao.setAttribute('aria-expanded', painel.classList.toggle('aberto')));
    painel.addEventListener('click', (e) => {
      const p = e.target.closest('[data-k]');
      if (p) { atual = { ...temas[p.dataset.k] }; aplicarTema(); toast(`Tema ${atual.cliente || p.dataset.k} aplicado`); }
      const a = e.target.closest('[data-acao]')?.dataset.acao;
      if (a === 'restaurar') { atual = { ...(temas[inicial] || temas[chaves[0]]) }; aplicarTema(); }
      if (a === 'copiar') {
        const json = { ...atual }; if (typeof json.logo === 'string' && json.logo.startsWith('data:')) json.logo = '(imagem enviada)'; if (json.logo === true) json.logo = 'logo.png';
        copiar(JSON.stringify(json, null, 2), 'Tema copiado em JSON');
      }
    });
    $$('[data-c]', painel).forEach(inp => inp.addEventListener('input', () => { atual[inp.dataset.c] = inp.value; aplicarTema(); }));
    $('input[type=file]', painel).addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader(); rd.onload = () => { atual.logo = rd.result; aplicarTema(); toast('Logo atualizado', 'ok'); }; rd.readAsDataURL(f);
    });
    aplicarTema();
    return { aplicar: (t) => { atual = { ...atual, ...t }; aplicarTema(); }, atual: () => ({ ...atual }) };
  }

  /* ---------- componentes automáticos novos ---------- */
  Object.assign(iniciar, {
    medidor(el) { medidor(el, el.dataset.valor); },

    /* Seletor segmentado: dispara "pui:segmento" com detail.valor */
    segmentado(el) {
      el.setAttribute('role', 'group');
      const bts = $$('button', el);
      bts.forEach(b => { b.type = 'button'; b.setAttribute('aria-pressed', b.classList.contains('ativo')); });
      el.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        bts.forEach(x => { x.classList.toggle('ativo', x === b); x.setAttribute('aria-pressed', x === b); });
        el.dispatchEvent(new CustomEvent('pui:segmento', { detail: { valor: b.dataset.valor ?? b.textContent.trim() }, bubbles: true }));
      });
    },

    /* "Atualizado há X s". Chame el.puiMarcar() a cada atualização; el.puiEstado('parado'|'erro'|'') muda a bolinha */
    'ao-vivo'(el) {
      let desde = el.dataset.desde ? new Date(el.dataset.desde).getTime() : Date.now();
      const pintar = () => { if (!el.classList.contains('erro')) el.textContent = textoTempo(Math.floor((Date.now() - desde) / 1000)); };
      el.setAttribute('aria-live', 'off');
      el.puiMarcar = () => { desde = Date.now(); el.classList.remove('parado', 'erro'); pintar(); };
      el.puiEstado = (estado, texto) => { el.classList.remove('parado', 'erro'); if (estado) el.classList.add(estado); if (texto) el.textContent = texto; else pintar(); };
      pintar();
      setInterval(pintar, 1000);
    },

    /* Anel de validade do código (2FA). data-segundos="30" */
    validade(el) {
      const ciclo = Number(el.dataset.segundos || 30), C = 50.3;
      el.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle class="trilho" cx="10" cy="10" r="8"/><circle class="valor" cx="10" cy="10" r="8" stroke-dasharray="${C}"/></svg><span></span>`;
      el.setAttribute('aria-live', 'polite');
      const arco = $('.valor', el), txt = $('span', el);
      let ultimo = '';
      const pintar = () => {
        const resta = ciclo - (Math.floor(Date.now() / 1000) % ciclo);
        arco.style.strokeDashoffset = C * (1 - resta / ciclo);
        el.classList.toggle('acabando', resta <= 5);
        const t = resta <= 5 ? `O código atual vence em ${resta} s. Se não der tempo, use o próximo.` : `O código muda a cada ${ciclo} segundos.`;
        if (t !== ultimo) { txt.textContent = t; ultimo = t; }
      };
      pintar(); setInterval(pintar, 250);
    },

    /**
     * Paginação da tabela. Use junto: data-pui="tabela paginar" data-por-pagina="10"
     * - Funciona com a busca (data-pui-busca) e a ordenação: volta para a página 1 quando o filtro muda.
     * - data-opcoes="10,25,50" mostra o seletor de linhas por página.
     * - Modo servidor (PHP faz LIMIT/OFFSET): data-total="1240". O kit só desenha a paginação
     *   e dispara "pui:pagina" com { pagina, porPagina }; você busca as linhas e chama tabela.puiPaginar({ total, pagina }).
     */
    paginar(tabela) {
      const opcoes = (tabela.dataset.opcoes || '10,25,50').split(',').map(Number);
      let porPagina = Number(tabela.dataset.porPagina || opcoes[0]);
      let pagina = 1;
      const servidor = tabela.dataset.total !== undefined;
      let totalServidor = Number(tabela.dataset.total || 0);
      const nav = document.createElement('div');
      nav.className = 'pui-paginacao';
      const ancora = tabela.closest('.pui-tabela-wrap') || tabela;
      ancora.after(nav);

      const linhas = () => [...tabela.tBodies[0].rows].filter(r => !r.classList.contains('pui-vazio') && !r.classList.contains('pui-oculto'));

      function botoesPaginas(total) {
        // 1 … 4 5 6 … 20
        const p = [], v = 1;
        for (let i = 1; i <= total; i++) {
          if (i === 1 || i === total || (i >= pagina - v && i <= pagina + v)) p.push(i);
          else if (p[p.length - 1] !== '…') p.push('…');
        }
        return p;
      }

      function desenhar() {
        const todas = servidor ? null : linhas();
        const total = servidor ? totalServidor : todas.length;
        const paginas = Math.max(1, Math.ceil(total / porPagina));
        pagina = Math.min(Math.max(1, pagina), paginas);
        const ini = (pagina - 1) * porPagina;
        if (!servidor) {
          [...tabela.tBodies[0].rows].forEach(r => r.classList.remove('pui-fora'));
          todas.forEach((r, i) => r.classList.toggle('pui-fora', i < ini || i >= ini + porPagina));
          ordenarEntrada(todas.slice(ini, ini + porPagina));
        }
        const de = total ? ini + 1 : 0, ate = Math.min(ini + porPagina, total);
        nav.innerHTML = `
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
            <span>Mostrando ${numero(de)}–${numero(ate)} de ${numero(total)}</span>
            ${opcoes.length > 1 ? `<label style="display:flex;align-items:center;gap:6px">Linhas por página
              <select class="pui-select" style="height:32px">${opcoes.map(o => `<option ${o === porPagina ? 'selected' : ''}>${o}</option>`).join('')}</select></label>` : ''}
          </div>
          <nav class="botoes" aria-label="Paginação">
            <button type="button" data-p="${pagina - 1}" ${pagina === 1 ? 'disabled' : ''} aria-label="Página anterior">‹</button>
            ${botoesPaginas(paginas).map(n => n === '…' ? '<span style="align-self:center;padding:0 2px">…</span>'
              : `<button type="button" data-p="${n}" ${n === pagina ? 'aria-current="page"' : ''} aria-label="Página ${n}">${n}</button>`).join('')}
            <button type="button" data-p="${pagina + 1}" ${pagina === paginas ? 'disabled' : ''} aria-label="Próxima página">›</button>
          </nav>`;
      }

      function ir(p, avisar = true) {
        pagina = p;
        desenhar();
        if (servidor) ordenarEntrada([...tabela.tBodies[0].rows]);
        if (servidor && avisar) tabela.dispatchEvent(new CustomEvent('pui:pagina', { detail: { pagina, porPagina }, bubbles: true }));
      }

      nav.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-p]'); if (!b || b.disabled) return;
        ir(Number(b.dataset.p));
        $('button[aria-current="page"]', nav)?.focus();
      });
      nav.addEventListener('change', (e) => {
        if (e.target.matches('select')) { porPagina = Number(e.target.value); ir(1); }
      });
      tabela.addEventListener('pui:filtrou', () => ir(1, false));
      tabela.addEventListener('pui:ordenou', () => desenhar());
      tabela.puiPaginar = ({ total, pagina: p } = {}) => { if (total !== undefined) totalServidor = total; if (p) pagina = p; desenhar(); };
      tabela.puiIrPara = (p) => ir(p);
      desenhar();
    }
  });

  /* =====================================================================
     ANIMAÇÕES E CARREGAMENTO (versão 1.2)
     ===================================================================== */
  const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Numera elementos para a cascata (cada um entra um pouco depois do anterior). */
  function ordenarEntrada(itens) {
    itens.forEach((el, i) => el.style.setProperty('--pui-ordem', i));
  }

  /** Faz um elemento (e o que tem dentro) entrar de novo, como se tivesse acabado de chegar. */
  function reanimar(el) {
    el.classList.remove('pui-revela');
    void el.offsetWidth;
    el.classList.add('pui-revela');
  }

  /**
   * Esqueleto de carregamento num bloco.
   * PUI.esqueleto(bloco, true)  → textos viram faixas cintilantes
   * PUI.esqueleto(bloco, false) → mostra o conteúdo com uma entrada suave e anima barras e números
   * Numa tabela vazia, PUI.esqueleto(tabela, true, 8) cria 8 linhas falsas.
   */
  function esqueleto(alvo, ligado = true, linhasFalsas = 0) {
    const els = typeof alvo === 'string' ? $$(alvo) : (alvo.length !== undefined ? [...alvo] : [alvo]);
    els.forEach(el => {
      el.setAttribute('aria-busy', ligado);
      if (ligado) {
        el.classList.add('pui-esqueleto');
        // células só com texto ganham um <span> para a faixa ter o tamanho do texto, e não da célula
        el.querySelectorAll('td').forEach(td => {
          if (td.children.length || !td.textContent.trim()) return;
          const sp = document.createElement('span'); sp.textContent = td.textContent; td.textContent = ''; td.appendChild(sp);
        });
        const corpo = el.tagName === 'TABLE' ? el.tBodies[0] : el.querySelector('table')?.tBodies[0];
        if (linhasFalsas && corpo && !corpo.rows.length) {
          const cols = (el.tHead || el.querySelector('thead'))?.rows[0].cells.length || 4;
          corpo.innerHTML = Array.from({ length: linhasFalsas }, () =>
            `<tr class="pui-linha-falsa">${'<td><span>carregando</span></td>'.repeat(cols)}</tr>`).join('');
        }
      } else {
        el.querySelectorAll('.pui-linha-falsa').forEach(r => r.remove());
        el.classList.remove('pui-esqueleto');
        reanimar(el);
        el.querySelectorAll('[data-pui-contar]').forEach(n => contar(n));
        [el, ...el.querySelectorAll('.pui-grafico')].filter(g => g.classList.contains('pui-grafico'))
          .forEach(g => { g.classList.remove('anima'); void g.offsetWidth; g.classList.add('anima'); });
        el.querySelectorAll('.pui-medidor[data-valor]').forEach(m => { const v = m.dataset.valor; m.querySelector('.valor')?.style.setProperty('stroke-dashoffset', 2 * Math.PI * 34); requestAnimationFrame(() => medidor(m, v)); });
      }
    });
  }

  /**
   * Conta um número até o valor final. Mantém o formato brasileiro e o que vier depois (%, ms…).
   * PUI.contar(el)                 → usa o texto atual do elemento como valor final
   * PUI.contar(el, 94.1, { casas:1, sufixo:'%' })
   */
  function contar(el, valor, { casas, sufixo, duracao = 900 } = {}) {
    const texto = el.puiContando ? el.dataset.puiFinal : el.textContent.trim();
    el.dataset.puiFinal = texto;
    if (valor === undefined) {
      const m = texto.match(/^([^\d-]*)(-?[\d.]+(?:,\d+)?)(.*)$/);
      if (!m) return;
      valor = parseFloat(m[2].replace(/\./g, '').replace(',', '.'));
      casas ??= (m[2].split(',')[1] || '').length;
      sufixo ??= m[3];
      el.dataset.puiPrefixo = m[1];
    }
    casas ??= 0; sufixo ??= '';
    const prefixo = el.dataset.puiPrefixo || '';
    const fmtN = v => prefixo + v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + sufixo;
    if (semMovimento()) { el.textContent = fmtN(valor); return; }
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / duracao), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmtN(valor * e);
      if (p < 1) requestAnimationFrame(passo); else el.puiContando = false;
    };
    el.puiContando = true;
    requestAnimationFrame(passo);
  }

  Object.assign(iniciar, {
    /* Entrada em cascata dos blocos de um container (ex.: .pui-pagina).
       As linhas de tabelas e listas lá dentro também caem em sequência. */
    entrada(el) {
      el.classList.add('pui-anima');
      ordenarEntrada([...el.children]);
      $$('.pui-tabela', el).forEach(t => ordenarEntrada([...t.tBodies[0]?.rows || []]));
      $$('.pui-lista-linha:not(.pui-lista-cab)', el).forEach((l, i) => l.style.setProperty('--pui-ordem', i));
    }
  });

  function iniciarTudo(raiz = document) {
    $$('[data-pui]', raiz).forEach(el => {
      if (el.puiPronto) return;
      el.dataset.pui.split(' ').forEach(tipo => iniciar[tipo]?.(el));
      el.puiPronto = true;
    });
    $$('[data-pui-busca]', raiz).forEach(el => { if (!el.puiPronto) { filtrarTabela(el); el.puiPronto = true; } });
    $$('[data-pui-icone]', raiz).forEach(el => {
      if (el.puiPronto) return; el.puiPronto = true;
      el.classList.add('pui-icone'); el.innerHTML = icone(el.dataset.puiIcone);
    });
    $$('[data-pui-chips]', raiz).forEach(g => {
      if (g.puiPronto) return; g.puiPronto = true;
      g.addEventListener('click', (e) => {
        const c = e.target.closest('.pui-chip'); if (!c) return;
        $$('.pui-chip', g).forEach(x => { x.classList.toggle('ativo', x === c); x.setAttribute('aria-pressed', x === c); });
        g.dispatchEvent(new CustomEvent('pui:chip', { detail: { valor: c.dataset.valor ?? c.textContent.trim() }, bubbles: true }));
      });
    });
  }

  document.addEventListener('click', (e) => {
    const abrir = e.target.closest('[data-pui-abrir]');
    if (abrir) { e.preventDefault(); gaveta.abrir(abrir.dataset.puiAbrir); return; }
    if (e.target.closest('.pui-gaveta [data-pui-fechar]')) { gaveta.fechar(); return; }
    const cp = e.target.closest('[data-pui-copiar]');
    if (cp) { const alvo = $(cp.dataset.puiCopiar); if (alvo) copiar(alvo.value ?? alvo.textContent, cp.dataset.puiAviso || 'Copiado'); return; }
    if (e.target.closest('[data-pui-alternar-menu]')) $('.pui-menu')?.classList.toggle('aberto');
  });

  // Inicia já (o script fica no fim do <body>) e de novo quando a página terminar de carregar,
  // para pegar algo que veio depois. Cada elemento só é iniciado uma vez.
  if (document.body) iniciarTudo();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => iniciarTudo());

  window.PUI = {
    tema, modal, toast, gaveta, carregando, erroCampo, iniciar: iniciarTudo,
    faixa, faixas, medidor, grafico, icone, icones: ICONES_SVG, copiar, logoPorNome, personalizar,
    esqueleto, contar, reanimar, ordenarEntrada,
    formatar: { numero, porcento },
    versao: '1.2'
  };
})();
