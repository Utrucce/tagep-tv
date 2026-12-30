/* ==========================================================================
   TAGEP TV • BLENDER ÜÇ BOYUTLU AFET EĞİTİM OYUNLARI MOTORU
   Düşük telefon donanımlarına özel tek-renderer, hafif poligonlu ve çevrimdışı uyumlu.
   ========================================================================== */

const TAGEP_GAMES = (() => {
  let renderer = null;
  let scene = null;
  let camera = null;
  let animId = null;
  let activeGameKey = null;
  let isLowPowerMode = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    window.innerWidth <= 768;

  const gltfCache = {};
  let gltfLoader = null;
  let resizeBound = false;

  const GAME_META = [
    {
      id: 'ev',
      title: '60 Saniyede Çanta & Tahliye',
      tag: 'Deprem & Hazırlık',
      desc: 'Blender ile hazırlanan üç boyutlu evde su, ilk yardım çantası, fener ve düdüğü topla; depremde masa yanında Çök-Kapan-Tutun yapıp çıkışa ulaş!',
      glb: 'models/ev_ve_canta.glb?v=20261231h'
    },
    {
      id: 'yangin',
      title: 'Yangın Ustası: Doğru Tüpü Seç',
      tag: 'Yangın & Gaz',
      desc: 'Kızgın yağ, elektrik panosu, gaz tüpü ve katı madde yangınlarını tanı; su değil doğru söndürücüyü seçerek alevleri söndür!',
      glb: 'models/yangin_sahnesi.glb?v=20261231h'
    },
    {
      id: 'ilkyardim',
      title: 'Hayat Kurtaran Müdahale: İlk Yardım',
      tag: 'İlk Yardım & Heimlich',
      desc: 'Üç boyutlu eğitim mankeninde 30:2 kalp masajı temposunu yakala ve karına bası uygulamasını (Heimlich Manevrası) zamanında uygula!',
      glb: 'models/ilkyardim_istasyon.glb?v=20261231h'
    },
    {
      id: 'kurtarma',
      title: 'Saha Kurtarma & Toplanma Ulaşımı',
      tag: 'Saha & Lojistik',
      desc: 'Üç boyutlu TAGEP kurtarma aracını enkaz ve sel engellerinden koruyarak yardım kolilerini topla ve toplanma çadırına ulaştır!',
      glb: 'models/kurtarma_saha.glb?v=20261231h'
    }
  ];

  let runtime = {
    score: 0,
    timeLeft: 60,
    phase: 'idle',
    keys: {},
    touchVec: { x: 0, z: 0 },
    lastTickMs: 0,
    timerAccum: 0,
    objects: {},
    // Oyun 1 durumları
    evCollected: 0,
    evItems: [],
    evTremorActive: false,
    evTremorDone: false,
    evProtected: false,
    // Oyun 2 durumları
    fireIndex: 0,
    fireScale: 1.0,
    fireResolved: false,
    // Oyun 3 durumları
    aidStep: 0,
    aidHits: 0,
    aidPulse: 0,
    aidCompressAnim: 0,
    // Oyun 4 durumları
    roadLane: 0,
    roadTargetX: 0,
    roadCarX: 0,
    roadDist: 0,
    roadMaxDist: 100,
    roadLives: 3,
    roadCrates: 0,
    roadSpawns: [],
    roadSpawnTimer: 0
  };

  function getGlbLoader() {
    if (!gltfLoader && typeof THREE !== 'undefined' && typeof THREE.GLTFLoader === 'function') {
      gltfLoader = new THREE.GLTFLoader();
    }
    return gltfLoader;
  }

  function loadModelCloned(url) {
    return new Promise((resolve, reject) => {
      if (gltfCache[url]) {
        resolve(gltfCache[url].clone(true));
        return;
      }
      const loader = getGlbLoader();
      if (!loader) {
        reject(new Error('GLTFLoader hazır değil'));
        return;
      }
      loader.load(
        url,
        (gltf) => {
          gltfCache[url] = gltf.scene;
          resolve(gltf.scene.clone(true));
        },
        undefined,
        (err) => reject(err)
      );
    });
  }

  function findByName(root, name) {
    let hit = null;
    root.traverse((obj) => {
      if (!hit && obj.name === name) hit = obj;
    });
    return hit;
  }

  function ensureRenderer() {
    const host = document.getElementById('gameCanvasMount');
    if (!host || typeof THREE === 'undefined') return false;

    const w = Math.max(280, host.clientWidth || 640);
    const h = Math.max(240, host.clientHeight || 400);

    if (!renderer) {
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isLowPowerMode,
          powerPreference: isLowPowerMode ? 'low-power' : 'high-performance',
          alpha: false
        });
      } catch (e) {
        return false;
      }
      renderer.setClearColor(0x020e1e, 1);
      renderer.shadowMap.enabled = false;
      host.innerHTML = '';
      host.appendChild(renderer.domElement);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
    } else if (renderer.domElement.parentNode !== host) {
      host.innerHTML = '';
      host.appendChild(renderer.domElement);
    }

    const dpr = isLowPowerMode ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);

    if (!camera) {
      camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 80);
    } else {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener('resize', handleResize);
    }
    return true;
  }

  function handleResize() {
    const host = document.getElementById('gameCanvasMount');
    if (!renderer || !camera || !host) return;
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (w > 40 && h > 40) {
      const dpr = isLowPowerMode ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }

  function createLitScene() {
    const sc = new THREE.Scene();
    sc.background = new THREE.Color(0x021329);
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 1.15);
    sc.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 0.95);
    dir.position.set(6, 11, 7);
    sc.add(dir);
    return sc;
  }

  function setHud(title, mission, scoreText, timeText) {
    const tEl = document.getElementById('gameActiveTitle');
    const mEl = document.getElementById('gameMissionBanner');
    const sEl = document.getElementById('gameScorePill');
    const tmEl = document.getElementById('gameTimerPill');
    if (tEl && title) tEl.textContent = title;
    if (mEl && mission !== undefined) mEl.textContent = mission;
    if (sEl && scoreText !== undefined) sEl.textContent = scoreText;
    if (tmEl && timeText !== undefined) tmEl.textContent = timeText;
  }

  function showGameFeedback(msg, isSuccess = true) {
    const box = document.getElementById('gameResultBanner');
    if (!box) return;
    box.style.display = 'flex';
    box.style.borderColor = isSuccess ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)';
    box.style.background = isSuccess ? 'rgba(6, 78, 59, 0.55)' : 'rgba(127, 29, 29, 0.55)';
    box.innerHTML = `
      <span style="font-size:13.5px;color:#fff;font-weight:600">${escapeHtml(msg)}</span>
      <button type="button" class="btn-gold" style="padding:7px 14px;font-size:12px" onclick="TAGEP_GAMES.restartActive()">
        <i class="fa-solid fa-rotate-right"></i> Tekrar Oyna
      </button>
    `;
  }

  function hideGameFeedback() {
    const box = document.getElementById('gameResultBanner');
    if (box) box.style.display = 'none';
  }

  function setActionControlsHtml(html) {
    const el = document.getElementById('gameActionControls');
    if (el) el.innerHTML = html;
  }

  // =====================================================================
  // OYUN 1: 60 SANİYEDE ÇANTA & TAHLİYE (BLENDER ev_ve_canta.glb)
  // =====================================================================
  async function startGameEv() {
    scene = createLitScene();
    camera.position.set(5.8, 7.6, 8.6);
    camera.lookAt(0, 0.6, 0);

    const root = await loadModelCloned('models/ev_ve_canta.glb?v=20261231h');
    scene.add(root);

    const player = findByName(root, 'Gonullu');
    const table = findByName(root, 'Masa');
    const cabinet = findByName(root, 'Dolap');
    const door = findByName(root, 'Kapi');

    const pickups = [
      { key: 'SuSisesi', obj: findByName(root, 'SuSisesi'), pos: [-3.2, 0, -2.1], name: 'Su Şişesi', taken: false },
      { key: 'IlkyardimCantasi', obj: findByName(root, 'IlkyardimCantasi'), pos: [2.2, 0, -2.0], name: 'Hilalli Çanta', taken: false },
      { key: 'Fener', obj: findByName(root, 'Fener'), pos: [-3.1, 0, 2.2], name: 'El Feneri', taken: false },
      { key: 'Duduk', obj: findByName(root, 'Duduk'), pos: [0.6, 0, 2.4], name: 'Afet Düdüğü', taken: false }
    ];
    pickups.forEach(p => {
      if (p.obj) p.obj.position.set(p.pos[0], 0.12, p.pos[2]);
    });
    if (player) player.position.set(0, 0, 0);

    runtime = {
      ...runtime,
      score: 0,
      timeLeft: 60,
      phase: 'collect',
      evCollected: 0,
      evItems: pickups,
      evTremorActive: false,
      evTremorDone: false,
      evProtected: false,
      objects: { root, player, table, cabinet, door }
    };

    setHud('60 Saniyede Çanta & Tahliye', 'Görev 1/3: Odadaki 4 hayati malzemeyi topla (0/4).', '0 Puan', '60 sn');
    setActionControlsHtml(`
      <div class="dpad-cluster">
        <button type="button" class="dpad-btn" onpointerdown="TAGEP_GAMES.setMove(0,-1)" onpointerup="TAGEP_GAMES.setMove(0,0)" onpointerleave="TAGEP_GAMES.setMove(0,0)" aria-label="İleri">▲</button>
        <div style="display:flex;gap:6px">
          <button type="button" class="dpad-btn" onpointerdown="TAGEP_GAMES.setMove(-1,0)" onpointerup="TAGEP_GAMES.setMove(0,0)" onpointerleave="TAGEP_GAMES.setMove(0,0)" aria-label="Sol">◀</button>
          <button type="button" class="dpad-btn" onpointerdown="TAGEP_GAMES.setMove(0,1)" onpointerup="TAGEP_GAMES.setMove(0,0)" onpointerleave="TAGEP_GAMES.setMove(0,0)" aria-label="Geri">▼</button>
          <button type="button" class="dpad-btn" onpointerdown="TAGEP_GAMES.setMove(1,0)" onpointerup="TAGEP_GAMES.setMove(0,0)" onpointerleave="TAGEP_GAMES.setMove(0,0)" aria-label="Sağ">▶</button>
        </div>
      </div>
      <button type="button" class="btn-gold" id="btnEvDuck" onclick="TAGEP_GAMES.triggerEvDuck()">
        <i class="fa-solid fa-shield-halved"></i> ÇÖK – KAPAN – TUTUN!
      </button>
    `);
  }

  function triggerEvDuck() {
    if (activeGameKey !== 'ev' || runtime.phase === 'done') return;
    const { player, table } = runtime.objects;
    if (!player || !table) return;
    const dist = Math.hypot(player.position.x - table.position.x, player.position.z - table.position.z);
    if (dist < 2.2) {
      runtime.evProtected = true;
      player.scale.y = 0.58;
      if (runtime.evTremorActive) {
        runtime.score += 200;
        setHud(null, 'Harika! Sarsıntı bitene kadar Masa yanında güvendesin!', `${runtime.score} Puan`, `${Math.ceil(runtime.timeLeft)} sn`);
      } else {
        showToast('Güzel pozisyon! Deprem anında masanın yanına koşup buraya bas.');
      }
    } else {
      showToast('Çök-Kapan-Tutun için önce kahverengi Masanın yanına yaklaş!');
    }
  }

  function updateEvGame(dt, nowMs) {
    if (runtime.phase === 'done') return;
    const { player, cabinet, door } = runtime.objects;
    if (!player) return;

    runtime.timeLeft = Math.max(0, runtime.timeLeft - dt);
    if (runtime.timeLeft <= 0) {
      runtime.phase = 'done';
      showGameFeedback(`Süre doldu! Puanın: ${runtime.score}. Bir sonraki denemede malzemeleri toplayıp tahliyeyi tamamla.`, false);
      return;
    }

    // Hareket
    let vx = (runtime.keys['ArrowRight'] || runtime.keys['KeyD'] ? 1 : 0) - (runtime.keys['ArrowLeft'] || runtime.keys['KeyA'] ? 1 : 0);
    let vz = (runtime.keys['ArrowDown'] || runtime.keys['KeyS'] ? 1 : 0) - (runtime.keys['ArrowUp'] || runtime.keys['KeyW'] ? 1 : 0);
    if (vx === 0 && vz === 0) {
      vx = runtime.touchVec.x;
      vz = runtime.touchVec.z;
    }
    if (vx !== 0 || vz !== 0) {
      const len = Math.hypot(vx, vz) || 1;
      const speed = runtime.evProtected ? 1.8 : 4.2;
      player.position.x = Math.max(-4.3, Math.min(4.3, player.position.x + (vx / len) * speed * dt));
      player.position.z = Math.max(-3.3, Math.min(3.3, player.position.z + (vz / len) * speed * dt));
      player.rotation.y = Math.atan2(vx, vz);
      if (runtime.evProtected && !runtime.evTremorActive) {
        runtime.evProtected = false;
        player.scale.y = 1;
      }
    }

    // Malzeme toplama
    runtime.evItems.forEach((p, idx) => {
      if (p.taken || !p.obj) return;
      p.obj.rotation.y += dt * 1.8;
      p.obj.position.y = 0.14 + Math.sin(nowMs * 0.004 + idx) * 0.06;
      const d = Math.hypot(player.position.x - p.obj.position.x, player.position.z - p.obj.position.z);
      if (d < 1.0) {
        p.taken = true;
        p.obj.visible = false;
        runtime.evCollected++;
        runtime.score += 100;
        if (runtime.evCollected === 4 && !runtime.evTremorActive && !runtime.evTremorDone) {
          runtime.evTremorActive = true;
          runtime.timerAccum = 0;
          setHud(null, 'SARSINTI BAŞLADI! Masanın yanına koşup ÇÖK–KAPAN–TUTUN yap!', `${runtime.score} Puan`, `${Math.ceil(runtime.timeLeft)} sn`);
        } else if (!runtime.evTremorActive && !runtime.evTremorDone) {
          setHud(null, `Görev 1/3: ${p.name} alındı! Kalan malzemeleri topla (${runtime.evCollected}/4).`, `${runtime.score} Puan`, `${Math.ceil(runtime.timeLeft)} sn`);
        }
      }
    });

    // Sarsıntı fazı (7 saniye sürer)
    if (runtime.evTremorActive) {
      runtime.timerAccum += dt;
      camera.position.x = 5.8 + Math.sin(nowMs * 0.045) * 0.22;
      camera.position.y = 7.6 + Math.cos(nowMs * 0.05) * 0.14;
      if (cabinet) {
        cabinet.rotation.x = Math.min(1.15, cabinet.rotation.x + dt * 0.45);
      }
      if (runtime.timerAccum >= 7.0) {
        runtime.evTremorActive = false;
        runtime.evTremorDone = true;
        player.scale.y = 1;
        camera.position.set(5.8, 7.6, 8.6);
        if (runtime.evProtected) {
          runtime.score += 250;
        }
        setHud(null, 'Sarsıntı durdu! Şimdi YEŞİL ÇIKIŞ KAPISINA gidip güvenle tahliye ol!', `${runtime.score} Puan`, `${Math.ceil(runtime.timeLeft)} sn`);
      }
    }

    // Tahliye fazı
    if (runtime.evTremorDone && door) {
      const dDoor = Math.hypot(player.position.x - door.position.x, player.position.z - door.position.z);
      if (dDoor < 1.35) {
        runtime.phase = 'done';
        runtime.score += Math.ceil(runtime.timeLeft) * 5;
        setHud(null, 'GÖREV TAMAMLANDI! Güvenli tahliye sağlandı.', `${runtime.score} Puan`, `${Math.ceil(runtime.timeLeft)} sn`);
        showGameFeedback(`Tebrikler! 4 malzemeyi toplayıp güvenli tahliye sağladın. Toplam Puanın: ${runtime.score}`, true);
      }
    } else {
      setHud(null, undefined, `${runtime.score} Puan`, `${Math.ceil(runtime.timeLeft)} sn`);
    }
  }

  // =====================================================================
  // OYUN 2: YANGIN USTASI — DOĞRU TÜPÜ SEÇ (BLENDER yangin_sahnesi.glb)
  // =====================================================================
  const FIRE_SCENARIOS = [
    {
      prop: 'TavaOcak',
      title: 'Senaryo 1/4: Mutfakta Kızgın Yağ Tavası Tutuştu (F Sınıfı)',
      correctTool: 'battaniye',
      okMsg: 'Mükemmel! Oksijeni yangın battaniyesi/kapakla keserek parlamayı önledin (+200 Puan).',
      wrongWater: 'TEHLİKE! Kızgın yağ yangınına SU dökersen dev alev topu patlar!'
    },
    {
      prop: 'ElektrikPanosu',
      title: 'Senaryo 2/4: Gerilim Altındaki Elektrik Panosu Yanıyor',
      correctTool: 'co2',
      okMsg: 'Doğru! İletken olmayan CO₂ söndürücü elektriği kesmeden cihazı korur (+200 Puan).',
      wrongWater: 'TEHLİKE! Elektrik panosuna su sıkarsan elektrik akımına kapılırsın!'
    },
    {
      prop: 'GazTupu',
      title: 'Senaryo 3/4: LPG Gaz Tüpü Çevresinde Gaz Yangını (C Sınıfı)',
      correctTool: 'kkt',
      okMsg: 'Harika! Rüzgârı arkana alıp KKT (Kuru Kimyevi Toz) ile müdahale ettin (+200 Puan).',
      wrongWater: 'Gaz yangınlarında yalnız su etkisiz kalır; KKT veya CO₂ ile müdahale gerekir!'
    },
    {
      prop: 'KagitKutular',
      title: 'Senaryo 4/4: Atölyede Kâğıt ve Ahşap Sandıklar Yanıyor (A Sınıfı)',
      correctTool: 'su',
      okMsg: 'Tebrikler! A sınıfı katı madde yangınında suyla soğutma közleri tamamen söndürdü (+200 Puan).',
      wrongWater: ''
    }
  ];

  async function startGameYangin() {
    scene = createLitScene();
    camera.position.set(0, 4.4, 6.2);
    camera.lookAt(0, 0.8, 0.5);

    const root = await loadModelCloned('models/yangin_sahnesi.glb?v=20261231h');
    scene.add(root);

    const props = {
      TavaOcak: findByName(root, 'TavaOcak'),
      ElektrikPanosu: findByName(root, 'ElektrikPanosu'),
      GazTupu: findByName(root, 'GazTupu'),
      KagitKutular: findByName(root, 'KagitKutular'),
      AlevGrubu: findByName(root, 'AlevGrubu')
    };

    runtime = {
      ...runtime,
      score: 0,
      phase: 'play',
      fireIndex: 0,
      fireScale: 1.0,
      fireResolved: false,
      objects: { root, ...props }
    };

    applyFireScenarioUi();
  }

  function applyFireScenarioUi() {
    const sc = FIRE_SCENARIOS[runtime.fireIndex];
    if (!sc) {
      runtime.phase = 'done';
      showGameFeedback(`Tüm yangın senaryolarını başarıyla tamamladın! Puanın: ${runtime.score}`, true);
      return;
    }

    ['TavaOcak', 'ElektrikPanosu', 'GazTupu', 'KagitKutular'].forEach(k => {
      if (runtime.objects[k]) runtime.objects[k].visible = (k === sc.prop);
    });
    if (runtime.objects.AlevGrubu) {
      runtime.objects.AlevGrubu.visible = true;
      runtime.fireScale = 1.0;
    }
    runtime.fireResolved = false;

    setHud('Yangın Ustası: Doğru Tüpü Seç', sc.title, `${runtime.score} Puan`, `${runtime.fireIndex + 1} / 4`);
    setActionControlsHtml(`
      <button type="button" class="btn-outline" onclick="TAGEP_GAMES.pickFireTool('su')"><i class="fa-solid fa-droplet" style="color:#38BDF8"></i> Su Kovası</button>
      <button type="button" class="btn-outline" onclick="TAGEP_GAMES.pickFireTool('battaniye')"><i class="fa-solid fa-shield-halved" style="color:#F59E0B"></i> Yangın Battaniyesi</button>
      <button type="button" class="btn-outline" onclick="TAGEP_GAMES.pickFireTool('kkt')"><i class="fa-solid fa-fire-extinguisher" style="color:#EF4444"></i> KKT Tüpü</button>
      <button type="button" class="btn-outline" onclick="TAGEP_GAMES.pickFireTool('co2')"><i class="fa-solid fa-wind" style="color:#A7F3D0"></i> CO₂ Tüpü</button>
    `);
  }

  function pickFireTool(tool) {
    if (activeGameKey !== 'yangin' || runtime.phase !== 'play' || runtime.fireResolved) return;
    const sc = FIRE_SCENARIOS[runtime.fireIndex];
    if (!sc) return;

    if (tool === sc.correctTool) {
      runtime.fireResolved = true;
      runtime.score += 200;
      if (runtime.objects.AlevGrubu) runtime.objects.AlevGrubu.visible = false;
      setHud(null, sc.okMsg, `${runtime.score} Puan`, `${runtime.fireIndex + 1} / 4`);
      showToast(sc.okMsg);
      setTimeout(() => {
        if (activeGameKey !== 'yangin') return;
        runtime.fireIndex++;
        applyFireScenarioUi();
      }, 1500);
    } else {
      runtime.score = Math.max(0, runtime.score - 40);
      runtime.fireScale = 1.55;
      const errText = (tool === 'su' && sc.wrongWater) ? sc.wrongWater : 'Bu yangın sınıfı için yanlış söndürücü! Yangın büyüdü, doğrusunu seç.';
      setHud(null, errText, `${runtime.score} Puan`, `${runtime.fireIndex + 1} / 4`);
      showToast(errText);
    }
  }

  function updateYanginGame(dt, nowMs) {
    const alev = runtime.objects.AlevGrubu;
    if (alev && alev.visible) {
      const pulse = runtime.fireScale + Math.sin(nowMs * 0.015) * 0.12;
      alev.scale.set(pulse, pulse + Math.cos(nowMs * 0.02) * 0.1, pulse);
      alev.rotation.y += dt * 2.5;
    }
  }

  // =====================================================================
  // OYUN 3: HAYAT KURTARAN MÜDAHALE — İLK YARDIM & HEIMLICH (ilkyardim_istasyon.glb)
  // =====================================================================
  async function startGameIlkyardim() {
    scene = createLitScene();
    camera.position.set(0, 3.6, 3.8);
    camera.lookAt(0, 0.2, 0);

    const root = await loadModelCloned('models/ilkyardim_istasyon.glb?v=20261231h');
    scene.add(root);

    runtime = {
      ...runtime,
      score: 0,
      phase: 'play',
      aidStep: 0,
      aidHits: 0,
      aidPulse: 0,
      aidCompressAnim: 0,
      objects: {
        root,
        manken: findByName(root, 'EgitimMankeni'),
        chest: findByName(root, 'GogusBasiNoktasi'),
        abdomen: findByName(root, 'KarinBasiNoktasi')
      }
    };
    setupIlkyardimStep();
  }

  function setupIlkyardimStep() {
    const s = runtime.aidStep;
    const chest = runtime.objects.chest;
    const abd = runtime.objects.abdomen;

    if (s === 0) {
      if (chest) chest.visible = true;
      if (abd) abd.visible = false;
      setHud(
        'Hayat Kurtaran Müdahale: İlk Yardım',
        'Aşama 1/3 (30:2 Kalp Masajı Temposu): Gösterge YEŞİL alandayken 5 kez doğru ritimli bası yap!',
        `${runtime.score} Puan`,
        '0 / 5 Bası'
      );
      setActionControlsHtml(`
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;width:100%">
          <div class="tempo-track"><div class="tempo-zone"></div><div class="tempo-needle" id="aidTempoNeedle"></div></div>
          <button type="button" class="btn-gold" onclick="TAGEP_GAMES.hitAidBeat('cpr')">
            <i class="fa-solid fa-heart-pulse"></i> ŞİMDİ GÖĞÜS BASISI YAP!
          </button>
        </div>
      `);
    } else if (s === 1) {
      if (chest) chest.visible = false;
      if (abd) abd.visible = true;
      setHud(
        null,
        'Aşama 2/3 (Heimlich Manevrası): Nefes borusu tam tıkandı! Gösterge ortadayken 4 kez Karına Bası uygula!',
        `${runtime.score} Puan`,
        '0 / 4 Hamle'
      );
      setActionControlsHtml(`
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;width:100%">
          <div class="tempo-track"><div class="tempo-zone" style="background:rgba(245,158,11,0.55)"></div><div class="tempo-needle" id="aidTempoNeedle"></div></div>
          <button type="button" class="btn-primary" style="background:linear-gradient(135deg,#F59E0B,#D97706);color:#021329" onclick="TAGEP_GAMES.hitAidBeat('heimlich')">
            <i class="fa-solid fa-hand-fist"></i> KARINA BASI (HEİMLİCH) UYGULA!
          </button>
        </div>
      `);
    } else if (s === 2) {
      setHud(
        null,
        'Aşama 3/3 (Elektrik & Kanama Kararı): Elektrik çarpması sonrası duran kalp ve ağır kanamada ilk doğru kural nedir?',
        `${runtime.score} Puan`,
        'Son Karar'
      );
      setActionControlsHtml(`
        <button type="button" class="btn-outline" onclick="TAGEP_GAMES.answerAidRule(false)">Islanan ilk bezi çıkarıp atmak</button>
        <button type="button" class="btn-outline" onclick="TAGEP_GAMES.answerAidRule(true)">Önce şalterden akımı kesmek & kanlı bezi kaldırmadan üzerine ek tampon koymak</button>
        <button type="button" class="btn-outline" onclick="TAGEP_GAMES.answerAidRule(false)">Yaralıyı çıplak elle prizden çekip su içirmek</button>
      `);
    } else {
      runtime.phase = 'done';
      showGameFeedback(`Tebrikler! Temel Yaşam Desteği, Heimlich Manevrası ve Koruma kurallarını başarıyla tamamladın. Puanın: ${runtime.score}`, true);
    }
  }

  function hitAidBeat(kind) {
    if (activeGameKey !== 'ilkyardim' || runtime.phase !== 'play') return;
    const norm = (Math.sin(runtime.aidPulse) + 1) / 2; // 0..1 arası ibre konumu
    const inGreen = norm >= 0.32 && norm <= 0.68;
    runtime.aidCompressAnim = 1.0;

    if (inGreen) {
      runtime.aidHits++;
      runtime.score += 120;
      const target = kind === 'cpr' ? 5 : 4;
      setHud(null, undefined, `${runtime.score} Puan`, `${runtime.aidHits} / ${target}`);
      if (runtime.aidHits >= target) {
        runtime.aidHits = 0;
        runtime.aidStep++;
        showToast(kind === 'cpr' ? '30:2 Kalp Masajı ritmi tamamlandı!' : 'Heimlich Manevrası ile solunum yolu açıldı!');
        setupIlkyardimStep();
      }
    } else {
      runtime.score = Math.max(0, runtime.score - 20);
      showToast('Ritim kaçtı! İbre orta yeşil bölgedeyken dokun.');
    }
  }

  function answerAidRule(isOk) {
    if (activeGameKey !== 'ilkyardim') return;
    if (isOk) {
      runtime.score += 250;
      runtime.aidStep++;
      setupIlkyardimStep();
    } else {
      runtime.score = Math.max(0, runtime.score - 40);
      showToast('Yanlış kural! İlk kural koruma ve pıhtıyı bozmamaktır.');
    }
  }

  function updateIlkyardimGame(dt) {
    if (runtime.phase !== 'play') return;
    runtime.aidPulse += dt * (runtime.aidStep === 0 ? 3.8 : 3.3);
    const needle = document.getElementById('aidTempoNeedle');
    if (needle) {
      const pct = ((Math.sin(runtime.aidPulse) + 1) / 2) * 92;
      needle.style.left = `${pct}%`;
    }
    const manken = runtime.objects.manken;
    if (manken && runtime.aidCompressAnim > 0) {
      runtime.aidCompressAnim = Math.max(0, runtime.aidCompressAnim - dt * 5);
      manken.scale.y = 1 - Math.sin(runtime.aidCompressAnim * Math.PI) * 0.14;
    }
  }

  // =====================================================================
  // OYUN 4: SAHA KURTARMA & TOPLANMA ULAŞIMI (kurtarma_saha.glb)
  // =====================================================================
  async function startGameKurtarma() {
    scene = createLitScene();
    camera.position.set(0, 5.2, 7.6);
    camera.lookAt(0, 0.4, -3.5);

    const root = await loadModelCloned('models/kurtarma_saha.glb?v=20261231h');

    // Pist zemini (hafif düşük poligon şeritli yol)
    const roadMat = new THREE.MeshLambertMaterial({ color: 0x0b223f });
    const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.2, 60), roadMat);
    roadMesh.position.set(0, -0.1, -22);
    scene.add(roadMesh);

    const car = findByName(root, 'KurtarmaAraci');
    const enkazProto = findByName(root, 'EnkazEngeli');
    const suProto = findByName(root, 'SuEngeli');
    const paketProto = findByName(root, 'YardimPaketi');
    const cadir = findByName(root, 'ToplanmaCadiri');

    if (car) {
      car.position.set(0, 0, 2.2);
      scene.add(car);
    }
    if (cadir) {
      cadir.position.set(0, 0, -45);
      cadir.visible = false;
      scene.add(cadir);
    }

    runtime = {
      ...runtime,
      score: 0,
      phase: 'drive',
      roadLane: 0,
      roadTargetX: 0,
      roadCarX: 0,
      roadDist: 0,
      roadMaxDist: 100,
      roadLives: 3,
      roadCrates: 0,
      roadSpawns: [],
      roadSpawnTimer: 0.4,
      objects: { car, enkazProto, suProto, paketProto, cadir }
    };

    setHud('Saha Kurtarma & Toplanma Ulaşımı', 'Engellerden kaçınarak yardım paketlerini topla ve Toplanma Çadırına ulaş!', '0 Puan', '❤️❤️❤️ · %0');
    setActionControlsHtml(`
      <button type="button" class="dpad-btn" style="width:74px;height:48px" onclick="TAGEP_GAMES.steerLane(-1)">◀ SOL ŞERİT</button>
      <button type="button" class="dpad-btn" style="width:74px;height:48px" onclick="TAGEP_GAMES.steerLane(1)">SAĞ ŞERİT ▶</button>
    `);
  }

  function steerLane(delta) {
    if (activeGameKey !== 'kurtarma' || runtime.phase !== 'drive') return;
    runtime.roadLane = Math.max(-1, Math.min(1, runtime.roadLane + delta));
    runtime.roadTargetX = runtime.roadLane * 2.5;
  }

  function updateKurtarmaGame(dt) {
    if (runtime.phase !== 'drive') return;
    const { car, enkazProto, suProto, paketProto, cadir } = runtime.objects;
    if (!car) return;

    // Şerit yumuşak geçişi
    if (runtime.keys['ArrowLeft'] || runtime.keys['KeyA']) {
      runtime.roadLane = -1;
      runtime.roadTargetX = -2.5;
    } else if (runtime.keys['ArrowRight'] || runtime.keys['KeyD']) {
      runtime.roadLane = 1;
      runtime.roadTargetX = 2.5;
    }
    runtime.roadCarX += (runtime.roadTargetX - runtime.roadCarX) * Math.min(1, dt * 10);
    car.position.x = runtime.roadCarX;

    runtime.roadDist = Math.min(runtime.roadMaxDist, runtime.roadDist + dt * 5.2);
    const speed = 11.5;

    // Yeni engel/paket üretimi
    runtime.roadSpawnTimer -= dt;
    if (runtime.roadSpawnTimer <= 0 && runtime.roadDist < 88) {
      runtime.roadSpawnTimer = 1.05;
      const lanes = [-2.5, 0, 2.5];
      const laneX = lanes[Math.floor(Math.random() * lanes.length)];
      const roll = Math.random();
      let kind = 'enkaz';
      let proto = enkazProto;
      if (roll < 0.42 && paketProto) { kind = 'paket'; proto = paketProto; }
      else if (roll < 0.68 && suProto) { kind = 'su'; proto = suProto; }

      if (proto) {
        const mesh = proto.clone(true);
        mesh.position.set(laneX, 0, -32);
        scene.add(mesh);
        runtime.roadSpawns.push({ kind, mesh, hit: false });
      }
    }

    // Hareket ve çarpışma
    for (let i = runtime.roadSpawns.length - 1; i >= 0; i--) {
      const sp = runtime.roadSpawns[i];
      sp.mesh.position.z += speed * dt;
      if (sp.kind === 'paket') sp.mesh.rotation.y += dt * 2.4;

      if (!sp.hit && Math.abs(sp.mesh.position.z - car.position.z) < 1.35 && Math.abs(sp.mesh.position.x - car.position.x) < 1.15) {
        sp.hit = true;
        scene.remove(sp.mesh);
        if (sp.kind === 'paket') {
          runtime.roadCrates++;
          runtime.score += 150;
          showToast('Yardım paketi alındı (+150 Puan)!');
        } else {
          runtime.roadLives--;
          runtime.score = Math.max(0, runtime.score - 50);
          showToast('Engele çarptın! Dikkatli sür.');
          if (runtime.roadLives <= 0) {
            runtime.phase = 'done';
            showGameFeedback(`Kurtarma aracı hasar aldı! Toplanan paket: ${runtime.roadCrates} • Puan: ${runtime.score}`, false);
            return;
          }
        }
      } else if (sp.mesh.position.z > 8) {
        scene.remove(sp.mesh);
        runtime.roadSpawns.splice(i, 1);
      }
    }

    // Bitiş Toplanma Çadırı yaklaşımı
    if (runtime.roadDist >= 82 && cadir) {
      cadir.visible = true;
      cadir.position.z = -32 + ((runtime.roadDist - 82) / 18) * 34;
    }

    const hearts = '❤️'.repeat(Math.max(0, runtime.roadLives)) + '🖤'.repeat(Math.max(0, 3 - runtime.roadLives));
    setHud(null, undefined, `${runtime.score} Puan`, `${hearts} · %${Math.round(runtime.roadDist)}`);

    if (runtime.roadDist >= runtime.roadMaxDist) {
      runtime.phase = 'done';
      runtime.score += runtime.roadLives * 150;
      showGameFeedback(`GÖREV TAMAMLANDI! Yardımlar Toplanma Çadırına güvenle ulaştırıldı. Puanın: ${runtime.score}`, true);
    }
  }

  // =====================================================================
  // ORTAK DÖNGÜ VE OYUN YÖNETİCİSİ
  // =====================================================================
  function gameLoop(nowMs) {
    if (currentPage !== 'oyunlar' || document.hidden || !activeGameKey) {
      animId = null;
      return;
    }
    animId = requestAnimationFrame(gameLoop);
    const dt = Math.min(0.05, ((nowMs - runtime.lastTickMs) || 16) / 1000);
    runtime.lastTickMs = nowMs;

    if (activeGameKey === 'ev') updateEvGame(dt, nowMs);
    else if (activeGameKey === 'yangin') updateYanginGame(dt, nowMs);
    else if (activeGameKey === 'ilkyardim') updateIlkyardimGame(dt, nowMs);
    else if (activeGameKey === 'kurtarma') updateKurtarmaGame(dt, nowMs);

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  async function launchGame(gameKey) {
    activeGameKey = gameKey;
    hideGameFeedback();
    if (animId) { cancelAnimationFrame(animId); animId = null; }

    document.querySelectorAll('.game-select-card').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.gameId === gameKey);
    });

    if (!ensureRenderer()) {
      const mEl = document.getElementById('gameMissionBanner');
      if (mEl) mEl.textContent = 'Bu cihazda üç boyutlu çizim motoru (WebGL) başlatılamadı.';
      return;
    }

    try {
      if (gameKey === 'ev') await startGameEv();
      else if (gameKey === 'yangin') await startGameYangin();
      else if (gameKey === 'ilkyardim') await startGameIlkyardim();
      else if (gameKey === 'kurtarma') await startGameKurtarma();

      runtime.lastTickMs = performance.now();
      animId = requestAnimationFrame(gameLoop);
    } catch (err) {
      showGameFeedback('Üç boyutlu model yüklenirken bir hata oluştu. Tekrar deneyin.', false);
    }
  }

  function toggleLowPowerMode(checked) {
    isLowPowerMode = Boolean(checked);
    handleResize();
    showToast(isLowPowerMode
      ? 'Düşük Telefon / Tasarruf Modu aktif: En akıcı kare hızı için ayarlandı.'
      : 'Yüksek Netlik Modu aktif.');
  }

  function initGamesPage() {
    const grid = document.getElementById('gamesSelectorGrid');
    if (grid && grid.childElementCount === 0) {
      grid.innerHTML = GAME_META.map(g => `
        <button type="button" class="game-select-card ${g.id === 'ev' ? 'active' : ''}" data-game-id="${g.id}" onclick="TAGEP_GAMES.launch('${g.id}')">
          <span class="tag primary" style="align-self:flex-start">${escapeHtml(g.tag)}</span>
          <strong style="font-family:var(--fd);font-size:1.25rem;color:#fff;margin-top:4px">${escapeHtml(g.title)}</strong>
          <span style="font-size:12px;color:var(--text2);line-height:1.45">${escapeHtml(g.desc)}</span>
        </button>
      `).join('');
    }
    const lowChk = document.getElementById('gameLowPowerToggle');
    if (lowChk) lowChk.checked = isLowPowerMode;

    if (!activeGameKey) {
      launchGame('ev');
    } else if (!animId) {
      runtime.lastTickMs = performance.now();
      animId = requestAnimationFrame(gameLoop);
    }
  }

  function stopLoopWhenHidden() {
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  window.addEventListener('keydown', (e) => {
    runtime.keys[e.code] = true;
    if (currentPage === 'oyunlar' && activeGameKey === 'kurtarma' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
      e.preventDefault();
      steerLane(e.code === 'ArrowLeft' ? -1 : 1);
    } else if (currentPage === 'oyunlar' && activeGameKey === 'ev' && e.code === 'Space') {
      e.preventDefault();
      triggerEvDuck();
    }
  });
  window.addEventListener('keyup', (e) => {
    runtime.keys[e.code] = false;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoopWhenHidden();
    else if (currentPage === 'oyunlar' && activeGameKey && !animId) {
      runtime.lastTickMs = performance.now();
      animId = requestAnimationFrame(gameLoop);
    }
  });

  return {
    initPage: initGamesPage,
    launch: launchGame,
    restartActive: () => activeGameKey && launchGame(activeGameKey),
    stopLoop: stopLoopWhenHidden,
    toggleLowPowerMode,
    setMove: (x, z) => { runtime.touchVec = { x, z }; },
    triggerEvDuck,
    pickFireTool,
    hitAidBeat,
    answerAidRule,
    steerLane
  };
})();
