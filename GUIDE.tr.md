# Opus 5.6 ana ajan, Sonnet 5.6 alt ajan: rehber

Her olgu üç etiketten birini taşır. **Resmî**: Anthropic belgesi, bağlantısıyla. **Topluluk**: herkese açık bir depodan alınan fikir. **Bizim önerimiz**: kendi yargımız; Anthropic bunu hazır reçete olarak yayımlamıyor.

## 1. Bir dakikada

**Bizim önerimiz:** kararlar ana ajanda kalır, alt ajan sınırı belli işleri alır.

| İş | Kim | Efor |
| :- | :- | :- |
| Planlama, tasarım, zor hata, son kabul | Opus 5.6 (ana oturum) | `medium`, gerekince `high` |
| Geniş kod araması | Sonnet 5.6 alt ajan | `low` |
| Sınırı belli uygulama | Sonnet 5.6 alt ajan veya ana oturum | `medium` |
| Biten değişikliğe taze inceleme | Sonnet 5.6 alt ajan | `high` |
| Küçük düzeltme, soru, tek dosya | Yalnız ana oturum | `medium` |

- **Resmî:** iki modelde de varsayılan `medium`; seviyeler `low`, `medium`, `high`, `xhigh`, `max`. Kendi işlerinde deneyerek seç. [effort]
- **Resmî:** ikisinde de bağlam penceresi 1M token, en çok çıktı 128K token. [Opus][models], [Sonnet][sonnet]
- **Resmî, 2026-12-26 tarihinde bakıldı:** milyon girdi ve çıktı tokenı fiyatı Opus 5.6 için 4 $ / 20 $, Sonnet 5.6 için 2 $ / 10 $. Cache okuma 0,20 $ ve 0,10 $. Fiyatlar değişir; model sayfalarından bak. [Opus][models], [Sonnet][sonnet]

## 2. Alt ajan ne zaman açılmaz

**Bizim önerimiz:** varsayılan tek ajandır. Alt ajanı yalnız adını koyabildiğin bir nedenle aç.

- **Resmî:** alt ajan kendi isteklerini gönderir, aynı kullanım kotasından düşer ve bağlamı yeniden topladığı için daha yavaş olabilir. [best]
- **Resmî:** aynı işi alt ajana vermek cevabı iyileştirmez. [best]

Şu durumlarda açma:

- iş birkaç araç çağrısıysa veya dosyayı zaten biliyorsan;
- adımlar birbirine bağlıysa veya seninle gidip gelmek gerekiyorsa;
- net bir görev tanımı yazamıyorsan.

Şu durumlarda aç (**Resmî** gerekçeler, [best], [subagents]):

- bağımsız parçalar aynı anda yürüyebiliyorsa;
- çıktı uzun ve gürültülüyse (test koşusu, geniş arama);
- kodun yazılışını görmemiş bir inceleyici istiyorsan;
- işin ana oturumdan daha az araca sahip olması gerekiyorsa.

## 3. Kurulum

### Sürüm

- **Resmî:** Opus 5.6 ve Sonnet 5.6 için Claude Code v2.1.354 veya üstü gerekir. `claude --version` ile bak, gerekiyorsa `claude update` çalıştır. [model-config]
- **Resmî:** kurulum adımları [setup] sayfasında; `claude doctor` kurulumu denetler.

### Dosyalar nereye konur

| Başlangıç dosyası | Projendeki yeri |
| :- | :- |
| `starter/CLAUDE.tr.md` veya `starter/CLAUDE.md` | `CLAUDE.md` |
| `starter/settings.json` | `.claude/settings.json` |
| `starter/agents/*.md` | `.claude/agents/` |
| `starter/hooks/guard.mjs` | `.claude/hooks/guard.mjs` (`PATH` içinde `node` gerekir) |
| `starter/check-subagent-model.mjs` | `.claude/check-subagent-model.mjs` |
| `starter/SPEC.tr.md` veya `starter/SPEC.md` | `SPEC.md`, her büyük iş için bir tane |

### Mevcut ayarı ezmeden birleştirme

