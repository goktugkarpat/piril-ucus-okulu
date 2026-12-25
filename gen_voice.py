#!/usr/bin/env python3
"""Feza-Pırıl Uçuş Okulu: Kurtarma Ekibi – anlatıcı sözlerini kaydeder → sesler/anlatici.js (mp3, base64; file:// altında da çalışır).

YÖNTEM: bilgisayarda çalışan açık model; hiçbir metin internete gitmez. Ses, Dinozor Vadisi ve Meyve Şöleni'ndeki anlatıcının AYNISIDIR.
  Model : openbmb/VoxCPM2 (Apache-2.0)
  Ses   : sesler/.anlatici_ornek.flac — gerçek kimseye ait değil; modele yazılı tarifle ("sıcak, doğal, genç kadın sesi") ürettirildi.
  Seçim : her söz en çok DENEME kez üretilir; Whisper geri yazar, harfi harfine tutmayan elenir; kalanlardan doğallık puanı (DistillMOS),
          hızı ve perdesi en iyi olan alınır. Hiçbiri tutmazsa söz KAYDEDİLMEZ, uyarı çıkar.
  Son   : baş/son sessizliği kırpılır, -17 LUFS, tepe en çok -1,5 dB, 24 kHz mono 48k mp3.

Çalıştır:  python gen_voice.py                    yalnız yeni/değişen sözler
           python gen_voice.py --liste            listele (YENİ = henüz kaydedilmemiş)
           python gen_voice.py --yalniz=pop1,cek1 bunları yeniden kaydet
           python gen_voice.py --denetle          paketteki SON kayıtları ölç ve Whisper ile yeniden yazdır
Modeller ve Python ortamı (yalnız okunur): DINO_SES ortam değişkeni, yoksa <kullanıcı>/dino-atolye/ses_tts (kurulumu Dinozor Vadisi/gen_voice.py başında).
Denemelerin yazıldığı yer: PIRIL_SES, yoksa <kullanıcı>/oyun-atolye/piril/uretim/ses/ham
Kural: "Aa", "Oo" gibi kısaltmaya benzeyen sözcük, İngilizce sözcük, üzen ya da azarlayan söz yok. Yalnız Pırıl uçar. Bölümün 'soz' anahtarı da buradan seçilir."""
import base64, json, os, re, subprocess, sys
sys.dont_write_bytecode = True
try: sys.stdout.reconfigure(encoding="utf-8")
except Exception: pass

