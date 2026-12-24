/* Yüklenecek dosyalar, sırayla. Olmayan dosya oyunu durdurmaz. Sahibi: motor. */
(function () {
  var L = ['src/goruntu.js', 'src/hiz.js', 'src/kamera.js', 'src/kati.js', 'src/fizik.js', 'src/blok.js', 'src/duzenek.js', 'src/kar_feza.js', 'src/kar_piril.js', 'src/kar_bilbo.js', 'src/kar_kuzu.js', 'src/kar_kaplumbaga.js', 'src/kar_penguen.js', 'src/kar_ayicik.js', 'src/kar_baykus.js', 'src/kar_tavsan.js',
    'src/yer_cayir.js', 'src/yer_kumsal.js', 'src/yer_kar.js', 'src/yer_seker.js', 'src/yer_orman.js', 'src/yer_gok.js', 'src/efekt.js', 'src/ses.js', 'src/sapan.js', 'src/bolumler.js', 'src/bolum1.js', 'src/bolum2.js', 'src/bolum3.js', 'src/bolum4.js', 'src/bolum5.js', 'src/bolum6.js', 'src/oyun.js', 'src/arayuz.js'], n = 0;
  function bitti() { n++; MV.yuk(.05 + .3 * n / L.length); if (n === L.length) MV.kurulumBitir().then(MV.baslat); }
  L.forEach(function (u) { var s = document.createElement('script'); s.async = false; s.src = u; s.onload = bitti; s.onerror = function () { MV.eksik.push(u.split('/').pop()); bitti(); }; document.body.appendChild(s); });
})();