1. Değiştireceğin her dosyayı önce yedekle veya commit et.
2. Hedef dosya yoksa bizimkini kopyala.
3. `settings.json` varsa yalnız eksik anahtarları ekle. Kendi değerlerini koru. `ask`, `deny` ve hook listelerinin sonuna ekle.
4. `CLAUDE.md` varsa yerine koyma. Yalnız eksik satırlarını ekle.
5. Denetle: `node .claude/hooks/guard.mjs --self-test`, ardından oturumda `/permissions`, `/hooks` ve `/context`.

Geri almak için yedekleri geri yükle ve eklediğin dosyaları sil.

### Ayarlar ne yapar

- **Resmî:** kısa adlar zamanla değişir ve bazı hesap veya ayarlarda daha eski sürümü açar; örneğin Amazon Bedrock'ta Mantle kullanımı veya bazı bölgeler, kurum kısıtı ve fast mode. Sürümü sabitlemek için tam model adı kullanılır. [model-config]
- **Bizim gözlemimiz:** 2.1.358 ile Opus ve Sonnet kısa adlarını kullandığımız ilk canlı çalıştırmada ana ajan `claude-opus-5-5`, üç alt ajanın üçü de `claude-sonnet-5-5` olarak açıldı. Aynı ayarla sonraki koşularda 5.6 açıldı. Nedenini **bulamadık**.
- **Bizim önerimiz:** başlangıç dosyalarındaki gibi tam adları, `claude-opus-5-6` ve `claude-sonnet-5-6`, yaz ve 6. bölümle denetle. Bedeli: yeni sürüm çıkınca bunları elle güncellersin.
- **Resmî:** proje `env` değeri kabukta dışa aktarılan aynı değişkenin yerine geçer; proje ayarı da kullanıcı ayarından üstündür. [settings-ref], [settings]
- **Resmî:** sonucu yine de şunlar değiştirebilir: `/model`, `/effort`, `--model`, `--effort`, `ANTHROPIC_MODEL`, `CLAUDE_CODE_EFFORT_LEVEL`, `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`, `.claude/settings.local.json` ve yönetilen ayarlar. Kabuk kuralının istisnası masaüstü uygulamasıdır: onun kurduğu ortam `env` değerinden üstündür. [model-config], [subagents], [settings-ref], [settings]
- **Resmî:** kullanıcı ayar dosyasında üst düzey `effortLevel` bu modeller için yok sayılır. Yerine model adıyla anahtarlanan `modelSettings` kullanılır. [settings-ref]
- **Resmî:** kurallar deny, ask, allow sırasıyla denetlenir. [permissions]
- **Resmî:** `Read` deny kuralı yerleşik dosya araçlarını ve tanınan bazı shell komutlarını kapsar. Her programın dosyayı okumasını engellemez. [permissions]
- **Bizim önerimiz:** başlangıç ayarı izin modu belirlemez. **Resmî:** uygun etkileşimli terminal ve VS Code oturumları auto modunda başlayabilir. CLI seçenekleri, ayarlar ve kullanılabilirlik başlangıç modunu etkiler. `claude --permission-mode manual` default/manual modunu seçer. İzin kuralları geçerli kalır ve çalışma alanını okuma gibi bazı işlemler soru sormadan çalışabilir. Oturumda `/permissions` ile denetle. [modes]
- **Bizim önerimiz:** atılabilir bir konteyner dışında `bypassPermissions` kullanma.
- **Resmî:** sandbox macOS, Linux ve WSL2'de çalışır, yerel Windows'ta çalışmaz. [sandbox]
- **Bizim önerimiz:** hook zorla push'u engeller. `git reset --hard`, `git clean -f`, özyinelemeli zorla silme ve uzak dal silmede sorar; çalıştırılabilecek bir heredoc gövdesi veya here-string bunlardan birini içeriyorsa da sorar. Başka bir metnin veya programın içindeki komutu (`bash -c`, betikler, git takma adları), değişkende tutulan komutu veya bayrağı, `sudo`, `env`, `time` ya da `xargs` seçeneklerinden sonrasını ve cmd.exe sözdizimini görmez. Alışılmadık tırnaklama kaçırmaya veya yanlış alarma yol açabilir. Güvenlik sınırı değildir; asıl koruma uzak depodaki dal korumasıdır.

### Alt ajan hangi modeli alır