SOZ = {
    # --- karşılama ve hikâye
    "menu1": "Hoş geldin Feza! Pırıl seni bekliyordu.",
    "menu2": "Yine geldin, ne güzel! Pırıl uçmak istiyor.",
    "hikaye1": "Bugün Pırıl uçmayı öğreniyor. Ona sen yardım edeceksin!",
    "hikaye2": "Arkadaşlarımız baloncukların içinde kalmış. Hadi, onları kurtaralım!",
    "tan_feza": "Bak, bu sensin Feza! Sapanın başında sen varsın.",
    "tan_piril": "Bu da Pırıl! Minik kanatlarıyla uçmayı öğreniyor.",
    "tan_bilbo": "Bilbo piknik örtüsünde hepimizi bekliyor.",
    "harita1": "Bugün nereye gidelim? Sen seç!",
    # --- ilk bölüm: nasıl oynanır
    "cek1": "Parmağını ekrana koy, sonra geriye doğru çek!",
    "cek2": "Şimdi parmağını bırak, Pırıl uçsun!",
    "cek3": "Daha çok çekersen daha uzağa uçar.",
    "cek4": "Parmağını aşağı indirirsen Pırıl yukarı uçar.",
    "bekle1": "Pırıl hazır! Hadi, sapanı çekelim.",
    "bekle2": "Pırıl sabırsızlanıyor, uçmak istiyor!",
    # --- dünyalar: varış
    "dunya_cayir": "Çiçekli çayıra geldik! Buradaki kuleler tahtadan.",
    "dunya_kumsal": "Kumsala geldik! Dinle, dalgalar ne güzel.",
    "dunya_kar": "Karlı dağlara geldik! Dikkat et, buzlar çok kaygan.",
    "dunya_seker": "Şekerler ülkesine geldik! Burada her şey zıplıyor.",
    "dunya_orman": "Gece ormanına geldik! Bak, mantarlar ışıl ışıl.",
    "dunya_gok": "Bulutların üstüne çıktık! Bak, kocaman bir şato.",
    "dunya_oyuncak": "Oyuncak odasına geldik! Burada her şey oyuncak.",
    "dunya_deniz": "Denizin altına indik! Bak, balıklar yüzüyor.",
    "dunya_dino": "Dinozorlar vadisine geldik! Hepsi çok sevimli.",
    "dunya_uzay": "Uzaya çıktık! Bak, yıldızlar ne kadar yakın.",
    "dunya_lunapark": "Lunaparka geldik! Işıklar rengarenk yanıyor.",
    "dunya_masal": "Masal ülkesine geldik! Burada sihirli şeyler var.",
    # --- dünyalar: bitiş
    "bitti_cayir": "Çayırdaki bütün arkadaşlar kurtuldu! Pırıl uçmaya alışıyor.",
    "bitti_kumsal": "Kumsalda herkes kurtuldu! Pırıl artık daha düzgün uçuyor.",
    "bitti_kar": "Karlı dağlarda herkes kurtuldu! Şimdi hep birlikte ısınalım.",
    "bitti_seker": "Şekerler ülkesinde herkes kurtuldu! Pırıl çok güzel uçuyor.",
    "bitti_orman": "Ormanda herkes kurtuldu! Pırıl gece bile uçabiliyor.",
    "bitti_gok": "Şatoda herkes kurtuldu! Şimdi yepyeni diyarlara uçalım mı?",
    "bitti_oyuncak": "Oyuncak odasında herkes kurtuldu! Şimdi oyun zamanı.",
    "bitti_deniz": "Denizin altında herkes kurtuldu! Balıklar dans ediyor.",
    "bitti_dino": "Dinozorlar vadisinde herkes kurtuldu! Minik dinozorlar çok sevindi.",
    "bitti_uzay": "Uzayda herkes kurtuldu! Yıldızlar bize göz kırpıyor.",
    "bitti_lunapark": "Lunaparkta herkes kurtuldu! Hadi, dönme dolaba binelim.",
    "bitti_masal": "Masal ülkesinde herkes kurtuldu! Şimdi büyük şenlik başlıyor.",
    # --- kim mahsur kaldı
    "ark_kuzu": "Bak, minik kuzu baloncuğun içinde kalmış.",
    "ark_kaplumbaga": "Bak, kaplumbağa baloncuğun içinde el sallıyor.",
    "ark_penguen": "Bak, yavru penguen bizi bekliyor.",
    "ark_ayicik": "Bak, tatlı ayıcık baloncuğun içinde.",
    "ark_baykus": "Bak, küçük baykuş bize göz kırpıyor.",
    "ark_tavsan": "Bak, beyaz tavşan bulutların arasında kalmış.",
    "ark_robot": "Bak, küçük robot baloncuğun içinde bekliyor.",
    "ark_ahtapot": "Bak, minik ahtapot bütün kollarını sallıyor.",
    "ark_dino": "Bak, yavru dinozor bize gülümsüyor.",
    "ark_uzayli": "Bak, sevimli uzaylı bize el sallıyor.",
    "ark_fil": "Bak, yavru fil hortumunu sallıyor.",
    "ark_tekboynuz": "Bak, tek boynuzlu at baloncuğun içinde parlıyor.",
    # --- kurtuldu
    "kur_kuzu": "Kuzu kurtuldu! Zıp zıp zıplıyor.",
    "kur_kaplumbaga": "Kaplumbağa kurtuldu! Yavaş yavaş geliyor.",
    "kur_penguen": "Penguen kurtuldu! Paytak paytak koşuyor.",
    "kur_ayicik": "Ayıcık kurtuldu! Çok mutlu oldu.",
    "kur_baykus": "Baykuş kurtuldu! Bize teşekkür ediyor.",
    "kur_tavsan": "Tavşan kurtuldu! Hop hop geliyor.",
    "kur_robot": "Robot kurtuldu! Çok sevindi, dans ediyor.",
    "kur_ahtapot": "Ahtapot kurtuldu! Hepimize sarılmak istiyor.",
    "kur_dino": "Dinozor kurtuldu! Kuyruğunu sallıyor.",
    "kur_uzayli": "Uzaylı kurtuldu! Yeni arkadaşlarını çok sevdi.",
    "kur_fil": "Fil kurtuldu! Hortumuyla bizi selamlıyor.",
    "kur_tekboynuz": "Tek boynuzlu at kurtuldu! Yelesi ışıl ışıl.",
    "pop1": "Baloncuk patladı, arkadaşımız kurtuldu!",
    "pop2": "Bak, yumuşacık yere indi!",
    "kalan1": "Bak, bir arkadaşımız daha var.",
    "kalan2": "Çok az kaldı! Diğer arkadaşımız nerede?",
    # --- bölüm bitti
    "bitti1": "Herkes kurtuldu! Bilbo çok sevindi.",
    "bitti2": "Bütün arkadaşlar bir araya geldi!",
    "bitti3": "Kurtarma ekibi yine başardı!",
    "ilk1": "Tek uçuşta hepsini kurtardın!",
    "ucyildiz": "Üç yıldızın üçünü de topladın!",
    "ovgu1": "Aferin Feza!",
    "ovgu2": "Ne güzel düşündün!",
    "ovgu3": "Bravo Feza, tam yerini buldun!",
    "ovgu4": "Harika bir atıştı!",
    "ovgu5": "Pırıl seninle uçmayı çok seviyor!",
    # --- uçuş ve çöküş
    "ucus1": "Uç bakalım Pırıl!",
    "ucus2": "Bak, ne kadar yükseğe çıktı!",
    "cokus1": "Vay canına, bütün kule yıkıldı!",
    "cokus2": "Bak, bloklar nasıl devrildi!",
    "yildiz1": "Bir yıldız yakaladın!",
    # --- olmadı: üzmeden baştan
    "tekrar1": "Kule yeniden kuruluyor. Hadi, baştan deneyelim!",
    "tekrar2": "Olsun! Bu sefer başka bir yere vuralım mı?",
    "tekrar3": "Pırıl bir daha uçmak istiyor!",
    "tekrar4": "Çok yaklaştık! Bir daha deneyelim.",
    "tekrar5": "Sence bu sefer nereye vurmalıyız?",
    "iska1": "Pırıl biraz uzağa uçtu, daha az çekelim.",
    "iska2": "Pırıl kuleye yetişemedi, daha çok çekelim.",
    "iska3": "Pırıl çok eğlendi! Sıradaki uçuşa hazır.",
    "son1": "Bu son uçuşumuz. Önce güzelce bakalım.",
    # --- düşündüren ipuçları
    "dus1": "Sence kulenin en zayıf yeri neresi?",
    "dus2": "En alttaki blok gidince ne olur acaba?",
    "dus3": "Sence önce kimi kurtaralım?",
    "dus4": "Belki yukarıdan inmek, daha kolay olur.",
    "dus5": "Belki de önce, yolu açmalıyız.",
    "dus6": "Bir uçuş yetmeyebilir. Önce nereden başlasak?",
    "dus7": "Uzun kalas devrilirse nereye düşer?",
    "ip_tas": "Taşlar çok ağır. Yanından vursak nasıl olur?",
    "ip_buz": "Buzlar kayıyor! İtince ne olur acaba?",
    "ip_jole": "Jöleye çarpınca Pırıl zıplıyor!",
    "ip_bulut": "Bulut bloklar tüy gibi hafif.",
    "ip_balon": "Balonlar yukarı çekiyor. Patlarsa ne olur?",
    "ip_mantar": "Mantarın üstüne düşersek zıplarız!",
    "ip_ruzgar": "Rüzgar Pırıl'ı itiyor. Rüzgarı kullanalım mı?",
    "ip_salincak": "Salıncağı itersek nereye çarpar?",
    "ip_tahterevalli": "Tahterevallinin bir ucuna basınca öbür ucu kalkar.",
    "ip_ip": "Bak, ipte ağır bir taş sallanıyor.",
    "ip_kapi": "Kapı kapalı! Onu açan düğme nerede?",
    "ip_portal": "Bu gökkuşağı halkası Pırıl'ı nereye götürür?",
    "ip_buzpist": "Buz pisti çok kaygan! Pırıl kayar mı acaba?",
    "ip_tekerlek": "Bu tekerlek yuvarlanırsa nereye gider?",
    "ip_araba": "Bu araba kurmalı! Pırıl dokununca nereye gider?",
    "ip_yayli": "Bu kutunun içinde yay var! Bizi nereye fırlatır?",
    "ip_kabarcik": "Kocaman bir kabarcık! İçine girersek ne olur?",
    "ip_balina": "Balina ağzını açmış, gülümsüyor. İçine girsek mi?",
    "ip_gayzer": "Yerden su fışkırıyor! Üstündekiler nereye gider?",
    "ip_kaydirak": "Dinozorun boynu kaydırak gibi! Nereye kayarız?",
    "ip_gezegen": "Bu minik gezegen Pırıl'ı kendine çekiyor.",
    "ip_cekim": "Uzayda her şey yavaşça düşüyor. Pırıl da öyle!",
    "ip_dolap": "Dönme dolap dönüyor! Arkadaşımız şimdi nerede?",
    "ip_cekic": "Yastığa hızlı vurursak çan çalar mı?",
    "ip_buyut": "Bu ışıklı halkadan geçersek ne olur acaba?",
    "ip_degnek": "Sihirli değneğe dokunursak ne değişir acaba?",
    "dugme1": "Düğmeye bastın, kapı açıldı!",
    # --- 31–60: her bölümün kendi sorusu
    "b31": "Ev köprünün altında kalmış. Onu kim itebilir?",
    "b32": "Raf çok yüksekte! Oraya nasıl çıkarız?",
    "b33": "Tren yokuşun tepesinde bekliyor. Onu kim yürütecek?",
    "b34": "Küçük ayı sallanıyor! Ona nasıl gideriz?",
    "b35": "Kocaman bir oyuncak kalesi! Hangi uçuş nereye?",
    "b36": "Geminin direği çok yüksek! Oraya nasıl çıkarız?",
    "b37": "Bu kaya çok yüksek! Arkasında kim var?",
    "b38": "Karşıya geçmek için bize ne lazım?",
    "b39": "İki kabarcık var. Sence hangisine girelim?",
    "b40": "Deniz kalesine geldik! Yolculuk nereden başlıyor?",
    "b41": "Yuva çok ağır! Onu kim kaldırabilir?",
    "b42": "Bak, orada bir mağara var! İçine nasıl gireriz?",
    "b43": "Kocaman bir yumurta! Yuvarlanırsa nereye gider?",
    "b44": "Yumurta sarmaşıkların üstünde. Onu ne tutuyor?",
    "b45": "Kapı kapalı kalmış. Düğmesi nerede saklanıyor?",
    "b46": "Ay evi gezegenin arkasında. Oraya nasıl varırız?",
    "b47": "Yuvanın kapısı öbür tarafta. Nereden dolaşalım?",
    "b48": "Uydu yere bağlı kalmış. Onu ne tutuyor?",
    "b49": "İki gezegen var! Pırıl hangi yoldan uçar?",
    "b50": "Kocaman bir roket! Önce hangi katı ayıralım?",
    "b51": "Dönme dolap dönüyor. Fil birazdan nerede olur?",
    "b52": "Bu sakız makinesinin kapağı nasıl açılır?",
    "b53": "Dolap dönünce kabinler nereye yaklaşıyor? İyi bak!",
    "b54": "Gökkuşağı halkasından girersek nereden çıkarız?",
    "b55": "Şato çok yüksekte! Aşağıya nasıl iner?",
    "b56": "Bu taşlar çok ağır! Pırıl nasıl güçlenir?",
    "b57": "Taş kule çok ağır. Nasıl hafifler acaba?",
    "b58": "Anahtar deliği daracık! Pırıl oradan sığar mı?",
    "b59": "Değnek mi, ışıklı halka mı? Hangisi önce?",
    "b60": "Büyük şenlik şatosuna geldik! Sence nereden başlayalım?",
    # --- büyük kule, yardım
    "buyuk1": "Bu kule kocaman! Haydi, hepsini devirelim!",
    "buyuk2": "En büyük kuleye geldik! Hazır mısın?",
    "yardim1": "Bak, parlayan yere vurmayı deneyelim.",
    "yardim2": "Işıklı yolu izle. Pırıl oradan uçsun!",
    # --- final
    "final1": "Bütün arkadaşlar kurtuldu! Pırıl artık gerçek bir uçucu!",
    "final2": "Hepsini sen kurtardın Feza! Uçuş okulu bitti, şimdi şenlik var!",
    "final3": "İstediğin yere dönüp, yeniden oynayabilirsin.",
}
OKUNUS = [(r"\bFeza\b", "Fezâ")]   # uzatma işareti olmazsa model "Feyza" okuyor
ROOT = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ROOT, "sesler"); PAKET = os.path.join(OUT, "anlatici.js")
EV = os.path.expanduser("~"); ATOLYE = os.environ.get("DINO_SES") or os.path.join(EV, "dino-atolye", "ses_tts")
HAM = os.environ.get("PIRIL_SES") or os.path.join(EV, "oyun-atolye", "piril", "uretim", "ses", "ham")
ORNEK = os.path.join(OUT, ".anlatici_ornek.flac")
ORNEK_METIN = "Merhaba! Bugün seninle birlikte kocaman bir ormana gidiyoruz. Bak bakalım, orada kimler varmış? Hadi, elimi tut, hiç korkma!"
DENEME, YETER, ESIK, COKIYI, LUFS = 14, 2, 3.5, 4.0, -17.0   # ESIK üstü YETER kayıt ya da COKIYI üstü tek kayıt çıkınca durur; puan hızlı okumayı ağır cezalandırır: 5 yaş için hece/sn 5,5 civarı


