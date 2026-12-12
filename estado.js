/* Persistência local tolerante a indisponibilidade e dados inválidos. */
'use strict';
const Loja = (() => {
  const chave = 'cantinho-doce:v1';
  const produto = id => DADOS.produtos.find(p => p.id === id);
  const inteiro = (v, minimo=0, maximo=99999999) => Number.isInteger(v) && v>=minimo && v<=maximo;
  const texto = (v, max=200) => typeof v === 'string' ? v.slice(0,max) : '';
  const itensValidos = itens => Array.isArray(itens) && itens.length<=100 && itens.every(i => i && produto(i.produto) && inteiro(i.quantidade,1,99) && typeof i.nomeBolo==='string');
  const padrao = () => ({carrinho:[],favoritos:[],sessao:null,pedidos:DADOS.pedidosIniciais(),checkout:{recebimento:'retirada',pagamento:'',data:'',horario:'',endereco:'',troco:''},config:{nome:'Cantinho Doce',horario:'Terça a sábado, das 9h às 18h'}});
  let estado = padrao();
  let persistente = true;
  try {
    const salvo = JSON.parse(localStorage.getItem(chave));
    if (salvo && typeof salvo==='object') {
      if (itensValidos(salvo.carrinho)) estado.carrinho = salvo.carrinho;
      if (Array.isArray(salvo.favoritos)) estado.favoritos = salvo.favoritos.filter(id => produto(id));
      if (salvo.sessao && typeof salvo.sessao.nome==='string' && typeof salvo.sessao.email==='string') estado.sessao = {nome:texto(salvo.sessao.nome,80), email:texto(salvo.sessao.email,120),endereco:texto(salvo.sessao.endereco)};
      if (Array.isArray(salvo.pedidos) && salvo.pedidos.length && salvo.pedidos.length<1000 && salvo.pedidos.every(p => p && inteiro(p.id,1) && inteiro(p.status,0,4) && itensValidos(p.itens) && inteiro(p.frete) && inteiro(p.desconto) && ['retirada','entrega'].includes(p.recebimento) && DADOS.pagamentos[p.pagamento] && typeof p.data==='string' && typeof p.criado==='string' && typeof p.cliente==='string')) estado.pedidos = salvo.pedidos;
      if (salvo.checkout && typeof salvo.checkout==='object') {
        const c = salvo.checkout;
        estado.checkout = {recebimento:c.recebimento==='entrega'?'entrega':'retirada',pagamento:DADOS.pagamentos[c.pagamento]?c.pagamento:'',data:/^\d{4}-\d{2}-\d{2}$/.test(c.data)?c.data:'',horario:DADOS.horario.includes(c.horario)?c.horario:'',endereco:texto(c.endereco),troco:texto(c.troco,10)};
      }
      if (salvo.config && typeof salvo.config.nome==='string') estado.config = {nome:texto(salvo.config.nome,60),horario:texto(salvo.config.horario,100)};
    }
  } catch (_) { persistente=false; }
  function salvar() { try { localStorage.setItem(chave,JSON.stringify(estado)); } catch (_) { persistente=false; } }
  function subtotal(itens=estado.carrinho) { return itens.reduce((s,i) => s+produto(i.produto).preco*i.quantidade,0); }
  function total(pedido) { return subtotal(pedido.itens)+pedido.frete-pedido.desconto; }
  function adicionar(id,quantidade=1,nomeBolo='') {
    if (!produto(id)) return;
    quantidade = Math.max(1, Math.min(99, Math.floor(Number(quantidade)||1)));
    nomeBolo = texto(nomeBolo,50).trim();
    const existente = estado.carrinho.find(i=>i.produto===id && i.nomeBolo===nomeBolo);
    if(existente) existente.quantidade=Math.min(99,existente.quantidade+quantidade);
    else estado.carrinho.push({produto:id,quantidade,nomeBolo});
    salvar();
  }
  function favorito(id) { if(!produto(id))return; const n=estado.favoritos.indexOf(id); if(n<0)estado.favoritos.push(id); else estado.favoritos.splice(n,1); salvar(); }
  function etapas(p) { return p.recebimento==='retirada' ? ['Recebido','Em produção','Pronto','Disponível para retirada','Retirado'] : ['Recebido','Em produção','Pronto','Saiu para entrega','Entregue']; }
  const amanha = () => { const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()+1); };
  function dataDisponivel(s) { const d=new Date(s+'T12:00:00');return /^\d{4}-\d{2}-\d{2}$/.test(s) && DADOS.localDate(d)===s && s>=DADOS.localDate(amanha()) && d.getDay()!==0; }
  function horarioDisponivel(data,horario) { return DADOS.horario.includes(horario) && !(horario===DADOS.horario[3] && Number(data.slice(-2))%2===0); }
  function resumo() { const sub=subtotal(); const frete=estado.checkout.recebimento==='entrega'?1500:0; return {subtotal:sub,frete,desconto:0,total:sub+frete}; }
  return {estado,produto,salvar,subtotal,total,adicionar,favorito,etapas,amanha,dataDisponivel,horarioDisponivel,resumo,get persistente(){return persistente;}};
})();
