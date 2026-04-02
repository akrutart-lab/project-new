(() => {
  const $ = (id) => document.getElementById(id);

  const ui = {
    description: $("description"),
    photoInput: $("photoInput"),
    photoPreviewBox: $("photoPreviewBox"),
    photoPreviewMeta: $("photoPreviewMeta"),
    generateBtn: $("generateBtn"),
    statusLine: $("statusLine"),
    bodySize: $("bodySize"),
    hairLength: $("hairLength"),
    hairColor: $("hairColor"),
    outfitList: $("outfitList"),
    recommendations: $("recommendations"),
    resetViewBtn: $("resetViewBtn"),
    palettePill: $("palettePill"),
    threeContainer: $("threeContainer"),
  };

  const state = {
    photoAvgHex: null,
    outfits: [],
    selectedIndex: 0,
  };

  function setStatus(text) {
    ui.statusLine.textContent = text || "";
  }

  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }

  function hexToRgb(hex) {
    const h = (hex || "").replace("#", "").trim();
    if (h.length !== 6) return { r: 0, g: 0, b: 0 };
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return { r, g, b };
  }

  function rgbToHex(r, g, b) {
    const to = (x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, "0");
    return `#${to(r)}${to(g)}${to(b)}`.toLowerCase();
  }

  function mixHex(a, b, t) {
    const A = hexToRgb(a);
    const B = hexToRgb(b);
    return rgbToHex(A.r * (1 - t) + B.r * t, A.g * (1 - t) + B.g * t, A.b * (1 - t) + B.b * t);
  }

  function normalizeText(text) {
    return (text || "")
      .toLowerCase()
      .replace(/[ё]/g, "е")
      .replace(/\s+/g, " ")
      .trim();
  }

  function pickColorFromText(text) {
    const t = normalizeText(text);
    const rules = [
      { keys: ["черн", "графит"], hex: "#111318" },
      { keys: ["бел", "айвори", "молочн"], hex: "#f3f5ff" },
      { keys: ["сер", "сталь", "грей"], hex: "#7d849a" },
      { keys: ["син", "голуб", "индиго"], hex: "#2d5bff" },
      { keys: ["красн", "алый"], hex: "#ff3b4d" },
      { keys: ["зелен", "лайм"], hex: "#26c281" },
      { keys: ["коричн", "шоколад"], hex: "#7a4f2a" },
      { keys: ["беж", "нюд"], hex: "#d9c4a5" },
      { keys: ["фиолет", "лилов"], hex: "#8b5cf6" },
      { keys: ["оранж", "терракот"], hex: "#ff8a3d" },
    ];

    for (const r of rules) {
      if (r.keys.some((k) => t.includes(k))) return r.hex;
    }
    return null;
  }

  function detectStyle(text) {
    const t = normalizeText(text);
    const score = (kw) => (t.includes(kw) ? 1 : 0);
    const checks = [
      { key: "спорт", hit: ["спорт", "кроссовк", "худи", "трениров", "техно"], tag: "sport" },
      { key: "офис", hit: ["офис", "делов", "костюм", "пиджак", "строг", "работ"], tag: "business" },
      { key: "вечер", hit: ["вечер", "коктейл", "плать", "событ", "наряд", "гламур"], tag: "evening" },
      { key: "кэжуал", hit: ["повседнев", "кэжуал", "комфорт", "джинс", "футболк"], tag: "casual" },
      { key: "романтик", hit: ["роман", "нежн", "юбк", "блузк", "цветоч"], tag: "romantic" },
      { key: "стрит", hit: ["стрит", "оверсайз", "бомбер", "маск", "хип"], tag: "street" },
      { key: "лето", hit: ["лет", "сандал", "шорты", "легк"], tag: "summer" },
    ];
    const best = checks
      .map((c) => ({ c, s: c.hit.reduce((acc, k) => acc + score(k), 0) }))
      .sort((a, b) => b.s - a.s)[0];

    return best && best.s > 0 ? best.c.tag : "casual";
  }

  function generateOutfits({ description, photoAvgHex }) {
    const text = description || "";
    const style = detectStyle(text);
    const colorFromText = pickColorFromText(text);

    const photoAccent = photoAvgHex || colorFromText || "#7c5cff";
    const accent = mixHex(photoAccent, "#2ee9a6", 0.25);
    const baseTop = mixHex(photoAccent, "#f3f5ff", 0.62);
    const baseBottom = mixHex(photoAccent, "#111318", 0.55);
    const neutral = "#0f172a";
    const shoesNeutral = style === "evening" ? "#1c2230" : "#0b0f19";

    const variants = [
      {
        title: "Аккуратный повседневный",
        styleTag: "smart",
        top: style === "sport" ? "футболка/лонгслив" : "рубашка или футболка",
        bottom: style === "evening" ? "брюки" : "джинсы/брюки",
        outer: style === "business" ? "пиджак" : style === "summer" ? "легкая накидка" : "легкая куртка/кардиган",
        shoes: style === "evening" ? "лоферы/ботинки" : "кроссовки/лоферы",
        bag: "ремень и небольшая сумка",
        recommendations: [
          "Добавьте один акцент: часы или ремень в тон к выбранному цвету",
          "Если низ темнее верха — верх можно сделать на 1 тон светлее",
        ],
        palette: {
          top: mixHex(baseTop, "#f3f5ff", 0.35),
          bottom: mixHex(baseBottom, "#111318", 0.25),
          outer: mixHex(neutral, photoAccent, 0.25),
          shoes: mixHex(shoesNeutral, accent, 0.12),
          accent,
        },
        pattern: "stripes",
      },
      {
        title: "Собранный “контраст-лук”",
        styleTag: "contrast",
        top: style === "business" ? "тонкий свитер/водолазка" : "топ с чистым силуэтом",
        bottom: style === "romantic" ? "юбка/брюки" : "брюки прямого кроя",
        outer: style === "evening" ? "пиджак/легкое пальто" : "куртка/жилет",
        shoes: style === "evening" ? "ботинки/туфли" : "обувь без лишнего декора",
        bag: "сумка к обуви по тону",
        recommendations: [
          "Сделайте баланс: один элемент — яркий, второй — нейтральный",
          "Для целостности добавьте аксессуар в цвет акцента (не больше 1–2 деталей)",
        ],
        palette: {
          top: mixHex(photoAccent, "#f3f5ff", 0.45),
          bottom: mixHex(photoAccent, "#111318", 0.65),
          outer: mixHex("#111318", accent, 0.35),
          shoes: mixHex("#0b0f19", "#2d5bff", style === "casual" ? 0.18 : 0.12),
          accent,
        },
        pattern: "checkish",
      },
      {
        title: "Мягкий “монохром”",
        styleTag: "mono",
        top: "слегка фактурный верх",
        bottom: "низ в похожем тоне",
        outer: style === "sport" ? "бомбер/худи" : "кардиган/пальто",
        shoes: "обувь нейтрального оттенка",
        bag: "минималистичная сумка",
        recommendations: [
          "Если всё в одном цвете — добавьте текстуры (ткань/фактура/матовость)",
          "Силуэт усилит ремень или аккуратная линия талии (если уместно)",
        ],
        palette: {
          top: mixHex(photoAccent, "#f3f5ff", 0.58),
          bottom: mixHex(photoAccent, "#111318", 0.48),
          outer: mixHex(photoAccent, "#111318", 0.18),
          shoes: mixHex("#111318", photoAccent, 0.18),
          accent,
        },
        pattern: "speckle",
      },
    ];

    // Слегка подстроим вещи под стиль (без “умной” модели — по ключам текста).
    // Это важно, чтобы UI ощущался “личным”.
    if (style === "sport") {
      variants[0].outer = "бомбер/худи";
      variants[0].shoes = "кроссовки";
      variants[1].top = "худи/лонгслив";
      variants[2].outer = "легкая ветровка";
    } else if (style === "business") {
      variants[0].top = "рубашка/гольф";
      variants[0].outer = "пиджак";
      variants[1].outer = "пиджак";
      variants[2].top = "тонкий свитер";
    } else if (style === "evening") {
      variants[0].outer = "полупальто/пиджак";
      variants[1].outer = "вечерний жакет";
      variants[2].bottom = "брюки/юбка";
      variants[2].shoes = "ботинки/туфли";
    } else if (style === "romantic") {
      variants[2].outer = "кардиган";
      variants[2].bottom = "юбка/мягкие брюки";
      variants[0].outer = "легкая накидка";
    }

    // Приведём названия “для человека” (если пользователь ввёл очень конкретные элементы).
    const t = normalizeText(text);
    if (t.includes("джинс")) {
      variants[0].bottom = "джинсы";
      if (style === "business") variants[1].bottom = "прямые джинсы/брюки";
    }
    if (t.includes("юбк")) {
      variants[1].bottom = "юбка";
      variants[2].bottom = "юбка/мягкие брюки";
    }
    if (t.includes("кроссов")) {
      variants.forEach((v) => (v.shoes = "кроссовки"));
    }

    // Небольшие подсказки по дополнениям (только если текста мало).
    const wardrobeHint = t.length < 20;
    if (wardrobeHint) {
      variants[0].recommendations = ["Подберите ремень/часы в цвет акцента", ...variants[0].recommendations];
      variants[1].recommendations = ["Добавьте сумку в нейтральном тоне", ...variants[1].recommendations];
    }

    // Назовём “партами” для 3D
    variants.forEach((v) => {
      v.itemsFor3D = {
        top: v.top,
        bottom: v.bottom,
        outer: v.outer,
        shoes: v.shoes,
        accent: v.palette.accent,
      };
    });

    return variants;
  }

  function outfitToCardHtml(v, idx, checked) {
    const sw = (hex) => `<span class="swatch" style="background:${hex}"></span>`;
    return `
      <div class="outfitCard">
        <div class="outfitCard__head">
          <div style="display:flex;flex-direction:column;gap:4px">
            <div class="outfitCard__title">${idx + 1}. ${escapeHtml(v.title)}</div>
            <div class="outfitCard__dots" aria-label="Палитра">
              ${sw(v.palette.top)}${sw(v.palette.bottom)}${sw(v.palette.outer)}${sw(v.palette.shoes)}
            </div>
          </div>
          <div class="outfitCard__radio">
            <input
              type="radio"
              name="outfitPick"
              value="${idx}"
              id="outfit_${idx}"
              ${checked ? "checked" : ""}
            />
          </div>
        </div>
        <div class="outfitCard__body">
          <div><b>Верх:</b> ${escapeHtml(v.top)}</div>
          <div><b>Низ:</b> ${escapeHtml(v.bottom)}</div>
          <div><b>Верхняя вещь:</b> ${escapeHtml(v.outer)}</div>
          <div><b>Обувь:</b> ${escapeHtml(v.shoes)}</div>
          <div><b>Дополнение:</b> ${escapeHtml(v.bag)}</div>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function renderOutfits() {
    ui.outfitList.innerHTML = "";
    ui.recommendations.hidden = false;

    ui.outfitList.innerHTML = state.outfits
      .map((v, idx) => outfitToCardHtml(v, idx, idx === state.selectedIndex))
      .join("");

    const radios = ui.outfitList.querySelectorAll('input[name="outfitPick"]');
    radios.forEach((r) => {
      r.addEventListener("change", () => {
        state.selectedIndex = Number(r.value);
        applySelectedOutfit();
      });
    });

    applySelectedOutfit();
  }

  function renderRecommendations(v) {
    ui.recommendations.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "recommendations";
    wrap.hidden = false;
    wrap.innerHTML = `
      <h3>Рекомендации по дополнению</h3>
      <ul>
        ${v.recommendations.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}
      </ul>
    `;
    ui.recommendations.replaceWith(wrap);
    // пере-установка ссылки для дальнейших обновлений
    ui.recommendations = wrap;
  }

  // -------------------- Three.js --------------------
  const three = {
    initialized: false,
    renderer: null,
    scene: null,
    camera: null,
    controls: null,
    avatar: null,
    mats: {
      shirt: null,
      pants: null,
      outer: null,
      shoes: null,
      skin: null,
      hair: null,
    },
    meshes: {
      hair: null,
      head: null,
      outer: null,
      hairAnchorY: 1.62,
      hairBaseRadius: 0.215,
    },
    textures: new Map(),
  };

  function getSizePreset() {
    const val = ui.bodySize.value;
    if (val === "S") {
      return { scale: { x: 0.86, y: 0.96, z: 0.86 } };
    }
    if (val === "XXXL") {
      return { scale: { x: 1.24, y: 1.1, z: 1.28 } };
    }
    return { scale: { x: 1, y: 1, z: 1 } }; // M
  }

  function getHairHeight(length) {
    if (length === "short") return 0.18;
    if (length === "long") return 0.42;
    return 0.28;
  }

  function makeStripeTexture({ base, accent, type }) {
    const key = `${base}|${accent}|${type}`;
    if (three.textures.has(key)) return three.textures.get(key);

    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    ctx.globalAlpha = 0.18;
    ctx.fillStyle = accent;

    if (type === "stripes") {
      for (let x = -size; x < size * 2; x += 12) {
        ctx.fillRect(x, 0, 6, size);
      }
    } else if (type === "checkish") {
      const step = 18;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          const isOn = ((x / step) | 0) % 2 === ((y / step) | 0) % 2;
          if (isOn) ctx.fillRect(x, y, step, step);
        }
      }
    } else if (type === "speckle") {
      for (let i = 0; i < 450; i++) {
        const rx = Math.random() * size;
        const ry = Math.random() * size;
        const r = Math.random() * 2.2 + 0.2;
        ctx.beginPath();
        ctx.arc(rx, ry, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;

    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.anisotropy = 4;
    map.needsUpdate = true;
    if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;

    // Настройка повторов под тип паттерна (визуально “собраннее”)
    const repeat =
      type === "checkish" ? { x: 4, y: 4 } : type === "speckle" ? { x: 2, y: 2 } : { x: 2, y: 6 };
    map.repeat.set(repeat.x, repeat.y);

    // Bump: используем яркость исходной карты как “микрорельеф”
    const imgData = ctx.getImageData(0, 0, size, size);
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext("2d", { willReadFrequently: true });
    const bumpData = bctx.createImageData(size, size);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const r = imgData.data[i];
      const g = imgData.data[i + 1];
      const b = imgData.data[i + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      bumpData.data[i] = lum;
      bumpData.data[i + 1] = lum;
      bumpData.data[i + 2] = lum;
      bumpData.data[i + 3] = 255;
    }
    bctx.putImageData(bumpData, 0, 0);

    const bump = new THREE.CanvasTexture(bumpCanvas);
    bump.wrapS = THREE.RepeatWrapping;
    bump.wrapT = THREE.RepeatWrapping;
    bump.anisotropy = 4;
    bump.needsUpdate = true;
    if (THREE.NoColorSpace) bump.colorSpace = THREE.NoColorSpace;
    bump.repeat.set(repeat.x, repeat.y);

    const textures = { map, bump };
    three.textures.set(key, textures);
    return textures;
  }

  function initThree() {
    if (three.initialized) return;

    three.scene = new THREE.Scene();
    three.scene.background = new THREE.Color(0xffffff);

    three.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    three.camera.position.set(0, 1.45, 3.15);

    three.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    three.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    three.renderer.setSize(ui.threeContainer.clientWidth, ui.threeContainer.clientHeight);
    three.renderer.setClearColor(0xffffff, 1);
    three.threeContainer.appendChild(three.renderer.domElement);

    three.controls = new THREE.OrbitControls(three.camera, three.renderer.domElement);
    three.controls.enableDamping = true;
    three.controls.dampingFactor = 0.08;
    three.controls.target.set(0, 1.2, 0);
    three.controls.update();

    // Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xe9edf7, 0.95);
    hemi.position.set(0, 2, 0);
    three.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(2.2, 2.8, 3.2);
    three.scene.add(key);

    const fill = new THREE.DirectionalLight(0x86a3ff, 0.35);
    fill.position.set(-2.6, 1.4, -2.0);
    three.scene.add(fill);

    const rim = new THREE.PointLight(0x7c5cff, 0.22, 14);
    rim.position.set(-2.6, 1.2, -2.1);
    three.scene.add(rim);

    // Ground
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(1.7, 48),
      new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.95, metalness: 0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    three.scene.add(floor);

    // Avatar
    three.avatar = new THREE.Group();
    three.scene.add(three.avatar);

    // Skin
    three.mats.skin = new THREE.MeshStandardMaterial({ color: 0xd9a37f, roughness: 0.65, metalness: 0 });

    const headRadius = 0.28;
    const head = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 48, 28), three.mats.skin);
    head.position.set(0, 1.45, 0);
    three.avatar.add(head);
    three.meshes.head = head;
    three.meshes.headRadius = headRadius;

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.14, 24), three.mats.skin);
    neck.position.set(0, 1.36, 0);
    three.avatar.add(neck);

    // Hair (separate mesh, easy to recolor/resize)
    three.mats.hair = new THREE.MeshStandardMaterial({
      color: ui.hairColor.value || "#2b1b14",
      roughness: 0.45,
      metalness: 0.02,
    });

    const hairHeight = getHairHeight(ui.hairLength.value);
    const hairGeo = new THREE.CylinderGeometry(three.meshes.hairBaseRadius, three.meshes.hairBaseRadius * 0.86, hairHeight, 22, 1);
    const hair = new THREE.Mesh(hairGeo, three.mats.hair);
    hair.position.set(0, three.meshes.hairAnchorY + hairHeight / 2, 0);
    three.avatar.add(hair);
    three.meshes.hair = hair;

    // Shirt (torso)
    three.mats.shirt = new THREE.MeshStandardMaterial({ color: 0x7c5cff, roughness: 0.85, metalness: 0 });
    const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.29, 0.58, 34, 1), three.mats.shirt);
    shirt.position.set(0, 0.98, 0);
    three.avatar.add(shirt);
    three.meshes.shirt = shirt;

    // Collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.07, 28), three.mats.shirt);
    collar.position.set(0, 1.25, 0);
    three.avatar.add(collar);

    // Arms (sleeves)
    const armHeight = 0.42;
    const armGeo = new THREE.CylinderGeometry(0.07, 0.06, armHeight, 24, 1);

    const leftArm = new THREE.Mesh(armGeo, three.mats.shirt);
    leftArm.position.set(-0.42, 0.95, 0.03);
    three.avatar.add(leftArm);

    const rightArm = leftArm.clone();
    rightArm.position.x = 0.42;
    three.avatar.add(rightArm);

    // Hands
    const handGeo = new THREE.SphereGeometry(0.06, 18, 12);
    const leftHand = new THREE.Mesh(handGeo, three.mats.skin);
    leftHand.position.set(-0.42, 0.74, 0.03);
    three.avatar.add(leftHand);

    const rightHand = leftHand.clone();
    rightHand.position.x = 0.42;
    three.avatar.add(rightHand);

    // Pants (hips + legs)
    three.mats.pants = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.88, metalness: 0 });

    const hip = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.18, 30, 1), three.mats.pants);
    hip.position.set(0, 0.62, 0);
    three.avatar.add(hip);

    const legHeight = 0.56;
    const legGeo = new THREE.CylinderGeometry(0.115, 0.105, legHeight, 30, 1);

    const leftLeg = new THREE.Mesh(legGeo, three.mats.pants);
    leftLeg.position.set(-0.19, 0.30, 0.03);
    three.avatar.add(leftLeg);

    const rightLeg = leftLeg.clone();
    rightLeg.position.x = 0.19;
    three.avatar.add(rightLeg);

    three.meshes.legs = [leftLeg, rightLeg];

    // Outer (jacket)
    three.mats.outer = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7, metalness: 0 });

    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.33, 0.64, 36, 1), three.mats.outer);
    outer.position.set(0, 0.99, 0.06);
    three.avatar.add(outer);
    three.meshes.outer = outer;

    const outerArmGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.44, 26, 1);
    const leftOuterArm = new THREE.Mesh(outerArmGeo, three.mats.outer);
    leftOuterArm.position.set(-0.44, 0.95, 0.06);
    three.avatar.add(leftOuterArm);

    const rightOuterArm = leftOuterArm.clone();
    rightOuterArm.position.x = 0.44;
    three.avatar.add(rightOuterArm);

    // Shoes (two)
    three.mats.shoes = new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.72, metalness: 0 });
    const shoeGeo = new THREE.BoxGeometry(0.20, 0.09, 0.44);
    const leftShoe = new THREE.Mesh(shoeGeo, three.mats.shoes);
    leftShoe.position.set(-0.20, 0.055, 0.10);
    three.avatar.add(leftShoe);

    const rightShoe = leftShoe.clone();
    rightShoe.position.x = 0.20;
    three.avatar.add(rightShoe);

    three.meshes.shoes = [leftShoe, rightShoe];

    // Slight tilt for “home stylist” feel
    three.avatar.rotation.y = 0.14;

    window.addEventListener("resize", () => {
      const w = ui.threeContainer.clientWidth;
      const h = ui.threeContainer.clientHeight;
      three.camera.aspect = w / h;
      three.camera.updateProjectionMatrix();
      three.renderer.setSize(w, h);
    });

    function animate() {
      requestAnimationFrame(animate);
      three.controls.update();
      three.renderer.render(three.scene, three.camera);
    }
    animate();

    three.initialized = true;
  }

  function applyBodySize() {
    const p = getSizePreset();
    three.avatar.scale.set(p.scale.x, p.scale.y, p.scale.z);
    // Nебольшая коррекция камеры-целевой точки, чтобы “не уплывала” голова
    if (three.controls) {
      const yTarget = ui.bodySize.value === "S" ? 1.30 : ui.bodySize.value === "XXXL" ? 1.44 : 1.38;
      three.controls.target.set(0, yTarget, 0);
      three.controls.update();
    }
  }

  function applyHair() {
    if (!three.meshes.hair) return;
    // Пересоздаём геометрию, чтобы изменилась длина
    const length = ui.hairLength.value;
    const height = getHairHeight(length);
    const oldHair = three.meshes.hair;
    const baseRadius = three.meshes.hairBaseRadius ?? 0.215;
    const geo = new THREE.CylinderGeometry(baseRadius, baseRadius * 0.86, height, 22, 1);
    oldHair.geometry?.dispose?.();
    oldHair.geometry = geo;

    three.mats.hair.color.set(ui.hairColor.value || "#2b1b14");
    oldHair.position.y = (three.meshes.hairAnchorY ?? 1.62) + height / 2;
  }

  function applyOutfitTo3D(outfit) {
    if (!three.initialized) initThree();

    applyBodySize();
    applyHair();

    // Перекрашиваем “верх/низ/верхняя вещь/обувь”
    const p = outfit.palette;

    const topTex = makeStripeTexture({
      base: p.top,
      accent: p.accent,
      type: outfit.pattern === "stripes" ? "stripes" : "checkish",
    });
    const pantsTex = makeStripeTexture({
      base: p.bottom,
      accent: p.accent,
      type: outfit.pattern === "speckle" ? "speckle" : "stripes",
    });
    const outerBaseColor = outfit.styleTag === "mono" ? mixHex(p.outer, p.bottom, 0.35) : p.outer;
    const outerTex = makeStripeTexture({
      base: outerBaseColor,
      accent: p.accent,
      type: "stripes",
    });

    // Текстуры + bump (фактура)
    three.mats.shirt.color.set(p.top);
    three.mats.shirt.map = topTex.map;
    three.mats.shirt.bumpMap = topTex.bump;
    three.mats.shirt.bumpScale = 0.22;
    three.mats.shirt.needsUpdate = true;

    three.mats.pants.color.set(p.bottom);
    three.mats.pants.map = pantsTex.map;
    three.mats.pants.bumpMap = pantsTex.bump;
    three.mats.pants.bumpScale = 0.2;
    three.mats.pants.needsUpdate = true;

    three.mats.outer.color.set(outerBaseColor);
    three.mats.outer.map = outerTex.map;
    three.mats.outer.bumpMap = outerTex.bump;
    three.mats.outer.bumpScale = 0.18;
    three.mats.outer.needsUpdate = true;

    three.mats.shoes.color.set(p.shoes);
    three.mats.shoes.map = null;

    // Лёгкая вариативность силуэта жакета в монохроме
    if (outfit.styleTag === "mono" && three.meshes.outer) {
      three.meshes.outer.scale.set(0.99, 0.98, 1);
    } else if (three.meshes.outer) {
      three.meshes.outer.scale.set(1, 1, 1);
    }
  }

  function applySelectedOutfit() {
    if (!state.outfits.length) return;
    const v = state.outfits[state.selectedIndex];
    renderRecommendations(v);
    applyOutfitTo3D(v);
    // Подсказка по палитре
    ui.palettePill.hidden = !state.photoAvgHex;
  }

  // -------------------- Photo palette --------------------
  function computeAverageColorHexFromImage(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve(null);
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const size = 48;
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, size, size);
            const data = ctx.getImageData(0, 0, size, size).data;

            let r = 0;
            let g = 0;
            let b = 0;
            let count = 0;

            // Берём среднее, исключая полностью белые/прозрачные пиксели
            for (let i = 0; i < data.length; i += 4) {
              const a = data[i + 3];
              if (a < 40) continue;
              const pr = data[i];
              const pg = data[i + 1];
              const pb = data[i + 2];
              // отсекаем “почти белое”
              if (pr > 240 && pg > 240 && pb > 240) continue;
              r += pr;
              g += pg;
              b += pb;
              count++;
            }

            if (!count) return resolve(null);
            resolve(rgbToHex(r / count, g / count, b / count));
          } catch {
            resolve(null);
          }
        };
        img.onerror = () => resolve(null);
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderPhotoPreview(file) {
    const url = URL.createObjectURL(file);
    ui.photoPreviewBox.innerHTML = "";

    const img = document.createElement("img");
    img.src = url;
    img.alt = "Фото одежды";
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";
    img.style.display = "block";

    ui.photoPreviewBox.appendChild(img);
    ui.photoPreviewMeta.textContent = file.name;
  }

  // -------------------- Wire up --------------------
  ui.generateBtn.addEventListener("click", async () => {
    const desc = ui.description.value || "";
    setStatus("Генерирую варианты…");

    const outfits = generateOutfits({ description: desc, photoAvgHex: state.photoAvgHex });
    state.outfits = outfits;
    state.selectedIndex = 0;
    renderOutfits();

    setStatus("Готово. Выберите вариант слева.");
  });

  ui.resetViewBtn.addEventListener("click", () => {
    if (!three.initialized) return;
    three.controls.reset();
    three.controls.target.set(0, 1.38, 0);
    three.camera.position.set(0, 1.45, 3.15);
    three.controls.update();
  });

  ui.bodySize.addEventListener("change", () => {
    if (!state.outfits.length) return;
    applyBodySize();
    // Чтобы сохранить покраску
    const v = state.outfits[state.selectedIndex];
    applyOutfitTo3D(v);
  });

  ui.hairLength.addEventListener("change", () => {
    if (!three.initialized) return;
    applyHair();
  });
  ui.hairColor.addEventListener("input", () => {
    if (!three.initialized) return;
    applyHair();
  });

  ui.photoInput.addEventListener("change", async () => {
    const file = ui.photoInput.files && ui.photoInput.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    ui.palettePill.hidden = true;
    ui.photoPreviewMeta.textContent = "Считаю палитру…";

    renderPhotoPreview(file);
    state.photoAvgHex = await computeAverageColorHexFromImage(file);

    if (state.photoAvgHex) {
      ui.palettePill.hidden = false;
      ui.palettePill.textContent = `Палитра: ${state.photoAvgHex}`;
      setStatus(`Палитра из фото: ${state.photoAvgHex}. Нажмите “Сгенерировать”.`);
    } else {
      setStatus("Не удалось извлечь палитру из фото. Попробуйте другое изображение.");
    }
  });

  // -------------------- Boot --------------------
  function bootDefault() {
    setStatus("Инициализация 3D…");
    initThree();
    applyBodySize();
    applyHair();
    const defaultDesc =
      "Домашний личный стилист. Хочу простой уютный образ: спокойные цвета, комфорт, аккуратный верх и удобная обувь.";
    ui.description.value = defaultDesc;
    state.photoAvgHex = null;
    state.outfits = generateOutfits({ description: defaultDesc, photoAvgHex: null });
    state.selectedIndex = 0;
    renderOutfits();
    setStatus("Готово. Выберите лук и настройте фигуру/волосы.");
  }

  // Исправление ссылок на DOM-поля после того как мы перезаписываем ui.recommendations в renderRecommendations
  function fixRecommendationDomPointer() {
    const maybe = document.getElementById("recommendations");
    if (maybe) ui.recommendations = maybe;
  }

  // Запускаем с небольшой задержкой, чтобы размеры контейнера точно были доступны
  window.addEventListener("load", () => {
    setTimeout(bootDefault, 80);
  });

  // Экспорт не нужен
})();