def okunus(t):
    for a, b in OKUNUS: t = re.sub(a, b, t)
    return t
def harfler(s):
    s = re.sub(r"\b[1-3]\b", lambda m: ("bir", "iki", "üç")[int(m[0]) - 1], s)   # Whisper sayıyı rakamla yazabilir
    s = s.replace("I", "ı").replace("İ", "i").lower().replace("â", "a").replace("î", "i").replace("haydi", "hadi")
    return re.sub(r"[^a-zçğıöşü]", "", s)
def tutar(t, k): return harfler(t) == harfler(SOZ[k])
def oku():
    try: s = open(PAKET, encoding="utf-8").read(); return json.loads(s[s.index("{"):s.rindex("}") + 1])
    except Exception: return {}
def yaz(P):
    with open(PAKET + ".yeni", "w", encoding="utf-8", newline="\n") as f:
        f.write("/* gen_voice.py yazar; elle değiştirme. Anlatıcı cümleleri: b mp3 (base64), s süre (sn), m metin. */\nwindow.SES_ANLATICI = {\n")
        f.write(",\n".join(f'"{k}": ' + json.dumps(P[k], ensure_ascii=False) for k in SOZ if k in P)); f.write("\n};\n")
    os.replace(PAKET + ".yeni", PAKET)