- **Bizim önerimiz:** başlangıç ayarı `CLAUDE_CODE_SUBAGENT_MODEL` değerini `claude-sonnet-5-6` yapar; böylece `model` alanı olmayan ajanlar, örneğin `general-purpose`, da Sonnet ile çalışır. Ana modeli izlemelerini istiyorsan kaldır.
- **Resmî:** sıra şöyle: başlatırken verilen model, ajan dosyası, `CLAUDE_CODE_SUBAGENT_MODEL`, ana model. [subagents]
- **Resmî:** yerleşik `Explore` ve `Plan` ana modeli izler. `Explore` adlı bir proje ajanı yerleşik olanın yerine geçer; `starter/agents/explorer.md` bunu yapar. `Plan` ana modeli izlemeyi sürdürür. [subagents]
- **Resmî:** `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` bütün alt ajanları tek modele alır, ajan dosyalarındaki `model` alanını yok sayar ve Claude'un başlatırken model seçmesini engeller. Bazı alt ajanlar yine ana modelde kalır. [subagents]
- **Bizim önerimiz:** `FORCE` kapalı kalsın. Maliyet denetimi, riskli işte Opus alt ajan kullanabilmekten önemliyse aç.

## 4. Yaşam döngüsü

Her aşamada ne zaman uygulandığı, iki rol, efor, prompt, bitti ölçütü ve sık hata yazar. Ana ajan ile alt ajan arasındaki dağılımın tamamı **Bizim önerimiz**dir.

### 4.1 Kurulum

- **Ne zaman:** Yeni makine veya depo
- **Ana ajan:** Sürümü ve yapılandırmayı denetler
- **Alt ajan:** Yok
- **Efor:** `medium`
- **Prompt:**

```text
Bu depoyu oku. Koddan anlayamayacağın şeyleri içeren, 40 satırdan kısa bir CLAUDE.md öner. Ben onaylamadan yazma.
```

- **Bitti sayılır:** CLAUDE.md içindeki komutlar yazıldığı gibi çalışıyor
- **Sık hata:** Claude'un kendisinin okuyabileceği klasör düzenini anlatmak
- **Kaynak:** **Resmî:** `/init` başlangıç CLAUDE.md dosyası üretir; dosya 200 satırın altında tutulmalı. [memory]

### 4.2 Keşif

- **Ne zaman:** Bir şeyin nerede olduğunu bilmiyorsan
- **Ana ajan:** Soruyu sorar, yalnız kilit dosyaları okur
- **Alt ajan:** `Explore` arar, konumları döndürür
- **Efor:** alt ajan `low`
- **Prompt:**

```text
[davranış] nerede yazılmış, Explore ile bul. Dosya yolu, satır numarası ve bulamadıklarını istiyorum.
```

- **Bitti sayılır:** Değişecek dosyaları adıyla söyleyebiliyorsun
- **Sık hata:** Dosyayı zaten bilirken aramayı devretmek
- **Kaynak:** **Resmî:** alt ajan gürültülü çıktıyı ana bağlamdan uzak tutar. [subagents]

### 4.3 Gereksinim ve plan

- **Ne zaman:** Değişiklik birkaç dosyaya dokunuyorsa veya amaç belirsizse
- **Ana ajan:** Plan modunda çalışır, sorular sorar, SPEC.md yazar
- **Alt ajan:** Yok
- **Efor:** `medium`, tasarımda `high`
- **Prompt:**

```text
[özellik] için bana tek tek soru sor. Sonra şablona göre SPEC.md yaz. Kod değiştirme.
```

- **Bitti sayılır:** Her gereksinim denetlenebiliyor
- **Sık hata:** Tek satırlık istekten kod yazmaya başlamak
- **Kaynak:** **Resmî:** `--permission-mode plan` veya `/plan`; plan sırasında çalışan bir shell komutu yine de dosya değiştirebilir. [modes]

### 4.4 Uygulama

- **Ne zaman:** Spec üzerinde anlaşıldıysa
- **Ana ajan:** İşi böler, bağımlı kısımları yapar, birleştirir
- **Alt ajan:** `implementer` bağımsız bir parçayı alır
- **Efor:** `medium`
- **Prompt:**

```text
SPEC.md içindeki 2. gereksinimi implementer ile uygula. Kapsamdaki dosyalar: [liste]. Bitti denetimi: [komut].
```

