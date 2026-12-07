/* rekening.js - khusus index-rekening.html */
(function () {
  'use strict';

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  /* ---------- Salin nomor ---------- */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-copy]');
    if (!btn) return;
    var value = btn.getAttribute('data-copy');
    var label = btn.getAttribute('data-label') || 'Nomor';
    copyText(value).then(function (ok) {
      if (!ok) { showToast('Gagal menyalin, salin manual ya'); return; }
      var lbl = btn.querySelector('.lbl');
      btn.classList.add('done');
      if (lbl) lbl.textContent = 'Tersalin';
      showToast('Nomor ' + label + ' berhasil disalin');
      clearTimeout(btn._t);
      btn._t = setTimeout(function () {
        btn.classList.remove('done');
        if (lbl) lbl.textContent = 'Salin';
      }, 1800);
    });
  });

  /* ---------- Hitung jumlah kartu ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-count]'), function (el) {
    var grid = document.getElementById(el.getAttribute('data-count'));
    if (grid) el.textContent = grid.children.length + ' ' + (el.getAttribute('data-suffix') || '');
  });

  /* ---------- Menu mobile ---------- */
  var menuBtn = document.getElementById('menu-btn');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setMenu(false); });
  }

  /* ---------- Perbesar QRIS ---------- */
  var dlg = document.getElementById('qr-dialog');
  var dlgImg = document.getElementById('dlg-img');
  var dlgCap = document.getElementById('dlg-cap');
  var dlgClose = document.getElementById('dlg-close');
  if (dlg && typeof dlg.showModal === 'function') {
    document.addEventListener('click', function (e) {
      var z = e.target.closest('[data-zoom]');
      if (!z) return;
      var img = z.querySelector('img');
      dlgImg.src = img.currentSrc || img.src;
      dlgImg.alt = img.alt;
      dlgCap.textContent = img.alt;
      dlg.showModal();
    });
    dlgClose.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  } else if (dlgClose) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-zoom]'), function (b) { b.style.cursor = 'default'; });
  }
})();