def ff():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()
def kes(x, sr, esik=-42, bas=0.04, son=0.12):
    import numpy as np
    n = int(sr * 0.01); e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2) + 1e-12) for i in range(0, len(x) - n, n)])
    s = np.where(20 * np.log10(e / (e.max() + 1e-9) + 1e-9) > esik)[0]
    return x[max(0, int((s[0] * 0.01 - bas) * sr)):min(len(x), int(((s[-1] + 1) * 0.01 + son) * sr))].copy()
def olc_lufs(x, sr):
    import numpy as np, pyloudnorm as pyln
    return float(pyln.Meter(sr, block_size=0.4).integrated_loudness(np.pad(x, int(sr * 0.25))))
def duzey(x, sr):
    import numpy as np
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    x = x - x.mean(); lim, n = 10 ** (-1.5 / 20), int(sr * 0.005) | 1
    for _ in range(4):
        x = x * 10 ** ((LUFS - olc_lufs(x, sr)) / 20); x = x * uniform_filter1d(minimum_filter1d(np.minimum(1, lim / np.maximum(np.abs(x), 1e-9)), 2 * n + 1), n)
    a, b = int(sr * 0.008), int(sr * 0.05); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); return x
def mp3(wav, k):
    import librosa, soundfile as sf
    x, sr = librosa.load(wav, sr=48000, mono=True); x = duzey(kes(x, sr), sr); ara, h = os.path.join(HAM, k + ".ara.wav"), os.path.join(HAM, k + ".mp3")
    sf.write(ara, x, sr); subprocess.run([ff(), "-y", "-loglevel", "error", "-i", ara, "-ar", "24000", "-ac", "1", "-b:a", "48k", h], check=True)
    return {"b": base64.b64encode(open(h, "rb").read()).decode(), "s": round(len(x) / sr, 2), "m": SOZ[k]}


