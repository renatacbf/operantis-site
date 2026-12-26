{
  const el = id => document.getElementById(id);
  const menu = el('menu'), abrir = el('abrir');
  const mostrar = sim => {
    menu.classList.toggle('aberto', sim);
    abrir.setAttribute('aria-expanded', sim);
    abrir.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu');
  };
  abrir.addEventListener('click', () => mostrar(!menu.classList.contains('aberto')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) mostrar(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') mostrar(false); });

  // o botão fixo some enquanto o contato está na tela, para não cobrir os campos
  if (el('contato') && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver(v => el('zap').classList.toggle('some', v[v.length - 1].isIntersecting));
    obs.observe(el('contato'));
  }

  // conta cliques nos contatos; sem o contador na página, não faz nada
  const contar = nome => { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: nome, title: nome, event: true }); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.closest('#aviso')) return;
    if (a.href.includes('wa.me')) contar('clique-whatsapp');
    else if (a.protocol === 'mailto:') contar('clique-email');
    else if (a.protocol === 'tel:') contar('clique-telefone');
    else if (a.href.includes('instagram.com')) contar('clique-instagram');
  });

  const form = el('demo');
  if (form) {
    // quem vem da página de um módulo já chega com o assunto escolhido
    const pedido = new URLSearchParams(location.search).get('assunto');
    for (const o of el('assunto').options) if (o.text === pedido) o.selected = true;

    // cada pedido vira uma resposta no formulário "Pedidos do site", na conta da Operantis
    const DESTINO = 'https://docs.google.com/forms/d/e/1FAIpQLSeloqrmF0Lel7R2D14GO8IcdW8Bal1sYfxWgIemaILn10dbtA/formResponse';
    const CAMPOS = { nome: 105059906, whatsapp: 1123652337, empresa: 571882015, cidade: 175989364, cargo: 1972831641, assunto: 255338285 };
    const CANAL = 2084348967;

    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form), v = k => String(d.get(k) || '').trim();
      if (v('site')) return;
      const email = Boolean(e.submitter && e.submitter.value === 'email');
      const texto = ['Olá! Quero agendar uma demonstração da Operantis.', '', 'Nome: ' + v('nome'), 'WhatsApp: ' + v('whatsapp'), 'Empresa: ' + v('empresa'), 'Cidade: ' + v('cidade'), 'Cargo: ' + v('cargo'), 'O que quero resolver primeiro: ' + v('assunto')].join('\n');

      const link = document.createElement('a');
      if (email) {
        link.href = 'mailto:contato@operantis.com.br?subject=' + encodeURIComponent('Demonstração: ' + v('empresa')) + '&body=' + encodeURIComponent(texto.replace(/\n/g, '\r\n'));
        link.textContent = 'Abrir o e-mail';
      } else {
        link.href = 'https://wa.me/5547988041975?text=' + encodeURIComponent(texto);
        link.target = '_blank'; link.rel = 'noopener noreferrer';
        link.textContent = 'Abrir o WhatsApp';
      }
      const avisar = t => el('aviso').replaceChildren(t + ' Se a mensagem não abriu, use este link: ', link, '.');

      const corpo = new URLSearchParams();
      for (const k in CAMPOS) corpo.set('entry.' + CAMPOS[k], v(k));
      corpo.set('entry.' + CANAL, email ? 'E-mail' : 'WhatsApp');
      // o Google não deixa ler a resposta; só dá para saber se o envio saiu do navegador
      fetch(DESTINO, { method: 'POST', mode: 'no-cors', body: corpo, keepalive: true })
        .then(() => avisar('Pedido enviado. Se quiser falar agora, envie também a mensagem que preparamos.'))
        .catch(() => avisar('Falta um passo: envie a mensagem que preparamos.'));

      contar(email ? 'pedido-email' : 'pedido-whatsapp');
      if (email) location.href = link.href;
      else window.open(link.href, '_blank', 'noopener');
    });
  }
}