- **Bitti sayılır:** Bitti denetimi geçti ve çıktısını gördün
- **Sık hata:** Aynı dosyaları düzenleyen paralel alt ajanlar
- **Kaynak:** **Resmî:** Claude'a çalıştırabileceği bir denetim ver. [best]

### 4.5 Hata ayıklama

- **Ne zaman:** Bir şey bozuk ve nedeni bilinmiyorsa
- **Ana ajan:** Hatayı yeniden üretir, nedeni bulur, sonra düzeltir
- **Alt ajan:** İstersen salt okunur çağıran araması
- **Efor:** `high`, inatçı durumda `xhigh`
- **Prompt:**

```text
Önce [hata] durumunu yeniden üret. Başarısız çıktıyı göster. Kodu değiştirmeden önce kök nedeni kanıtıyla yaz.
```

- **Bitti sayılır:** Yeniden üretme adımı artık geçiyor
- **Sık hata:** Belirtiyi tek bir çağıranda yamalamak
- **Kaynak:** **Resmî:** başkasının kodundaki hata ve kararsız testlerde eforu yükselt. [best]

### 4.6 Test ve doğrulama

- **Ne zaman:** Değişiklik çalışıyor demeden önce
- **Ana ajan:** Denetimleri koşar ve çıktıyı okur
- **Alt ajan:** Uzun test takımını koşup hataları özetleyebilir
- **Efor:** `medium`
- **Prompt:**

```text
[test komutu] ve bu değişikliğin uygulama yolunu çalıştır. Sonuç satırlarını yapıştır. Doğrulamadıklarını söyle.
```

- **Bitti sayılır:** Komut çıktısı konuşmada duruyor
- **Sık hata:** Çıktı görmeden "testler geçti" sözünü kabul etmek
- **Kaynak:** **Resmî:** kanıt iste; Stop hook bir denetimi zorunlu kılabilir. [best]

### 4.7 İnceleme

- **Ne zaman:** Değişiklik tamam ve denetimler geçtiyse
- **Ana ajan:** Spec'i ve değişen dosyaları verir, her bulguyu doğrular
- **Alt ajan:** `reviewer` veya `/code-review`
- **Efor:** alt ajan `high`
- **Prompt:**

```text
reviewer ile şu dosyaları SPEC.md'ye göre incele: [liste]. Yalnız doğruluğu veya gereksinimi etkileyen eksikleri bildir.
```

- **Bitti sayılır:** Her bulgu düzeltildi veya gerekçeyle reddedildi
- **Sık hata:** Her üslup yorumunu düzeltmek
- **Kaynak:** **Resmî:** taze inceleyici senin akıl yürütmeni görmemiştir. `/code-review` en son yazdığın seviyeyi yeniden kullanır. [best], [review]

### 4.8 Commit, PR ve CI

- **Ne zaman:** İnceleme bittiyse
- **Ana ajan:** Commit ve PR metnini gerçek diff'ten yazar
- **Alt ajan:** Yok
- **Efor:** `medium`
- **Prompt:**

```text
Diff'i özetle, sonra commit at. Ben söylemeden push etme.
```

- **Bitti sayılır:** Diff'te yalnız istenen dosyalar var
- **Sık hata:** İlgisiz değişiklik veya sır commit etmek
- **Kaynak:** **Resmî:** CI'da `claude -p` komutunu dar araç listesi ve `--max-turns` ile kullan; GitHub kurulumu `/install-github-app`. [headless], [gha]

### 4.9 Yayın

- **Ne zaman:** Bir şey makinenden dışarı çıkıyorsa
- **Ana ajan:** Hazırlar, geri alınamaz adımları listeler, bekler
- **Alt ajan:** Yok
- **Efor:** `medium`
- **Prompt:**

```text
Yayını hazırla. Geri alınamayan her adımı listele ve her birinden önce onayımı bekle.
```

- **Bitti sayılır:** Yayınlanan çıktının kendisi denetlendi, yalnız betik değil
- **Sık hata:** Gözetimsiz çalışmanın yayın yapmasına izin vermek
- **Kaynak:** **Resmî:** geri alınamayanı bir insan onaylasın. [best]

### 4.10 Bakım