class Kulak:
    """geri yazma + doğallık + perde"""
    def __init__(s):
        os.environ["TORCH_FORCE_WEIGHTS_ONLY_LOAD"] = "1"
        import torch, distillmos
        from transformers import WhisperForConditionalGeneration, WhisperProcessor
        y = os.path.join(ATOLYE, "m", "whisper")
        if not any(f.endswith(".safetensors") for f in os.listdir(y)): y += "_turbo"   # büyük modelin ağırlığı yoksa large-v3-turbo
        s.pr = WhisperProcessor.from_pretrained(y)
        s.wh = WhisperForConditionalGeneration.from_pretrained(y, dtype=torch.float16, use_safetensors=True).to("cuda").eval(); s.mos = distillmos.ConvTransformerSQAModel().eval().cuda(); s.torch = torch
    def dinle(s, x, metin):
        """x: 16 kHz; döner: (yazılan, mos, hız, perde, puan)"""
        import librosa, numpy as np
        T = s.torch
        with T.no_grad():
            f = s.pr(x, sampling_rate=16000, return_tensors="pt").input_features.to("cuda", T.float16)
            t = s.pr.batch_decode(s.wh.generate(f, language="tr", task="transcribe", max_new_tokens=100), skip_special_tokens=True)[0].strip(); d = float(s.mos(T.tensor(x, dtype=T.float32)[None].cuda())[0])
        hiz = len(re.findall("[aeıioöuü]", harfler(metin))) / max(0.2, len(x) / 16000 - 0.16)
        f0 = librosa.pyin(x.astype(np.float64), fmin=110, fmax=550, sr=16000)[0]; f0 = float(np.nanmedian(f0)) if np.isfinite(f0).any() else 110.0
        return t, d, hiz, f0, d - 0.9 * max(0, hiz - 5.4) - 0.15 * max(0, abs(12 * np.log2(f0 / 240)) - 2)


