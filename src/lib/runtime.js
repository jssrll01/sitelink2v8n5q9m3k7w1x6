export const runtimeJs = `
(function () {
  document.querySelectorAll('img[data-opt]').forEach(function (img) {
    function ok() { img.classList.add('ok'); }
    function bad() { img.remove(); }
    if (img.complete) { if (img.naturalWidth) ok(); else bad(); }
    else { img.addEventListener('load', ok); img.addEventListener('error', bad); }
  });
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var type = document.querySelector('.t-typewriter h1 .name');
  if (type && !reduce) {
    var chars = Array.from(type.textContent), i = 0;
    var speed = Number(document.body.dataset.speed) || 1;
    type.textContent = '';
    var timer = setInterval(function () {
      if (i >= chars.length) return clearInterval(timer);
      type.textContent += chars[i++];
    }, 90 / speed);
  }
  document.addEventListener('pointerdown', function (e) {
    var btn = e.target.closest('.btn');
    if (!btn || reduce) return;
    var box = btn.getBoundingClientRect(), dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.left = (e.clientX - box.left) + 'px';
    dot.style.top = (e.clientY - box.top) + 'px';
    btn.appendChild(dot);
    setTimeout(function () { dot.remove(); }, 650);
  });
  if (document.body.classList.contains('b-magnetic') && !reduce) {
    document.querySelectorAll('.btn').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var b = btn.getBoundingClientRect();
        btn.style.translate = ((e.clientX - b.left - b.width / 2) * 0.08) + 'px ' + ((e.clientY - b.top - b.height / 2) * 0.2) + 'px';
      });
      btn.addEventListener('pointerleave', function () { btn.style.translate = ''; });
    });
  }
  document.querySelectorAll('[data-embed]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.className = 'embed';
      frame.title = 'Embedded media';
      frame.allow = 'autoplay; encrypted-media; fullscreen';
      frame.src = btn.dataset.embed;
      btn.replaceWith(frame);
    });
  });
})();
`
