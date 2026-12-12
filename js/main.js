// JS opcional: só habilita o botão "Copiar link".
document.querySelectorAll('button[data-copy]').forEach(function (b) {
  b.hidden = false;
  b.addEventListener('click', function () {
    var url = b.getAttribute('data-copy');
    var ok = function () { var t = b.textContent; b.textContent = 'Link copiado!'; setTimeout(function () { b.textContent = t; }, 2000); };
    if (navigator.clipboard) { navigator.clipboard.writeText(url).then(ok); }
    else { window.prompt('Copie o link:', url); }
  });
});
