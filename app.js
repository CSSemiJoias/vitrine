// Link CSV da planilha do Google (Arquivo > Compartilhar > Publicar na Web > CSV).
// Vazio = usa o produtos.js. Peça com Estoque 0 some do site.
var PLANILHA_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSSYiWd9z4JrQnYheD44h5UOmlsIKkeTwANaPJ-9_cqA2q0Ok4Luv2XlHBzbrkNgS4gRUTE0jbMZDW2/pub?gid=0&single=true&output=csv';

(function(){
  function csv(t){
    var linhas = [], l = [], c = '', q = false;
    for (var i = 0; i < t.length; i++){
      var ch = t[i];
      if (q){ if (ch === '"'){ if (t[i+1] === '"'){ c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === ','){ l.push(c); c = ''; }
      else if (ch === '\n' || ch === '\r'){ if (ch === '\r' && t[i+1] === '\n') i++; l.push(c); linhas.push(l); l = []; c = ''; }
      else c += ch;
    }
    if (c || l.length){ l.push(c); linhas.push(l); }
    return linhas;
  }
  function num(x){
    x = String(x || '').replace(/R\$|\s/g, '');
    if (x.indexOf(',') >= 0) x = x.replace(/\./g, '').replace(',', '.');
    return parseFloat(x) || 0;
  }
  function daPlanilha(t){
    var L = csv(t), cab = L.shift().map(function(h){ return h.trim().toLowerCase(); });
    var ix = function(n){ return cab.indexOf(n); };
    var mapa = {}, lista = [];
    L.forEach(function(r){
      var cod = (r[ix('código')] || '').trim(), id = (r[ix('peça')] || '').trim();
      if (!cod || !id) return;
      if (!mapa[id]){
        mapa[id] = { id: id, nome: r[ix('nome')], cat: r[ix('categoria')], tipo: r[ix('tipo')],
          promo: /^s/i.test(r[ix('promoção')] || ''), variantes: [], foto: 'img/pecas/' + id + '.webp' };
        lista.push(mapa[id]);
      }
      mapa[id].variantes.push({ cod: cod, tam: (r[ix('tamanho')] || '').trim(), preco: num(r[ix('preço')]), estoque: num(r[ix('estoque')]) });
    });
    return lista;
  }
  function soComEstoque(lista){
    return lista.map(function(p){
      var v = p.variantes.filter(function(x){ return x.estoque > 0; });
      return v.length ? Object.assign({}, p, { variantes: v }) : null;
    }).filter(Boolean);
  }
  if (!PLANILHA_CSV) return (window.aoCarregar || iniciar)(soComEstoque(window.PRODUTOS || []));
  var ctl = new AbortController();
  setTimeout(function(){ ctl.abort(); }, 8000); // Google demorou: usa o produtos.js
  fetch(PLANILHA_CSV, { cache: 'no-store', signal: ctl.signal })
    .then(function(r){ if (!r.ok) throw r; return r.text(); })
    .then(function(t){ var l = daPlanilha(t); if (!l.length) throw 0; (window.aoCarregar || iniciar)(soComEstoque(l)); })
    .catch(function(){ (window.aoCarregar || iniciar)(soComEstoque(window.PRODUTOS || [])); });
})();

function iniciar(P){
  var WPP = '5513981633329';
  var estado = {cat:'Todas', tipo:'Todos', busca:'', ordem:'nome'};
  var $ = function(id){ return document.getElementById(id); };
  var reais = function(v){ return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}); };
  var link = function(txt){ return 'https://wa.me/' + WPP + '?text=' + encodeURIComponent(txt); };
  var menor = function(p){ return Math.min.apply(null, p.variantes.map(function(v){ return v.preco; })); };
  var tam = function(t){ return t ? t.replace('-', ' a ') : ''; };

  ['wpp-topo','wpp-hero','wpp-rodape','wpp-flutuante'].forEach(function(id){
    $(id).href = link('Olá! Vim pelo site da CS Store Semi Joias e gostaria de ajuda.');
  });

  function chips(el, lista, chave){
    el.innerHTML = '';
    lista.forEach(function(nome){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = nome;
      b.setAttribute('aria-pressed', estado[chave] === nome);
      b.onclick = function(){ estado[chave] = nome; chips(el, lista, chave); render(); };
      el.appendChild(b);
    });
  }
  var cats = ['Todas'].concat(Array.from(new Set(P.map(function(p){ return p.cat; }))).sort());
  chips($('filtro-cat'), cats, 'cat');
  chips($('filtro-tipo'), ['Todos','Ultra Ion','Banhada'], 'tipo');
  $('busca').oninput = function(e){ estado.busca = e.target.value.trim().toLowerCase(); render(); };
  $('ordem').onchange = function(e){ estado.ordem = e.target.value; render(); };

  function render(){
    var lista = P.filter(function(p){
      if (estado.cat !== 'Todas' && p.cat !== estado.cat) return false;
      if (estado.tipo !== 'Todos' && p.tipo !== estado.tipo) return false;
      if (estado.busca){
        var alvo = (p.nome + ' ' + p.id + ' ' + p.variantes.map(function(v){ return v.cod; }).join(' ')).toLowerCase();
        if (alvo.indexOf(estado.busca) < 0) return false;
      }
      return true;
    });
    if (estado.ordem === 'menor') lista.sort(function(a,b){ return menor(a) - menor(b); });
    if (estado.ordem === 'maior') lista.sort(function(a,b){ return menor(b) - menor(a); });
    $('contagem').textContent = lista.length + (lista.length === 1 ? ' peça' : ' peças');
    var g = $('grade'); g.innerHTML = '';
    lista.forEach(function(p){
      var v = menor(p), varios = p.variantes.length > 1 && p.variantes.some(function(x){ return x.preco !== v; });
      var c = document.createElement('button');
      c.type = 'button'; c.className = 'card';
      c.innerHTML =
        '<div class="foto"><img loading="lazy" alt="" src="' + p.foto + '">' +
        '<p class="etiqueta ' + (p.tipo === 'Banhada' ? 'banhada' : '') + '">' + p.tipo + '</p></div>' +
        '<div class="info"><span class="nome"></span><span class="cod">Cód. ' + p.id + '</span>' +
        '<span class="preco">' + (varios ? 'a partir de ' : '') + reais(v) + '</span>' +
        '<span class="parc">ou 10x de ' + reais(v/10) + ' sem juros</span></div>';
      c.querySelector('.nome').textContent = p.nome;
      c.querySelector('img').alt = p.nome;
      c.onclick = function(){ abrir(p); };
      g.appendChild(c);
    });
  }

  function abrir(p){
    var m = $('modal'), sel = p.variantes[0];
    $('m-foto').src = p.foto; $('m-foto').alt = p.nome;
    $('m-nome').textContent = p.nome;
    $('m-tipo').textContent = p.tipo;
    $('m-tipo').className = 'etiqueta ' + (p.tipo === 'Banhada' ? 'banhada' : '');
    var acessorio = p.tipo === 'Acessório'; // acessório não tem a garantia de 6 meses nem os cuidados de semijoia
    $('m-cuidados').parentNode.hidden = acessorio;
    $('m-garantia').hidden = acessorio;
    $('m-condicoes').textContent = acessorio ? 'Pagamento e entrega' : 'Garantia, pagamento e entrega';
    var boxT = $('m-tamanhos'); boxT.innerHTML = '';
    function atual(){
      $('m-cod').textContent = 'Código ' + sel.cod;
      $('m-preco').textContent = reais(sel.preco);
      $('m-parcela').textContent = 'ou 10x de ' + reais(sel.preco/10) + ' sem juros · Pix';
      var msg = 'Olá! Quero comprar pelo site da CS Store:\n' + p.nome + '\nCódigo: ' + sel.cod +
        (sel.tam ? '\nTamanho: ' + tam(sel.tam) : '') + '\nValor: ' + reais(sel.preco);
      $('m-comprar').href = link(msg);
    }
    if (p.variantes.some(function(v){ return v.tam; })){
      p.variantes.forEach(function(v){
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.textContent = tam(v.tam) || 'Único';
        b.setAttribute('aria-pressed', v === sel);
        b.onclick = function(){ sel = v; Array.prototype.forEach.call(boxT.children, function(x){ x.setAttribute('aria-pressed', x === b); }); atual(); };
        boxT.appendChild(b);
      });
    }
    atual();
    m.showModal();
  }
  $('m-fechar').onclick = function(){ $('modal').close(); };
  $('modal').addEventListener('click', function(e){ if (e.target === this) this.close(); });

  render();
}
