# Opus 5.6 ana ajan, Sonnet 5.6 alt ajan

[English](README.md)

Claude Code'da Opus 5.6'yı ana ajan, Sonnet 5.6'yı alt ajan olarak kullananlar için uygulamalı rehber ve hazır dosyalar. Ne zaman devredileceğini, kurulumu, keşiften yayına her aşamayı, kanıtla kabulü ve hangi modelin gerçekten çalıştığını denetlemeyi anlatır.

**Claude Code v2.1.354 veya üstü gerekir** ([model yapılandırması](https://code.claude.com/docs/en/model-config)). `claude --version` ile bak.
Son doğrulama: 2026-12-26, o günkü resmî belgelere göre. Yerel denetimlerde Claude Code 2.1.358 kullanıldı.

## Üç kullanım yolu

1. **Oku:** [GUIDE.tr.md](GUIDE.tr.md).
2. **Modeline ver:** aşağıdaki prompt'u yapıştır.
3. **Dosyaları kopyala:** [`starter/`](starter/) klasöründen gerekeni al; hedef yerler ve güvenli birleştirme [3. bölümde](GUIDE.tr.md#3-kurulum).

### Modeline verilecek prompt

```text
https://github.com/TosunDebug/opus-5-6-sonnet-5-6-guide deposundan bazı parçaları almak istiyorum.
Önce kurulumumu rehberin kendi denetimleriyle ölç: 3. bölümdeki sürüm şartı ve hook
kendi testi, geçmiş alt ajan çalışmam varsa 6. bölümdeki model denetimi.
Sonra starter/ klasörünü dosya dosya bendeki karşılığıyla karşılaştır. Fark olan yerde
uygulayacağın yamayı aynen yaz ve neyin farklı davranacağını söyle. Yamaları numarala,
seçimi bana bırak. Ben seçene kadar hiçbir şey yazma ve sırları ekrana getirme.
Seçtiklerimde önce aslını sakla, değerlerimin yerine koyma, üstüne ekle ve her dosyayı
geri getiren komutu en sonda ver.
Proje kurallarını rehberdeki örnek metinden değil, depomdan ve benden al.
```

## Neler denendi, neler denenmedi

Windows'ta canlı deneme: Claude Code 2.1.358, abonelik girişi, geçici depo, `--setting-sources project` ile `claude -p`:

- `Explore`, `implementer` ve `reviewer` sırayla çalıştı; kayıt betiği üçünde de `claude-sonnet-5-6` ve sırasıyla `low`, `medium`, `high` gösterdi; ana ajan `claude-opus-5-6` idi;
- implementer değişikliği yaptı, `npm test` 1/1 geçti;
- hook `git push --force` komutunu engelledi; yeniden yazıldıktan sonra canlıda `git push origin +main` komutunu da engelledi, içinde `push -f` geçen commit mesajını geçirdi;
- `.env` okuması reddedildi; PowerShell aracına izin verildiği hâlde PowerShell'den `git push` reddedildi.

Kısa model adlarıyla yapılan ilk çalıştırmada ise 5.5 modelleri açıldı ve nedenini bulamadık; başlangıç dosyaları bu yüzden tam ad kullanır ([3. bölüm](GUIDE.tr.md#3-kurulum)).

Model çalıştırmadan denetlenenler: `claude plugin validate .claude`, ayarlar üzerinde `claude doctor`, ayar şeması (şemada `modelSettings` yok; [ayar başvurusunda](https://code.claude.com/docs/en/settings-reference) belgelenmiş) ve hook'un kendi testi.

Denenmeyenler:

- etkileşimli terminal oturumu ve `ask` kararında çıkan istem;
- `CLAUDE_CODE_SUBAGENT_MODEL` değişkeninin `model` alanı olmayan ajandaki etkisi;
- macOS ve Linux;
- tek ajanla hız, kalite veya maliyet karşılaştırması.

`/model` veya `--model` seçimi, efor ezmeleri, yerel veya yönetilen ayarlar sonucu değiştirebilir ([3. bölüm](GUIDE.tr.md#3-kurulum)).

## İçindekiler

- [GUIDE.tr.md](GUIDE.tr.md) / [GUIDE.md](GUIDE.md): rehber, Türkçe ve İngilizce
- [starter/CLAUDE.tr.md](starter/CLAUDE.tr.md), [starter/CLAUDE.md](starter/CLAUDE.md): kısa proje hafızası şablonları
- [starter/settings.json](starter/settings.json): model, efor, izinler, hook
- [starter/agents/](starter/agents/): `Explore`, `implementer`, `reviewer`
- [starter/hooks/guard.mjs](starter/hooks/guard.mjs): birkaç yıkıcı komut için koruma; güvenlik sınırı değil
- [starter/check-subagent-model.mjs](starter/check-subagent-model.mjs): her alt ajanın hangi model ve eforla çalıştığı
- [starter/SPEC.tr.md](starter/SPEC.tr.md), [starter/SPEC.md](starter/SPEC.md): görev şablonları

## Kaynak ve teşekkür

Metin değil fikir alınanlar: [avenoxai/opus-sonnet-5-6-rehber](https://github.com/avenoxai/opus-sonnet-5-6-rehber), [0xdierich/opus-sonnet-playbook](https://github.com/0xdierich/opus-sonnet-playbook), [51bodila/CLAUDE.md-for-Opus-Sonnet-5.6](https://github.com/51bodila/CLAUDE.md-for-Opus-Sonnet-5.6), [obra/superpowers](https://github.com/obra/superpowers) ve [kiteretsu903/codex-please-stop-overdefending](https://github.com/kiteretsu903/codex-please-stop-overdefending). Olgular Anthropic belgelerinden gelir ve kullanıldığı yerde bağlantılıdır. Bu bir Anthropic projesi değildir.

Bu rehber yapay zekâ yardımıyla hazırlandı.

## Ücretli tamamlayıcı

[Claude Code Audit](https://tools.webboss.com.tr/tr/tools/claude-code-audit) bu projeden ayrı, ücretli bir üründür. CLAUDE.md, settings.json, alt ajan ve beceri dosyalarını yükle. Satış henüz açılmadı. Bu depo ücretsiz ve MIT lisanslı kalır.

## Lisans

[MIT](LICENSE)