- **Ne zaman:** Bağımlılıklar, tekrarlayan işler, geniş mekanik değişiklikler
- **Ana ajan:** Değişikliği planlar, örnek denetler
- **Alt ajan:** `/batch` birimleri veya `implementer`
- **Efor:** `medium`
- **Prompt:**

```text
[bağımlılık] güncelle. Değişiklik günlüğünü oku, gereken değişikliği yap, tüm denetimleri koş, kırıcı değişiklikleri bildir.
```

- **Bitti sayılır:** Tüm denetimler geçiyor
- **Sık hata:** Üç dosyada denemeden onlarca dosyayı değiştirmek
- **Kaynak:** **Resmî:** `/loop` açık oturum ister; `/schedule` bulutta çalışır; `/batch` büyük değişikliği böler. [loop], [commands]

### 4.11 Uzun iş ve bağlam yenileme

- **Ne zaman:** Oturum uzadıysa veya konu değiştiyse
- **Ana ajan:** İlerlemeyi dosyaya yazar, sıkıştırır veya temizler
- **Alt ajan:** Yok
- **Efor:** `medium`
- **Prompt:**

```text
PROGRESS.md dosyasını güncelle: biten, süren, sıradaki, açık sorular. Sonra /clear yazacağım.
```

- **Bitti sayılır:** Yeni oturum dosyadan devam edebiliyor
- **Sık hata:** İki başarısız düzeltmenin üstüne üçüncüsünü yazmak
- **Kaynak:** **Resmî:** `/compact <odak>`, `/clear`, `/rewind`. Topluluk: obra/superpowers'taki gibi ilerleme defteri dosyası. [context], [rewind], [best]

### 4.12 Güvenlik

- **Ne zaman:** Sırlar, kimlik doğrulama, girdi işleme, gözetimsiz çalışma
- **Ana ajan:** Sınırları koyar, bulgulara karar verir
- **Alt ajan:** `reviewer` veya `/security-review`
- **Efor:** `high`, zor açık avında `max`
- **Prompt:**

```text
Bu dalın değişikliklerini güvenlik açısından incele. Her sorun için onu sömüren girdiyi ver.
```

- **Bitti sayılır:** Bulgular düzeltildi ve test edildi
- **Sık hata:** Prompt kuralını veya hook'u güvenlik sınırı saymak
- **Kaynak:** **Resmî:** `/security-review` için `origin` uzak deposu gerekir; sırları CI secret deposunda tut. [commands], [gha]

## 5. Görev sözleşmesi ve kanıtla kabul

Alt ajan senin konuşmanı bilmeden başlar. **Resmî:** yeni bir alt ajan bağlamı baştan toplamak zorundadır. [best] Ona şunu ver:

```text
Amaç: [sonuç ve nedeni]
Önce oku: [dosyalar]
Değiştirebilirsin: [dosyalar]
Dokunma: [dosyalar, API'ler, davranış]
Zaten elenenler: [bildiklerin]
Bitti denetimi: [komut ve beklenen sonuç]
Rapor: değişen dosyalar, komut, çıktısı, atlanan veya daraltılan her şey.
Başka ajan başlatma. Commit veya yayın yapma.
```

**Topluluk** (0xdierich/opus-sonnet-playbook): istek ile engeli ayır. Prompt'taki satır rica eder; izin kuralı, hook veya CI denetimi zorlar.

Kabul, **Bizim önerimiz**:

1. Devretmeden önce istenen maddeleri yaz.
2. Diff'i kendin oku (`git status`, `git diff`).
3. Bitti denetimini kendin çalıştır veya çıktısının tamamını oku.
4. İstenen her maddeyi işaretle. Eksik madde varsa, rapor eksiksiz görünse de teslim başarısızdır.
5. İleri sürülen kural veya olguyu kalıcı yapmadan önce kaynağından denetle.

## 6. Hangi model ve efor gerçekten çalıştı

Aşağıdaki betik alt ajanları kapsar. Ana ajan için:

- etkileşimli oturumda `/status` veya `/model` yaz. **Resmî:** [model-config], [commands]
- betikte `claude -p "..." --output-format json` çıktısı model bazındaki dökümü `modelUsage` alanında verir. **Resmî:** [headless], [cost-tracking]

Alt ajanlar:

```bash
node .claude/check-subagent-model.mjs --here
```