def kaydet(L):
    import librosa, soundfile as sf, torch
    from voxcpm import VoxCPM
    os.makedirs(HAM, exist_ok=True); ornek = os.path.join(HAM, "ornek.wav"); x, sr = sf.read(ORNEK); sf.write(ornek, x, sr)
    o = Kulak(); m = VoxCPM.from_pretrained(os.path.join(ATOLYE, "m", "voxcpm2"), load_denoiser=False, optimize=False); kotu = []
    for k in L:
        R = []
        for i in range(DENEME):
            wav = os.path.join(HAM, f"{k}-{i:02d}.wav"); torch.manual_seed(2000 + 37 * i + len(k))
            w = m.generate(text=okunus(SOZ[k]), cfg_value=(2.0, 1.7, 2.3)[i % 3], inference_timesteps=(10, 14)[i % 2], reference_wav_path=ornek, prompt_wav_path=ornek, prompt_text=ORNEK_METIN)
            sf.write(wav, w, m.tts_model.sample_rate); x, sr = librosa.load(wav, sr=16000); t, d, hiz, f0, p = o.dinle(kes(x, sr), SOZ[k]); R.append((tutar(t, k), p, wav, t))
            print(f"   {k}-{i:02d} {'+' if R[-1][0] else '-'} puan {p:.2f} mos {d:.2f} hız {hiz:.1f} perde {f0:.0f}  {t}", flush=True)
            iyi = [r[1] for r in R if r[0]]
            if iyi and (max(iyi) > COKIYI or sum(p > ESIK for p in iyi) >= YETER or len(iyi) >= 5 and max(iyi) > 2.8): break
        R.sort(key=lambda r: (r[0], r[1]), reverse=True)
        if R[0][0]: P = oku(); P[k] = mp3(R[0][2], k); yaz(P); print("TAMAM", k, os.path.basename(R[0][2]), P[k]["s"], flush=True)
        else: kotu.append(k); print("TUTMADI", k, flush=True)
    return kotu
