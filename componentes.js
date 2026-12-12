/* Componentes visuais reutilizados, sem dependências externas. */
'use strict';
const UI = (() => {
  const paths = {
    cake:'M4 11h16v10H4z M4 15c3 3 5-3 8 0s5-3 8 0 M7 11V7h10v4 M12 3v4 M2 21h20',
    cupcake:'M7 13h10l-1 8H8z M5 12a3 3 0 0 1 2-5 5 5 0 0 1 10 0 3 3 0 0 1 2 5z',
    layers:'m12 3 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
    pizza:'m4 4 16 4-12 13z M4 4c4-1 11 0 16 4 M9 9h.01 M11 14h.01 M14 10h.01',
    cup:'M7 4h10l-1 12H8z M5 4h14 M12 16v5 M8 21h8 M8 8h8',
    search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    heart:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8',
    cart:'M2 3h3l3 12h11l3-9H6 M9 20h.01 M18 20h.01',
    user:'M20 21v-2a7 7 0 0 0-14 0v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    bag:'M4 7h16v14H4z M8 7V5a4 4 0 0 1 8 0v2',
    calendar:'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 14h2 M12 14h2 M7 18h2',
    chart:'M4 3v18h18 M8 17v-5 M13 17V7 M18 17v-8',
    box:'m3 7 9-4 9 4v11l-9 4-9-4z M3 7l9 5 9-5 M12 12v10 M7 5l10 5',
    settings:'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8 M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z',
    logout:'M10 3H4v18h6 M9 12h12 M17 8l4 4-4 4',
    home:'m3 10 9-7 9 7v11h-6v-7H9v7H3z',
    close:'m6 6 12 12 M6 18 18 6', menu:'M4 6h16 M4 12h16 M4 18h16', plus:'M12 5v14 M5 12h14',minus:'M5 12h14',
    chevron:'m9 5 7 7-7 7',trash:'M3 6h18 M6 6l1 15h10l1-15 M9 6V3h6v3 M10 10v7 M14 10v7',
    truck:'M1 5h13v12H1z M14 9h4l5 5v3h-9 M5 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M18 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
    pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    check:'m5 12 4 4L19 6',clock:'M12 6v6l4 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    lock:'M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4 M12 14v3',
    phone:'M6 3H3c-2 9 9 20 18 18v-5l-5-2-3 3-6-6 3-3-2-5z',
    mail:'M2 4h20v16H2z m0 0 10 9L22 4',send:'m3 3 18 9-18 9 4-9z M7 12h14',
    print:'M6 9V3h12v6 M6 18H3V9h18v9h-3 M6 14h12v7H6z M17 11h.01',
    message:'M21 15a3 3 0 0 1-3 3H8l-5 4V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3z M7 8h10 M7 12h7',
    info:'M12 11v6 M12 7h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',gift:'M3 8h18v4H3z M5 12v9h14v-9 M12 8v13 M12 8C2 8 5-2 12 8c7-10 10 0 0 0',
    card:'M2 4h20v16H2z M2 9h20 M6 16h4',pix:'m12 2 10 10-10 10L2 12z m-5 5 5 5 5-5 M7 17l5-5 5 5',money:'M2 5h20v14H2z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M5 9h.01 M19 15h.01',
    eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dinheiro = n => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
  const data = (s,opts={day:'2-digit',month:'long',year:'numeric'}) => {const d=new Date(s.length===10?s+'T12:00:00':s);return Number.isNaN(d.valueOf())?'Data não informada':d.toLocaleDateString('pt-BR',opts);};
  const icone = (nome,classe='') => `<svg class="icone ${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[nome]||paths.cake}"/></svg>`;
  const foto = (p,classe='',lazy=true) => `<img class="${classe}" src="assets/img/${esc(p.foto)}.png" alt="${esc(p.nome)}" ${lazy?'loading="lazy"':''} width="320" height="280">`;
  const marca = () => `<a class="marca" href="#/inicio" aria-label="Cantinho Doce, início"><span class="marca-simbolo">${icone('cake')}</span><span>${esc(Loja.estado.config.nome)}<small>CONFEITARIA ARTESANAL</small></span></a>`;
  function cabecalho(ativo='') {
    const n=Loja.estado.carrinho.reduce((s,i)=>s+i.quantidade,0);
    return `<header class="cabecalho"><div class="cabecalho-inner">${marca()}<button class="icon-button menu-toggle" type="button" data-action="menu" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu-principal">${icone('menu')}</button><nav class="nav-principal" id="menu-principal" aria-label="Navegação principal"><a href="#/inicio" ${ativo==='inicio'?'aria-current="page"':''}>Início</a><a href="#/catalogo" ${ativo==='catalogo'?'aria-current="page"':''}>Produtos</a><a href="#/inicio?sec=encomendas">Sob encomenda</a><a href="#/inicio?sec=sobre">Sobre nós</a></nav><form class="busca-topo" data-form="busca" role="search"><label class="sr-only" for="busca-topo">Buscar produtos</label>${icone('search')}<input id="busca-topo" name="busca" placeholder="O que deseja hoje?" type="search" maxlength="80"><button class="sr-only" type="submit">Buscar</button></form><div class="header-actions"><a class="icon-button" href="#/suporte" aria-label="Suporte e atendimento">${icone('message')}</a><a class="icon-button" href="#/catalogo?favoritos=1" aria-label="Meus favoritos">${icone('heart')}</a><a class="icon-button cart-link" href="#/carrinho" aria-label="Carrinho, ${n} ${n===1?'item':'itens'}">${icone('cart')}<span class="cart-count">${n}</span></a><a class="icon-button" href="${Loja.estado.sessao?'#/suporte':'#/entrar'}" aria-label="${Loja.estado.sessao?'Minha conta':'Entrar na minha conta'}">${icone('user')}</a></div></div></header>`;
  }
  const rodape = () => `<footer class="rodape"><div class="container rodape-inner"><div>${marca()}<p>Pequenos doces. Grandes momentos.</p><small>© ${new Date().getFullYear()} Cantinho Doce. Feito com carinho.</small></div><nav aria-label="Links do rodapé"><a href="#/suporte">Fale conosco</a><a href="#/pedido/1234">Acompanhar pedido</a><button data-action="institucional" data-tipo="privacidade">Política de privacidade</button><button data-action="institucional" data-tipo="termos">Termos de uso</button><a href="#/admin">Painel administrativo</a></nav><div class="rodape-contato">${icone('clock')} ${esc(Loja.estado.config.horario)}<span class="demo-note">Demonstração · pedidos e pagamentos fictícios</span></div></div></footer>`;
  function publico(conteudo,ativo='',classe='') {return `${cabecalho(ativo)}<main id="conteudo" tabindex="-1" class="container pagina ${classe}">${conteudo}</main>${rodape()}<a href="#/suporte" class="chat-float" aria-label="Abrir atendimento">${icone('message')}</a>`;}
  function card(p) {return `<article class="produto-card"><a class="produto-imagem" href="#/produto/${p.id}">${foto(p)}${p.selo?`<span class="selo">${esc(p.selo)}</span>`:''}</a><button class="favorito icon-button ${Loja.estado.favoritos.includes(p.id)?'selecionado':''}" data-action="favorito" data-id="${p.id}" aria-label="Favoritar ${esc(p.nome)}" aria-pressed="${Loja.estado.favoritos.includes(p.id)}">${icone('heart')}</button><div class="produto-info"><h3><a href="#/produto/${p.id}">${esc(p.nome)}</a></h3><p class="produto-tamanho">${esc(p.tamanho)}</p><div class="avaliacao"><span aria-label="Nota ${p.nota} de 5">★★★★★</span><small>(${p.avaliacoes})</small></div><div class="produto-preco"><strong>${dinheiro(p.preco)}</strong><button class="btn btn-small" data-action="adicionar" data-id="${p.id}">${icone('plus')} Adicionar</button></div></div></article>`;}
  const vazio = (titulo,descricao,link='#/catalogo',botao='Explorar produtos') => `<div class="vazio">${icone('bag')}<h2>${esc(titulo)}</h2><p>${esc(descricao)}</p><a class="btn" href="${link}">${botao}</a></div>`;
  const quantidade = (valor,atributos='',nome='Quantidade') => `<div class="quantidade"><button type="button" data-action="quantidade" data-delta="-1" ${atributos} aria-label="Diminuir ${nome}">${icone('minus')}</button><span aria-live="polite">${valor}</span><button type="button" data-action="quantidade" data-delta="1" ${atributos} aria-label="Aumentar ${nome}">${icone('plus')}</button></div>`;
  const badge = (p) => `<span class="badge status-${p.status}">${icone(p.status===3?'truck':p.status===4?'check':'clock')}${esc(Loja.etapas(p)[p.status])}</span>`;
  const breadcrumb = (atual,anterior='Produtos',destino='#/catalogo') => `<nav class="breadcrumb" aria-label="Você está em"><a href="#/inicio">Início</a><span>/</span><a href="${destino}">${esc(anterior)}</a><span>/</span><span aria-current="page">${esc(atual)}</span></nav>`;
  function resumo(valores,botao='') {return `<section class="painel resumo"><h2>Resumo do pedido</h2><dl><div><dt>Subtotal</dt><dd>${dinheiro(valores.subtotal)}</dd></div><div><dt>Taxa de entrega</dt><dd>${valores.frete?dinheiro(valores.frete):'Grátis (retirada)'}</dd></div><div><dt>Desconto</dt><dd>− ${dinheiro(valores.desconto)}</dd></div><div class="total"><dt>Total</dt><dd>${dinheiro(valores.total)}</dd></div></dl>${botao}<p class="nota-segura">${icone('lock')} Compra demonstrativa · sem cobrança</p></section>`;}
  function clienteMenu(ativo='suporte') {return `<aside class="cliente-menu painel"><div class="cliente-identidade"><span class="avatar">${esc((Loja.estado.sessao?.nome||'Visitante').slice(0,1))}</span><div><strong>Olá, ${esc((Loja.estado.sessao?.nome||'visitante').split(' ')[0])}!</strong><small>Seu cantinho de doçura</small></div></div><a class="btn" href="#/pedido/${Loja.estado.pedidos.filter(p=>p.status<4).slice(-1)[0]?.id||1234}">Acompanhar pedido</a><nav aria-label="Menu do cliente"><a href="#/suporte?painel=pedidos" ${ativo==='pedidos'?'aria-current="page"':''}>${icone('bag')}Meus pedidos</a><a href="#/suporte?painel=historico" ${ativo==='historico'?'aria-current="page"':''}>${icone('clock')}Histórico de pedidos</a><a href="#/catalogo?favoritos=1">${icone('heart')}Meus favoritos</a><a href="#/suporte?painel=entrega" ${ativo==='entrega'?'aria-current="page"':''}>${icone('truck')}Informações de entrega</a><a href="#/suporte" ${ativo==='suporte'?'aria-current="page"':''}>${icone('message')}Central de ajuda</a></nav><div class="menu-bottom"><button data-action="perfil">${icone('settings')}Minha conta</button><button data-action="sair">${icone('logout')}${Loja.estado.sessao?'Sair':'Entrar'}</button></div></aside>`;}
  let toastTimer;
  function avisar(msg) {const el=document.getElementById('notificacoes');clearTimeout(toastTimer);el.textContent=msg;el.classList.add('visivel');toastTimer=setTimeout(()=>el.classList.remove('visivel'),4500);}
  function modal(titulo,conteudo) {const d=document.getElementById('modal');d.innerHTML=`<div class="modal-cabecalho"><h2 id="modal-titulo">${esc(titulo)}</h2><button class="icon-button" data-action="fechar-modal" aria-label="Fechar janela">${icone('close')}</button></div><div class="modal-corpo">${conteudo}</div>`;d.showModal();}
  return {esc,dinheiro,data,icone,foto,marca,cabecalho,rodape,publico,card,vazio,quantidade,badge,breadcrumb,resumo,clienteMenu,avisar,modal};
})();
