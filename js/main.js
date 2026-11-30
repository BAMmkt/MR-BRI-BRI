/* Mr. Bribri — interações do site. Sem dependências. */
(function () {
  'use strict';

  var WHATSAPP = '5511918259956'; // número no formato internacional, só dígitos

  // Menu no celular
  var botao = document.querySelector('.menu-botao');
  var menu = document.getElementById('menu');
  if (botao && menu) {
    botao.addEventListener('click', function () {
      var aberto = menu.getAttribute('data-aberto') === 'true';
      menu.setAttribute('data-aberto', aberto ? 'false' : 'true');
      botao.setAttribute('aria-expanded', aberto ? 'false' : 'true');
      botao.setAttribute('aria-label', aberto ? 'Abrir menu' : 'Fechar menu');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu.setAttribute('data-aberto', 'false');
        botao.setAttribute('aria-expanded', 'false');
        botao.setAttribute('aria-label', 'Abrir menu');
      });
    });
  }

  // Seção atual no menu
  var links = Array.prototype.slice.call(document.querySelectorAll('.menu a[href^="#"]'));
  var secoes = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && secoes.length) {
    var atual = null;
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          atual = e.target.id;
          links.forEach(function (a) {
            var ativo = a.getAttribute('href') === '#' + atual;
            if (ativo) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    secoes.forEach(function (s) { obs.observe(s); });
  }

  // Formulário → mensagem pronta no WhatsApp (funciona em qualquer hospedagem estática)
  var form = document.getElementById('form-contato');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      if (!v('nome')) { document.getElementById('nome').focus(); return; }
      var linhas = [
        'Olá! Vim pelo site da Mr. Bribri.',
        'Nome: ' + v('nome'),
        v('empresa') ? 'Empresa/evento: ' + v('empresa') : '',
        v('telefone') ? 'Telefone: ' + v('telefone') : '',
        'Interesse: ' + v('interesse'),
        v('mensagem') ? 'Mensagem: ' + v('mensagem') : ''
      ].filter(Boolean);
      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(linhas.join('\n'));
      window.open(url, '_blank', 'noopener');
    });
  }

  // Números que sobem ao aparecer na tela
  var contadores = Array.prototype.slice.call(document.querySelectorAll('[data-contar]'));
  var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (contadores.length && 'IntersectionObserver' in window && !semMovimento) {
    var escrever = function (el, valor) { el.textContent = (el.getAttribute('data-prefixo') || '') + valor; };
    var contar = function (el) {
      var fim = Number(el.getAttribute('data-contar'));
      var inicio = Number(el.getAttribute('data-inicio')) || 0;
      var duracao = 1600;
      var comeco = null;
      var quadro = function (agora) {
        if (comeco === null) comeco = agora;
        var progresso = Math.min((agora - comeco) / duracao, 1);
        var suave = 1 - Math.pow(1 - progresso, 3);
        escrever(el, Math.round(inicio + (fim - inicio) * suave));
        if (progresso < 1) window.requestAnimationFrame(quadro);
      };
      window.requestAnimationFrame(quadro);
    };
    var obsContadores = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          obsContadores.unobserve(e.target);
          contar(e.target);
        }
      });
    }, { threshold: 0.6 });
    contadores.forEach(function (el) {
      escrever(el, Number(el.getAttribute('data-inicio')) || 0);
      obsContadores.observe(el);
    });
  }

  // Galeria de fotos (seção Sobre): troca suave, com pausa e pontos para escolher a foto
  var ICONE_PAUSA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  var ICONE_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>';
  Array.prototype.forEach.call(document.querySelectorAll('[data-galeria]'), function (galeria) {
    var fotos = Array.prototype.slice.call(galeria.querySelectorAll('img'));
    if (fotos.length < 2) return;
    var atual = 0;
    var relogio = null;
    var pausada = semMovimento;
    var visivel = !('IntersectionObserver' in window);
    var mouseEmCima = false;

    var controles = document.createElement('div');
    controles.className = 'galeria-controles';
    var pausa = document.createElement('button');
    pausa.type = 'button';
    pausa.className = 'galeria-pausa';
    var listaPontos = document.createElement('div');
    listaPontos.className = 'galeria-pontos';
    var pontos = fotos.map(function (foto, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Mostrar foto ' + (i + 1) + ' de ' + fotos.length);
      b.addEventListener('click', function () { mostrar(i); reiniciar(); });
      listaPontos.appendChild(b);
      return b;
    });
    controles.appendChild(pausa);
    controles.appendChild(listaPontos);
    galeria.appendChild(controles);

    function mostrar(i) {
      atual = (i + fotos.length) % fotos.length;
      fotos.forEach(function (f, j) { f.classList.toggle('ativa', j === atual); });
      pontos.forEach(function (b, j) {
        if (j === atual) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }
    function atualizarPausa() {
      pausa.innerHTML = pausada ? ICONE_PLAY : ICONE_PAUSA;
      pausa.setAttribute('aria-label', pausada ? 'Continuar a troca de fotos' : 'Pausar a troca de fotos');
    }
    function reiniciar() {
      window.clearInterval(relogio);
      relogio = null;
      if (!pausada && visivel && !mouseEmCima && !document.hidden) {
        relogio = window.setInterval(function () { mostrar(atual + 1); }, 5000);
      }
    }

    pausa.addEventListener('click', function () { pausada = !pausada; atualizarPausa(); reiniciar(); });
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      galeria.addEventListener('mouseenter', function () { mouseEmCima = true; reiniciar(); });
      galeria.addEventListener('mouseleave', function () { mouseEmCima = false; reiniciar(); });
    }
    document.addEventListener('visibilitychange', reiniciar);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        visivel = entradas[0].isIntersecting;
        reiniciar();
      }, { threshold: 0.3 }).observe(galeria);
    }

    mostrar(0);
    atualizarPausa();
    reiniciar();
  });

  // Ano do rodapé
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