def denetle():
    import librosa, numpy as np
    P = oku(); o = Kulak(); tam = 0
    for k, q in P.items():
        h = os.path.join(HAM, "_d.mp3"); open(h, "wb").write(base64.b64decode(q["b"])); x, sr = librosa.load(h, sr=None); t, d, hiz, f0, p = o.dinle(librosa.resample(x, orig_sr=sr, target_sr=16000), SOZ[k]); ok = tutar(t, k); tam += ok
        a = np.abs(x); s = np.where(a > 0.01)[0]
        print(f"{'OK  ' if ok else 'FARK'} {k:14} {len(x) / sr:.2f} sn  {olc_lufs(x, sr):6.1f} LUFS  tepe {20 * np.log10(a.max()):5.1f} dB  baş {s[0] / sr * 1000:3.0f} ms son {(len(x) - s[-1]) / sr * 1000:3.0f} ms  mos {d:.2f} hız {hiz:.1f} perde {f0:.0f}  {t}", flush=True)
    print(f"{tam}/{len(P)} harfi harfine; eksik: {[k for k in SOZ if k not in P]}")


if __name__ == "__main__":
    A = sys.argv[1:]; P = oku(); L = [k for k in SOZ if P.get(k, {}).get("m") != SOZ[k]]
    if "--liste" in A:
        for k, v in SOZ.items(): print("YENİ" if k in L else "    ", f"{k:14} {v}")
        sys.exit()
    if not os.environ.get("PIRIL_ORTAM"):   # kendi ortamı varsa onu, yoksa hazır ComfyUI Python'u + ek/ klasörünü kullanır
        aday = [os.path.join(ATOLYE, "ortam", "Scripts", "python.exe"), os.path.join(ATOLYE, "ortam", "bin", "python"),
                os.path.join(os.path.dirname(ATOLYE), "araclar", "comfy", "ComfyUI_windows_portable", "python_embeded", "python.exe")]
        py = next((p for p in aday if os.path.exists(p)), sys.executable)
        sys.exit(subprocess.run([py, "-B", os.path.abspath(__file__), *A], env={**os.environ, "PIRIL_ORTAM": "1", "PYTHONUTF8": "1", "HF_HUB_OFFLINE": "1", "TRANSFORMERS_OFFLINE": "1",
                                "HF_HUB_DISABLE_TELEMETRY": "1", "NUMBA_CACHE_DIR": os.path.join(HAM, "nb")}).returncode)
    ek = os.path.join(ATOLYE, "ek")
    if "python_embeded" in sys.executable and os.path.isdir(ek): sys.path.insert(0, ek)
    if "--denetle" in A: denetle(); sys.exit()
    for a in A:
        if a.startswith("--yalniz="): L = [k for k in a[9:].split(",") if k in SOZ]
    if "--paketle" in A: L = []
    k = kaydet(L) if L else []; yaz(oku())
    print("DİKKAT, doğru okunmadı, kaydedilmedi:" if k else "tamam", *k)
