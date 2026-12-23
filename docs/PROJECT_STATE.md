# Elemental Sandbox RPG — Proje Durumu (`v4.6.1`)

- **Sürüm**: `4.6.1` (`GAME_VERSION = '4.6.1'`, `CURRENT_SCHEMA_VERSION = 1`, `WORLD_GEN_VERSION = 10`, `CURRENT_DUNGEON_VERSION = 5`)
- **Durum**: Tüm çekirdek fazlar (**Faz 1.1 → Faz 8.3**), **v4.0.0 FINAL**, **v4.0.1**, **v4.0.2**, **v4.1.0**, **v4.2.0**, **v4.2.1**, **v4.3.0**, **v4.4.0**, **v4.5.0**, **v4.6.0** ve **v4.6.1 (Ayarlar'dan Açılıp Kapatılabilen Modüler Playtest & Oto-Test Eklentisi: Aşama Kitleri + Serbest Uçuş/Işınlanma, Canlı Oto-Oyuncu AI Botu & Telemetri, ve 1 Saniyelik Otomatik Denge + Çoklu Seed Dünya/Zindan Tarayıcı)** tamamlandı:
  1. **Sıfır Etki Ayar Anahtarı (`src/core/EventBus.ts`, `src/core/SettingsManager.ts`, `src/ui/SettingsModal.tsx`, `src/ui/HUD.tsx`)**:
     - `enablePlaytestPlugin: boolean` varsayılan **`false`**; kapalıyken HUD'a hiçbir buton veya çekmece eklenmez ve `GameScene` içinde uçuş/bot/telemetri döngüleri çalışmaz.
     - Kapatıldığında Noclip, God Mode, zaman hızı (`1x`) ve Oto-Bot anında sıfırlanır.
  2. **Sekme 1 — 🧭 Gezi & Aşama (`src/systems/playtestPresetsLogic.ts`, `src/game/entities/PlayerController.ts`, `src/game/GameScene.ts`)**:
     - **4 Hazır Aşama Kiti**: `1. Erken Oyun (Sv.3 Demir)`, `2. Kalkan Öncesi (Sv.10 Element)`, `3. Dış Diyarlar (Sv.16 Astral)`, `4. Kara Uçurum Zirve (Sv.22)`.
     - **8 Yönlü Serbest Uçuş (Noclip)**, **Ölümsüzlük (God Mode)**, **Zaman Hızı (`1x / 1.5x / 2x`)**, tüm **7 Biyom Yüzeyi**, **6 Biyom Zindanı (Giriş / Mini-Boss Sunağı)**, **Sol & Sağ Sınır Kalkanı** ve **1./2. Kademe Kara Uçurum** tek tık ışınlanma.
  3. **Sekme 2 — 🤖 Oto-Bot & Canlı Telemetri (`src/systems/autoPlayBotLogic.ts`, `src/game/entities/PlayerCombat.ts`, `src/game/entities/EnemyPool.ts`, `src/game/entities/BossEntity.ts`, `src/game/entities/ProjectilePool.ts`)**:
     - Saf deterministik karar motoru (`computeAutoPlayDecision`): **Boss > Mini-Boss > Normal Düşman** hedef önceliği, gelen düşman mermisi ve aktif `sniper_telegraph` kilidinden Dash/Zıplama kaçışı, `front_shielded` kalkan arkasına atılma/sıçrama, yakın/menzilli mesafe koruma, engel zıplama, `< %45` Can / `< %25` Mana oto-iksir içme ve gerçek oyuncu tuş/dokunmatik girişinde anında öncelik devri.
     - 15 Boss ve 5 AI Arketipini tek tıkla çağırıp Oto-Bot ile çarpıştırma; throttled `~4 Hz` **FPS, Bot DPS, Verilen/Alınan Hasar, Savaş Süresi ve Ölüm Sayısı** telemetrisi.
  4. **Sekme 3 — 📊 Denge & Çoklu Seed Tarama (`src/systems/playtestAuditLogic.ts`, `src/ui/PlaytestPluginDrawer.tsx`)**:
     - **1 Saniyelik Otomatik Denge Karnesi**: Tüm **15 Boss** + **6 Zindan Mini-Bossu** için TTK / Dayanım simülasyonu, Dış/İç oran özeti ve **28 Nadir Ganimet + 5 Zindan Anahtarı** Normal vs Uzman tablosu.
     - **Adımlı Çoklu Seed Tarayıcı (`101, 202, 303`)**: Arayüzü dondurmadan gerçek `WorldGenerator v10 + DungeonGenerator v5` ile 6/6 Biyom Zindanı giriş→Mini-Boss sunağı/sandık BFS bağlantısı, Sol `void_rift`, Sağ `crimson_ruins` ve 2 Kademe Kara Uçurum (`shadow_ore` + `abyss_core_ore`) doğrulaması.
     - **Türkçe Rapor Dışa Aktarma**: Panoya Kopyala + mobil/tarayıcı yedek salt-okunur metin alanı (`textarea`).
- **Testler**: **608 / 608** birim testi başarılı (`node:test`, `23` paket), `npx tsc --noEmit`, `npm run lint` ve `vite build` **0 hata**.

---

## 1. Temel Mimari Değişmezler (Doğrulanmış)
- **Tek Oyun Döngüsü**: Yalnızca `Phaser.Scene.update()` çalışır; ikinci `requestAnimationFrame` yoktur.
- **Fizik & Çarpışma Koruması**: `14×40` oyuncu, `34×44` boss ve tüm düşman çarpışma kutuları değişmeden korunmuştur.
- **React Görev Ayrımı & StrictMode**: React yalnızca throttled `<= 4 Hz` `UISnapshot` ve `EventBus` üzerinden çalışır; `PhaserHost.tsx` temizlikte `game.destroy(true)` çağırır (`audio: { noAudio: true }`).
- **Sabit Bellek Havuzları**:
  - `ChunkPool`: `30` RT · `DroppedItemPool`: `128` · `ProjectilePool`: `64` · `MinionPool`: `4` (aktif `1–4`) · `EnemyPool`: `24` (yeni havuz yok) · `NPCPool`: `8` · `AnimalPool`: `12`
  - `ParticlePool`: `96` · `CombatVfxPool`: `32` · `FloatingTextPool`: `24` · `BossEntity`: `1`
- **Deterministik Dünya & Eski Kayıt Uyumluluğu**: `WorldGenerator` (`v2..v10`) ve `DungeonGenerator` (`v1..v5`) checksum'ları bit-birebir doğrulanmıştır (hiç dokunulmadı); `progressionIntegrityLogic` **0 soft-lock** kanıtlar; `16 × 3/3 = 48` zırh seti + `1` bağımsız `helmet_miner_lamp`, `15` boss, `65` düşman (`6` Zindan Mini-Bossu dâhil), `28` canavar nadir ganimeti, `12` üretilemeyen zindan kalıntısı, `7` biyom iksiri ve `32` başarım bütünlüğü korunur.
- **PWA & Sıfır Harici Varlık**: Tüm PWA manifestleri, PNG/SVG ikonları ve Service Worker (`elemental-rpg-v4.6.1`) tamamen yereldir; harici URL/CDN yoktur.
