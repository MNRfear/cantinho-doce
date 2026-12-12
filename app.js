/* Navegação, eventos e fluxos da demonstração. Funciona também por file://. */
'use strict';
const APP = (() => {
  const raiz=document.getElementById('app');
  function rota() {
    const hash=location.hash.slice(1)||'/inicio',interrogacao=hash.indexOf('?');
    const caminho=interrogacao<0?hash:hash.slice(0,interrogacao),query=interrogacao<0?'':hash.slice(interrogacao+1);
    let partes;try{partes=caminho.split('/').filter(Boolean).map(decodeURIComponent);}catch(_){partes=['inexistente'];}
    return {nome:partes[0]||'inicio',id:partes[1],params:new URLSearchParams(query)};
  }
  function ir(destino) { if(location.hash===destino)render();else location.hash=destino; }
  function focoAtual() {
    const el=document.activeElement;if(!el||!raiz.contains(el))return '';
    if(el.id)return '#'+CSS.escape(el.id);
    if(el.name)return `${el.tagName.toLowerCase()}[name="${CSS.escape(el.name)}"][value="${CSS.escape(el.value)}"]`;
    if(el.dataset.action){let seletor=`[data-action="${CSS.escape(el.dataset.action)}"]`;for(const nome of ['id','index','delta','escopo','data','horario','filtro'])if(el.dataset[nome])seletor+=`[data-${nome}="${CSS.escape(el.dataset[nome])}"]`;return seletor;}
    return '';
  }
  function render(opcoes={}) {
    const y=window.scrollY,seletor=opcoes.manterPosicao?focoAtual():'',r=rota();let html,titulo;
    switch(r.nome) {
      case 'inicio':html=PAGINAS.inicio();titulo='Confeitaria artesanal';break;
      case 'catalogo':html=PAGINAS.catalogo(r.params);titulo=r.params.has('favoritos')?'Meus favoritos':'Produtos';break;
      case 'produto':html=PAGINAS.produto(r.id);titulo=Loja.produto(r.id)?.nome||'Produto não encontrado';break;
      case 'carrinho':html=PAGINAS.carrinho();titulo='Carrinho e agendamento';break;
      case 'entrar':html=PAGINAS.entrar();titulo='Entrar';break;
      case 'cadastro':html=PAGINAS.cadastro();titulo='Criar conta';break;
      case 'pedido':html=PAGINAS.pedido(r.id);titulo='Acompanhar pedido #'+(Number(r.id)||'');break;
      case 'suporte':html=PAGINAS.suporte(r.params);titulo='Meu cantinho e atendimento';break;
      case 'admin':html=ADMIN.painel(r.params);titulo='Painel administrativo';break;
      case 'relatorios':if(/^\d{4}-(0[1-9]|1[0-2])$/.test(r.params.get('mes')||''))Vista.mesRelatorio=r.params.get('mes');html=ADMIN.relatorios();titulo='Relatório mensal';break;
      default:html=PAGINAS.naoEncontrado();titulo='Página não encontrada';
    }
    raiz.innerHTML=html;document.title=`${titulo} | ${Loja.estado.config.nome}`;
    const busca=document.getElementById('busca-topo');if(busca&&r.nome==='catalogo')busca.value=r.params.get('busca')||'';
    if(opcoes.manterPosicao){if(seletor)raiz.querySelector(seletor)?.focus({preventScroll:true});window.scrollTo({top:y,left:0,behavior:'instant'});}
    else {document.getElementById('conteudo')?.focus({preventScroll:true});window.scrollTo({top:0,left:0,behavior:'instant'});}
    if(r.nome==='inicio'&&['encomendas','sobre'].includes(r.params.get('sec')))document.getElementById(r.params.get('sec'))?.scrollIntoView({block:'start'});
    const chat=document.getElementById('chat-mensagens');if(chat)chat.scrollTop=chat.scrollHeight;
  }
  function atualizarCabecalho() {const h=raiz.querySelector('.cabecalho');if(h)h.outerHTML=UI.cabecalho(rota().nome==='inicio'?'inicio':rota().nome==='catalogo'||rota().nome==='produto'?'catalogo':'');}
  function guardarCheckout() {document.querySelectorAll('[data-checkout]').forEach(el=>{if(el.type==='radio'&&!el.checked)return;Loja.estado.checkout[el.dataset.checkout]=el.value;});Loja.salvar();}
  function erro(form,texto) {const el=form.querySelector('.erro-form');if(el){el.textContent=texto;el.tabIndex=-1;el.focus();}else UI.avisar(texto);}
  function confirmar(form) {
    guardarCheckout();const c=Loja.estado.checkout,fd=new FormData(form),valores=Loja.resumo();
    if(!Loja.estado.carrinho.length)return erro(form,'Adicione pelo menos um produto ao carrinho.');
    if(!Loja.dataDisponivel(c.data))return erro(form,'Escolha uma data disponível no calendário, a partir de amanhã.');
    if(!Loja.horarioDisponivel(c.data,c.horario))return erro(form,'Escolha um horário disponível para a data selecionada.');
    if(!DADOS.pagamentos[c.pagamento])return erro(form,'Selecione uma forma de pagamento.');
    if(c.recebimento==='entrega'&&String(fd.get('endereco')||'').trim().length<10)return erro(form,'Informe o endereço completo para entrega.');
    if(c.pagamento==='dinheiro'&&c.troco&&Math.round(Number(c.troco)*100)<valores.total)return erro(form,'O valor para troco deve ser igual ou maior que o total do pedido.');
    const cliente=String(fd.get('cliente')||'').trim();if(cliente.length<2)return erro(form,'Informe o nome de quem receberá o pedido.');
    const id=Math.max(1234,...Loja.estado.pedidos.map(p=>p.id))+1;
    const p={id,cliente,email:String(fd.get('email')).trim(),criado:new Date().toISOString(),data:c.data,horario:c.horario,recebimento:c.recebimento,endereco:c.recebimento==='entrega'?String(fd.get('endereco')).trim():DADOS.loja,pagamento:c.pagamento,troco:c.pagamento==='dinheiro'?c.troco:'',frete:valores.frete,desconto:0,status:0,itens:Loja.estado.carrinho.map(i=>({...i}))};
    Loja.estado.pedidos.push(p);Loja.estado.carrinho=[];Loja.estado.checkout={recebimento:'retirada',pagamento:'',data:'',horario:'',endereco:'',troco:''};Loja.salvar();ir('#/pedido/'+id);UI.avisar(`Pedido demonstrativo #${id} confirmado. Nenhuma cobrança foi realizada.`);
  }
  function conta(form,cadastro) {
    const fd=new FormData(form),email=String(fd.get('email')).trim(),nome=cadastro?String(fd.get('nome')).trim():email.split('@')[0].replace(/[._-]/g,' ');
    if(cadastro&&nome.length<3)return erro(form,'Informe seu nome com pelo menos 3 caracteres.');
    if(cadastro){const numeros=String(fd.get('telefone')).replace(/\D/g,'');if(numeros.length<10||numeros.length>13)return erro(form,'Informe um telefone válido com DDD.');}
    Loja.estado.sessao={nome:nome||'Visitante',email,endereco:cadastro?String(fd.get('endereco')).trim():''};
    form.reset();Loja.salvar();ir('#/suporte');UI.avisar(cadastro?'Sessão demonstrativa criada. A senha foi descartada.':'Você entrou na demonstração. Nenhuma senha foi armazenada.');
  }
  function respostaChat(texto) {
    const t=PAGINAS.normalizar(texto);
    if(/gluten|alerg|ingred|restric|lactose/.test(t))return 'Os ingredientes e alergênicos estão nos detalhes de cada produto. Confirme as condições de preparo com a confeitaria: não podemos garantir ausência de contaminação cruzada nesta demonstração.';
    if(/personal|bolo|aniversario/.test(t))return 'Você pode personalizar o bolo temático de chocolate em Produtos. Escreva o nome para o bolo, adicione ao carrinho e escolha uma data disponível. Tudo funciona como uma simulação local.';
    if(/entrega|prazo|retira|horario|frete/.test(t))return 'No carrinho, escolha entrega (taxa ilustrativa de R$ 15,00) ou retirada sem custo, a partir de amanhã, de segunda a sábado. Depois escolha o horário disponível.';
    if(/pix|paga|cartao|dinheiro|troco/.test(t))return 'Você pode escolher Pix, cartão ou dinheiro no carrinho. São opções demonstrativas: não geramos cobranças e não pedimos dados de cartão.';
    if(/pedido|acompan|status/.test(t))return 'Em Meus pedidos, abra um pedido para ver os itens e a linha do tempo. O painel administrativo permite avançar as etapas da demonstração.';
    if(/ola|oi|bom dia|boa tarde|boa noite/.test(t))return 'Olá! É um prazer receber você no Cantinho Doce. Posso ajudar com entrega, pagamento, personalização e acompanhamento de pedidos.';
    return 'Sou uma assistente demonstrativa com respostas locais. Posso orientar sobre pedidos, entrega, pagamento e ingredientes. Para uma encomenda real, seria necessário falar com a confeitaria.';
  }
  function chat(form) {
    const input=form.elements.mensagem,texto=input.value.trim();if(!texto)return;
    const hora=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    Vista.chat.push({autor:'usuario',texto,hora},{autor:'clara',texto:respostaChat(texto),hora});if(Vista.chat.length>100)Vista.chat=Vista.chat.slice(-100);
    document.getElementById('chat-mensagens').innerHTML=PAGINAS.mensagensChat();const el=document.getElementById('chat-mensagens');el.scrollTop=el.scrollHeight;form.reset();input.focus();
  }
  function abrirPerfil() {
    const s=Loja.estado.sessao;if(!s)return ir('#/entrar');
    UI.modal('Meu cantinho',`<form class="form-stack" data-form="perfil"><label>Nome<input name="nome" value="${UI.esc(s.nome)}" minlength="2" maxlength="80" required></label><label>E-mail<input name="email" type="email" value="${UI.esc(s.email)}" maxlength="120" required></label><label>Endereço de entrega<input name="endereco" value="${UI.esc(s.endereco)}" maxlength="200"></label><p class="demo-note">Informações da sua sessão demonstrativa neste navegador.</p><button class="btn" type="submit">Salvar informações</button></form>`);
  }
  function configuracoes() {UI.modal('Configurações da confeitaria',`<form class="form-stack" data-form="configuracoes"><label>Nome da confeitaria<input name="nome" value="${UI.esc(Loja.estado.config.nome)}" minlength="2" maxlength="60" required></label><label>Horário de funcionamento<input name="horario" value="${UI.esc(Loja.estado.config.horario)}" minlength="5" maxlength="100" required></label><p class="demo-note">Estas preferências ficam somente neste navegador.</p><button class="btn" type="submit">Salvar preferências</button></form>`);}
  document.addEventListener('click',event=>{
    const skip=event.target.closest('.skip-link');if(skip){event.preventDefault();const alvo=document.getElementById('conteudo');alvo?.focus();alvo?.scrollIntoView();return;}
    const el=event.target.closest('[data-action]');if(!el||el.disabled)return;const a=el.dataset.action;
    if(a==='menu'||a==='menu-admin'){const id=a==='menu'?'menu-principal':'menu-admin',nav=document.getElementById(id),aberto=nav.classList.toggle('aberto');el.setAttribute('aria-expanded',String(aberto));el.setAttribute('aria-label',aberto?'Fechar menu':'Abrir menu');return;}
    if(a==='favorito'){Loja.favorito(el.dataset.id);render({manterPosicao:true});return;}
    if(a==='adicionar'){Loja.adicionar(el.dataset.id);atualizarCabecalho();UI.avisar('Produto adicionado ao carrinho com carinho.');return;}
    if(a==='comprar-produto'){const nome=document.getElementById('nome-bolo')?.value||'';Loja.adicionar(el.dataset.id,Vista.quantidade,nome);atualizarCabecalho();UI.avisar('Produto adicionado! Acesse o carrinho para agendar seu pedido.');return;}
    if(a==='quantidade'){const delta=Number(el.dataset.delta);if(el.dataset.escopo==='produto'){Vista.quantidade=Math.max(1,Math.min(99,Vista.quantidade+delta));el.parentElement.querySelector('span').textContent=Vista.quantidade;}else{guardarCheckout();const i=Loja.estado.carrinho[Number(el.dataset.index)];if(i)i.quantidade=Math.max(1,Math.min(99,i.quantidade+delta));Loja.salvar();render({manterPosicao:true});}return;}
    if(a==='remover'){guardarCheckout();Loja.estado.carrinho.splice(Number(el.dataset.index),1);Loja.salvar();render({manterPosicao:true});UI.avisar('Produto removido do carrinho.');return;}
    if(a==='foto'){document.getElementById('foto-principal').src='assets/img/'+el.dataset.foto+'.png';document.querySelectorAll('.miniatura').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));return;}
    if(a==='carrinho-exemplo'){Loja.adicionar('bolo-chocolate');Loja.adicionar('brigadeiros');render();return;}
    if(a==='mes'){guardarCheckout();Vista.mesCalendario=new Date(Vista.mesCalendario.getFullYear(),Vista.mesCalendario.getMonth()+Number(el.dataset.delta),1);render({manterPosicao:true});return;}
    if(a==='dia'){guardarCheckout();if(Loja.dataDisponivel(el.dataset.data)){Loja.estado.checkout.data=el.dataset.data;Loja.estado.checkout.horario='';Loja.salvar();render({manterPosicao:true});}return;}
    if(a==='horario'){guardarCheckout();Loja.estado.checkout.horario=el.dataset.horario;Loja.salvar();render({manterPosicao:true});return;}
    if(a==='senha'){const campo=document.getElementById(el.dataset.campo),mostrar=campo.type==='password';campo.type=mostrar?'text':'password';el.setAttribute('aria-label',mostrar?'Ocultar senha':'Mostrar senha');el.setAttribute('aria-pressed',String(mostrar));return;}
    if(a==='recuperar'){UI.modal('Recuperar acesso',`<p>Esta é uma demonstração, sem conta ou senha real. Você pode entrar com qualquer e-mail válido e uma senha de exemplo de pelo menos 4 caracteres.</p><p>Nenhum e-mail será enviado.</p><button class="btn" data-action="fechar-modal">Entendi</button>`);return;}
    if(a==='contato'){UI.modal('Fale com o Cantinho Doce',`<p>Use o chat da Clara para explorar o atendimento demonstrativo ou consulte as perguntas frequentes.</p><p>Um número de WhatsApp real não foi configurado. Nenhuma mensagem será enviada para fora desta demonstração.</p><a class="btn" href="#/suporte" data-action="fechar-modal-link">Abrir atendimento</a>`);return;}
    if(a==='institucional'){const privado=el.dataset.tipo==='privacidade';UI.modal(privado?'Política de privacidade':'Termos de uso',privado?'<p>Esta demonstração salva carrinho, favoritos, preferências e pedidos no armazenamento deste navegador. Não usa rastreadores, cookies de publicidade ou serviços externos.</p><p>Use dados fictícios. As senhas são descartadas. Para apagar as informações locais, remova os dados deste site nas configurações do navegador.</p>':'<p>O Cantinho Doce é um projeto estático para apresentação. Produtos, preços, avaliações, disponibilidade e endereços são ilustrativos.</p><p>Cadastro, compras, pagamentos, atendimento e administração são simulações. Não há cobrança, reserva ou entrega real.</p>');return;}
    if(a==='perfil'){abrirPerfil();return;}
    if(a==='sair'){if(!Loja.estado.sessao)return ir('#/entrar');Loja.estado.sessao=null;Loja.salvar();ir('#/inicio');UI.avisar('Você saiu da sessão demonstrativa.');return;}
    if(a==='sair-admin'){ir('#/inicio');return;}
    if(a==='configuracoes'){configuracoes();return;}
    if(a==='filtro-admin'){Vista.filtroAdmin=el.dataset.filtro;render({manterPosicao:true});return;}
    if(a==='limpar-busca-admin'){Vista.buscaAdmin='';render({manterPosicao:true});return;}
    if(a==='avancar-pedido'){const p=Loja.estado.pedidos.find(p=>String(p.id)===el.dataset.id);if(p&&p.status<4){p.status++;Loja.salvar();render({manterPosicao:true});UI.avisar(`Pedido #${p.id}: ${Loja.etapas(p)[p.status]}.`);}return;}
    if(a==='detalhes-relatorio'){UI.modal('Desempenho de todos os produtos',ADMIN.tabela(ADMIN.dadosRelatorio(Vista.mesRelatorio).vendas,100));return;}
    if(a==='imprimir'){window.print();return;}
    if(a==='fechar-modal'||a==='fechar-modal-link'){document.getElementById('modal').close();return;}
  });
  document.addEventListener('input',event=>{const el=event.target;if(el.setCustomValidity)el.setCustomValidity('');if(el.dataset.checkout){Loja.estado.checkout[el.dataset.checkout]=el.value;Loja.salvar();}if(el.id==='nome-bolo')Vista.personalizacao=el.value;});
  document.addEventListener('change',event=>{
    const el=event.target;
    if(el.dataset.checkout&&el.type==='radio'){guardarCheckout();render({manterPosicao:true});return;}
    if(el.dataset.change==='ordenar'){const ps=rota().params;ps.set('ordem',el.value);ps.delete('pagina');ir('#/catalogo?'+ps.toString());}
    if(el.dataset.change==='relatorio-mes')ir('#/relatorios?mes='+el.value);
  });
  document.addEventListener('invalid',event=>{
    const el=event.target;if(!el.setCustomValidity)return;
    if(el.validity.valueMissing)el.setCustomValidity(el.type==='radio'?'Selecione uma opção.':'Preencha este campo.');
    else if(el.validity.typeMismatch&&el.type==='email')el.setCustomValidity('Informe um e-mail válido.');
    else if(el.validity.tooShort)el.setCustomValidity(`Use pelo menos ${el.minLength} caracteres.`);
    else if(el.validity.rangeUnderflow)el.setCustomValidity(`Use um valor maior ou igual a ${el.min}.`);
    else if(el.validity.rangeOverflow)el.setCustomValidity(`Use um valor menor ou igual a ${el.max}.`);
    else if(el.validity.badInput)el.setCustomValidity('Informe um valor válido.');
  },true);
  document.addEventListener('submit',event=>{
    const form=event.target;if(!form.dataset.form)return;event.preventDefault();
    const fd=new FormData(form);
    switch(form.dataset.form){
      case 'busca':ir('#/catalogo?busca='+encodeURIComponent(String(fd.get('busca')).trim()));break;
      case 'checkout':confirmar(form);break;
      case 'entrar':conta(form,false);break;
      case 'cadastro':conta(form,true);break;
      case 'chat':chat(form);break;
      case 'busca-admin':Vista.buscaAdmin=String(fd.get('busca')).trim();render({manterPosicao:true});break;
      case 'perfil':Loja.estado.sessao={nome:String(fd.get('nome')).trim(),email:String(fd.get('email')).trim(),endereco:String(fd.get('endereco')).trim()};Loja.salvar();document.getElementById('modal').close();render({manterPosicao:true});UI.avisar('Informações atualizadas.');break;
      case 'configuracoes':Loja.estado.config={nome:String(fd.get('nome')).trim(),horario:String(fd.get('horario')).trim()};Loja.salvar();document.getElementById('modal').close();render({manterPosicao:true});UI.avisar('Preferências salvas neste navegador.');break;
    }
  });
  document.getElementById('modal').addEventListener('click',event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.currentTarget.close();}});
  window.addEventListener('hashchange',()=>{document.getElementById('modal').close();Vista.quantidade=1;Vista.personalizacao='';render();});
  window.addEventListener('storage',event=>{if(event.key==='cantinho-doce:v1')UI.avisar('Há alterações em outra aba. Recarregue esta página para atualizá-las.');});
  if(!location.hash)history.replaceState(null,'','#/inicio');
  const c=Loja.estado.checkout;
  if(c.data&&!Loja.dataDisponivel(c.data)){c.data='';c.horario='';Loja.salvar();}
  if(c.data)Vista.mesCalendario=new Date(c.data+'T12:00:00');
  render();
  if(!Loja.persistente)UI.avisar('O armazenamento local não está disponível. As alterações durarão apenas nesta visita.');
  return {render,rota,ir};
})();