`node .claude/check-subagent-model.mjs --here` komutunu proje kökünden çalıştır; bu deponun kopyasında yol `starter/check-subagent-model.mjs` olur.

**Bizim önerimiz**, kendi gözlemimize dayanır. Betik, alt ajan kullanılan en yeni oturumu okur (`--here` ile geçerli projenin en yeni oturumunu; bulamazsa en yenisine düştüğünü söyler), oturum kimliğinin ilk 8 hanesini ve yazılma zamanını gösterir, `<synthetic>` kayıtlarını atlar; ajan türünü, modeli, eforu ve yanıt sayısını basar. Mesaj içeriği basmaz.

- `~/.claude/projects/<proje>/<oturum-id>/subagents/agent-<id>.jsonl` dosyasını (veya `CLAUDE_CONFIG_DIR` altındakini) okur; yalnız `type` değeri `assistant` olan satırların `message.model` ve `effort` alanlarına bakar.
- Düz metin araması yanıltır: aynı dosyadaki başka satır türleri ana modelin adını da içerir.
- Bu belgelenmemiş bir iç biçimdir. Tek bir Windows makinesinde gözlemledik. Her sürümde değişebilir. Çıktı boş veya tuhafsa önce betikten şüphelen.
- Başka bir oturuma bakmak için o oturumun `subagents` klasörünü argüman olarak ver.

## 7. Sorun giderme

- **Kullanım kotası bitti.** **Resmî:** `/usage` nereye gittiğini gösterir. [costs] **Bizim önerimiz:** ilerlemeyi dosyaya yaz, bekle veya bilerek model değiştir, sonra dosyadan devam et. Biten işi baştan yapma.
- **Alt ajan takıldı.** Durdur, yarım düzenleme için `git status` bak, sonra daha küçük bir görev ver.
- **Yanlış model.** 6. bölümdeki denetimi yap. Kısa ad kullanıyorsan tam ada geç; kısa adlarla bir kez 5.5 açıldı ve nedenini bulamadık (3. bölüm). 3. bölümde sayılan ezicilere bak. **Resmî:** [subagents], [model-config]
- **Görev sessizce daraltıldı.** Madde listenle karşılaştır. Yalnız eksik maddeleri geri gönder.
- **Denetlemeden "bitti" dedi.** Komutu ve çıktısını iste. Hiç atlanmaması gereken denetim için Stop hook ekle. **Resmî:** [best], [hooks]
- **Kural uydurdu.** Dosya ve satır iste. Yoksa kuralı sil. CLAUDE.md'ye girmesine izin verme.
- **İki başarısız düzeltme.** **Resmî:** `/clear` yaz ve öğrendiklerini içeren daha iyi bir prompt hazırla. [best]
- **Kötü düzenleme.** **Resmî:** `/rewind` yalnız Bash'in değiştirdiği dosyaları ve alt ajan düzenlemelerinin çoğunu geri getirmez. Git kullan. [rewind]
- **Worktree.** **Resmî:** `worktree.baseRef` değeri `head` değilse yeni worktree uzak varsayılan daldan başlar; push edilmemiş işin eksik olabilir. [worktrees] Bu yüzden başlangıç ajanları worktree yalıtımı kullanmaz.

## 8. Bırakılacak eski alışkanlıklar ve CLAUDE.md sadeleştirme

**Resmî** ([best], [p-sonnet], [p-opus]):

- Büyük harf ve "IMPORTANT". Esnemeyecek kural için hook veya deny kuralı kullan.
- "Daha iyi düşün". Bunu efor yönetir; `ultrathink` tek bir tur için hâlâ çalışır.
- "Bitene kadar durma". Geçilecek bir denetim ver; gözetimsiz işte `/goal` kullan. [goal]
- Claude'un depodan okuyabileceği mimariyi anlatmak.
- Modelden akıl yürütmesini cevaba yazmasını istemek. Redde yol açabilir. [p-sonnet]
- Eski modeller için yazılmış üslup kuralları. Sonnet 5.6 biçim talimatlarını sıkı izler; gözden geçir.

**Resmî:** API kullananların denetlemesi gereken kırıcı değişiklikler var; örneğin thinking kapatılamıyor. [mig]

Güvenle sadeleştir (**Bizim önerimiz**):

