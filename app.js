(function(){
  var WPP = '5513981633329';
  var P = window.PRODUTOS || [];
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
})();
