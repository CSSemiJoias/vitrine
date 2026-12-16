// Chamado pelo app.js quando a lista de peças (com estoque) chega.
window.aoCarregar = function(pecas){
  var $ = function(id){ return document.getElementById(id); };
  var el = function(tag, classe, txt){ var e = document.createElement(tag); if (classe) e.className = classe; if (txt) e.textContent = txt; return e; };
  var reais = function(v){ return v.toLocaleString('pt-BR', {style:'currency', currency:'BRL'}); };
  var dataBR = function(d){ return d.split('-').reverse().join('/'); };
  var mapa = {}; pecas.forEach(function(p){ mapa[p.id] = p; });
  var itens = function(p){ return (p.pecas || []).map(function(id){ return mapa[id]; }); };
  var posts = window.POSTS.filter(function(p){ return itens(p).every(Boolean); });
  var preco = function(x){ return x.variantes[0].preco; };
  var total = function(p){ return itens(p).reduce(function(s, x){ return s + preco(x); }, 0); };
  var foto = function(id, alt){ var i = el('img'); i.src = 'img/pecas/' + id + '.webp'; i.alt = alt || ''; i.loading = 'lazy'; return i; };
  function capa(p){
    var c = el('div', 'capa'), ids = p.pecas || [p.foto];
    c.style.gridTemplateColumns = 'repeat(' + ids.length + ',1fr)';
    ids.forEach(function(id){ c.appendChild(foto(id)); });
    return c;
  }

  var tema = 'Todos';
  function lista(){
    $('temas').innerHTML = ''; $('posts').innerHTML = '';
    ['Todos', 'Dicas', 'Kits'].forEach(function(t){
      var b = el('button', 'chip', t); b.type = 'button'; b.setAttribute('aria-pressed', t === tema);
      b.onclick = function(){ tema = t; lista(); }; $('temas').appendChild(b);
    });
    posts.filter(function(p){ return tema === 'Todos' || p.tema === tema; }).forEach(function(p){
      var a = el('a', 'card'); a.href = 'blog.html?post=' + p.slug;
      var i = el('div', 'info');
      i.append(el('span', 'cod', p.tema + ' · ' + dataBR(p.data)), el('h2', 'nome', p.titulo), el('span', '', p.resumo));
      if (p.pecas) i.append(el('span', 'preco', reais(total(p))));
      a.append(capa(p), i); $('posts').appendChild(a);
    });
  }

  function abrir(p){
    document.title = p.titulo + ' · CS Store Semi Joias';
    $('lista').hidden = true; $('faixa').hidden = true;
    var a = $('post'); a.hidden = false;
    var volta = el('a', 'volta', '← Voltar para o blog'); volta.href = 'blog.html';
    a.append(volta, el('p', 'sobretitulo', p.tema + ' · ' + dataBR(p.data)), el('h1', '', p.titulo), capa(p));
    var ul = null;
    p.texto.forEach(function(l){
      if (l.indexOf('- ') === 0){ if (!ul){ ul = el('ul'); a.append(ul); } ul.append(el('li', '', l.slice(2))); return; }
      ul = null;
      a.append(l.indexOf('## ') === 0 ? el('h2', '', l.slice(3)) : el('p', '', l));
    });
    var msg = 'Olá! Li "' + p.titulo + '" no blog da CS Store e gostaria de ajuda.';
    if (p.pecas){
      a.append(el('h2', '', 'Peças do kit'));
      var l = el('ul', 'itens');
      itens(p).forEach(function(x){ var li = el('li'); li.append(el('span', '', x.nome + ' (' + x.id + ')'), el('strong', '', reais(preco(x)))); l.append(li); });
      var t = el('li'); t.append(el('span', '', 'Total'), el('strong', '', reais(total(p)))); l.append(t);
      a.append(l, el('p', 'aviso', 'Pix ou cartão em até 10x sem juros. Você também pode comprar as peças separadas.'));
      msg = 'Olá! Quero o ' + p.titulo + ' do site da CS Store:\n' +
        itens(p).map(function(x){ return x.nome + ', código ' + x.variantes[0].cod + ', ' + reais(preco(x)); }).join('\n') + '\nTotal: ' + reais(total(p));
    }
    var b = el('a', 'btn-wpp', p.pecas ? 'Comprar o kit pelo WhatsApp' : 'Falar no WhatsApp');
    b.href = 'https://wa.me/5513981633329?text=' + encodeURIComponent(msg); b.target = '_blank'; b.rel = 'noopener';
    a.append(b);
  }

  var slug = new URLSearchParams(location.search).get('post');
  var achado = posts.filter(function(p){ return p.slug === slug; })[0];
  if (achado) abrir(achado); else lista();
};