1. CLAUDE.md'yi yedekle veya commit et.
2. Şunu sor: "CLAUDE.md'deki her talimat için, o satır olmasa bu depoda hangi komutun, düzenlemenin veya hatanın yanlış gideceğini somut olarak yaz ve bunu gösteren dosyayı belirt. Örnek gösteremediğin satırları numaralarıyla silme adayı olarak ayrı topla. Dosyayı olduğu gibi bırak."
3. Küçük adımlarla sil. Yordamları skill'lere, yola özel kuralları `.claude/rules/` altına taşı. **Resmî:** [memory], [best]
4. Davranış kötüleşirse satırı geri koy.

**Topluluk** (kiteretsu903/codex-please-stop-overdefending): kuralı mutlak değil koşuluyla yaz ("X olunca Y yap"). **Topluluk** (51bodila/CLAUDE.md-for-Opus-Sonnet-5.6): her kuralın yanında kaynağını tut ki yeniden denetleyebilesin.

## 9. Kendi işinde ölç

Tek ajan ile ana ve alt ajan düzenini karşılaştırmadık. Bu rehber dağılımın hız, kalite veya maliyet kazancı sağladığını ileri sürmüyor.

1. Çalıştırılabilir bitti denetimi olan birkaç gerçek iş seç.
2. Her birini aynı commit'ten, tek ajanla ve ana artı alt ajanla, birkaç kez çalıştır.
3. Şunları kaydet: geçti mi, atlanan maddeler, senin düzeltmelerin, geçen süre, `/usage` içindeki token ve maliyet, 6. bölümdeki model ve efor.
4. Dağılımı yalnız kendi sayılarının desteklediği yerde tut.

**Resmî:** OpenTelemetry dışa aktarımı uzun ölçüm için `claude_code.cost.usage` ve `claude_code.token.usage` verir. https://code.claude.com/docs/en/monitoring-usage

## 10. Kaynaklar

**Resmî:** aşağıdaki bağlantılar. Hepsine 2026-12-26 tarihinde bakıldı.

**Topluluk**, yalnız fikir; metin kopyalanmadı:

- https://github.com/avenoxai/opus-sonnet-5-6-rehber (modele verilebilen rehber fikri için teşekkürler)
- https://github.com/0xdierich/opus-sonnet-playbook (istek ile engel ayrımı)
- https://github.com/51bodila/CLAUDE.md-for-Opus-Sonnet-5.6 (kaynak izi)
- https://github.com/obra/superpowers (ilerleme defteri)
- https://github.com/kiteretsu903/codex-please-stop-overdefending (koşullu kurallar)

[models]: https://platform.claude.com/docs/en/models/opus-5-6/overview
[sonnet]: https://platform.claude.com/docs/en/models/sonnet-5-6/overview
[effort]: https://platform.claude.com/docs/en/build-with-claude/effort
[p-opus]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6
[p-sonnet]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6
[mig]: https://platform.claude.com/docs/en/models/sonnet-5-6/migration-guide
[model-config]: https://code.claude.com/docs/en/model-config
[subagents]: https://code.claude.com/docs/en/sub-agents
[memory]: https://code.claude.com/docs/en/memory
[settings]: https://code.claude.com/docs/en/settings
[settings-ref]: https://code.claude.com/docs/en/settings-reference
[permissions]: https://code.claude.com/docs/en/permissions
[modes]: https://code.claude.com/docs/en/permission-modes
[sandbox]: https://code.claude.com/docs/en/sandboxing
[hooks]: https://code.claude.com/docs/en/hooks
[best]: https://code.claude.com/docs/en/best-practices
[context]: https://code.claude.com/docs/en/context-window
[rewind]: https://code.claude.com/docs/en/checkpointing
[worktrees]: https://code.claude.com/docs/en/worktrees
[commands]: https://code.claude.com/docs/en/commands
[review]: https://code.claude.com/docs/en/code-review-local
[goal]: https://code.claude.com/docs/en/goal
[loop]: https://code.claude.com/docs/en/scheduled-tasks
[headless]: https://code.claude.com/docs/en/headless
[gha]: https://code.claude.com/docs/en/github-actions
[costs]: https://code.claude.com/docs/en/costs
[setup]: https://code.claude.com/docs/en/setup
[cost-tracking]: https://code.claude.com/docs/en/agent-sdk/cost-tracking
