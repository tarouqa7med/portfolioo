(function (global) {
  'use strict';

  const THEMES = {
    dark: {
      '--swap-tile': 'linear-gradient(180deg, #3a3644 0%, #27242f 100%)',
      '--swap-tile-edge': 'rgba(255, 255, 255, 0.07)',
      '--swap-tile-highlight': 'rgba(255, 255, 255, 0.12)',
      '--swap-shadow': '0 30px 60px -24px rgba(0, 0, 0, 0.8), 0 10px 24px -12px rgba(0, 0, 0, 0.55)',
      '--swap-media-edge': 'rgba(255, 255, 255, 0.06)',
      '--swap-ink': '#f4f4f5',
      '--swap-badge': 'rgba(255, 255, 255, 0.08)',
      '--swap-shade': '#100e15'
    },
    light: {
      '--swap-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f6f8 100%)',
      '--swap-tile-edge': 'rgba(24, 24, 27, 0.08)',
      '--swap-tile-highlight': 'rgba(255, 255, 255, 1)',
      '--swap-shadow': '0 30px 60px -28px rgba(24, 24, 27, 0.35), 0 10px 24px -14px rgba(24, 24, 27, 0.2)',
      '--swap-media-edge': 'rgba(24, 24, 27, 0.06)',
      '--swap-ink': '#27272a',
      '--swap-badge': 'rgba(24, 24, 27, 0.05)',
      '--swap-shade': '#ffffff'
    }
  };

  const ICONS = {
    sunset:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>',
    beach:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 21H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="M22 10a3 3 0 0 0-3-3h-2.207a5.502 5.502 0 0 0-10.702.5"/></svg>',
    bridge:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18V6"/><path d="M20 18V6"/><path d="M2 14h20"/><path d="M4 9c4 0 4 5 8 5s4-5 8-5"/><path d="M8 14v4"/><path d="M16 14v4"/></svg>',
    cloud:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>'
  };

  const DEFAULT_ITEMS = [
    {
      title: 'Golden hour',
      image: 'https://images.unsplash.com/photo-1514519334989-3d5c8b1a9f91?w=900&q=80&auto=format&fit=crop',
      icon: ICONS.sunset
    },
    {
      title: 'Black beach',
      image: 'https://images.unsplash.com/photo-1511300636408-a63a89df3482?w=900&q=80&auto=format&fit=crop',
      icon: ICONS.beach
    },
    {
      title: 'Steel arches',
      image: 'https://images.unsplash.com/photo-1520930528075-4ea5ead759f5?w=900&q=80&auto=format&fit=crop',
      icon: ICONS.bridge
    },
    {
      title: 'Pink drift',
      image: 'https://images.unsplash.com/photo-1778849097774-0ab2a873a858?w=900&q=80&auto=format&fit=crop',
      icon: ICONS.cloud
    }
  ];

  const PERSPECTIVE = 900;
  const TAU = Math.PI * 2;
  const STEP = 1 / 240;
  const PAD = 32;
  const AXES = ['x', 'y', 'z', 'r', 'p'];
  const DOWN = { x: 0, y: 1 };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function stackBounds({
    width,
    height,
    cardDistance,
    verticalDistance,
    depth,
    skewAmount,
    visible,
    hoverSpread
  }) {
    const slope = Math.tan((skewAmount * Math.PI) / 180);
    const spread = 1 + Math.max(0, hoverSpread);
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (let i = 0; i < visible; i++) {
      const scale = PERSPECTIVE / (PERSPECTIVE + i * depth);
      for (const u of [-width / 2, width / 2]) {
        for (const v of [-height / 2, height / 2]) {
          const x = (i * cardDistance * spread + u) * scale;
          const y = (-i * verticalDistance * spread + v + u * slope) * scale;
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
      }
    }

    return {
      width: Math.ceil(maxX - minX + PAD * 2),
      height: Math.ceil(maxY - minY + PAD * 2),
      originX: PAD - minX,
      originY: PAD - minY
    };
  }

  class CardSwap {
    constructor(target, options = {}) {
      this.root = typeof target === 'string' ? document.querySelector(target) : target;
      if (!this.root) {
        throw new Error('CardSwap: target container element not found.');
      }

      this.options = {
        items: options.items || null,
        width: options.width ?? 460,
        height: options.height ?? 340,
        cardDistance: options.cardDistance ?? 60,
        verticalDistance: options.verticalDistance ?? 70,
        depth: options.depth ?? 90,
        skewAmount: options.skewAmount ?? 6,
        visibleCards: options.visibleCards ?? 4,
        delay: options.delay ?? 4000,
        autoplay: options.autoplay ?? true,
        pauseOnHover: options.pauseOnHover ?? true,
        draggable: options.draggable ?? true,
        speed: options.speed ?? 1,
        bounce: options.bounce ?? 0.35,
        parallax: options.parallax ?? 0.5,
        hoverSpread: options.hoverSpread ?? 0.12,
        dim: options.dim ?? 0.5,
        cardRadius: options.cardRadius ?? 18,
        intro: options.intro ?? true,
        theme: options.theme ?? 'dark',
        onCardClick: options.onCardClick || null,
        onChange: options.onChange || null,
        className: options.className || ''
      };

      this._buildDOM();
      this._initEngine();
    }

    _buildDOM() {
      const existingCards = Array.from(this.root.querySelectorAll(':scope > .card-swap-card'));
      this.root.innerHTML = '';

      this.root.classList.add('card-swap');
      if (this.options.className) {
        this.options.className
          .split(/\s+/)
          .filter(Boolean)
          .forEach((cls) => this.root.classList.add(cls));
      }

      this.root.tabIndex = 0;
      this.root.setAttribute('role', 'region');
      this.root.setAttribute('aria-roledescription', 'carousel');
      this.root.setAttribute('aria-label', 'Card stack');

      const sizer = document.createElement('div');
      sizer.className = 'card-swap-sizer';
      sizer.setAttribute('aria-hidden', 'true');
      sizer.appendChild(document.createElement('span'));

      this.stage = document.createElement('div');
      this.stage.className = 'card-swap-stage';

      this.slotEls = [];
      this.shadeEls = [];

      let cardNodes = [];
      if (existingCards.length > 0) {
        cardNodes = existingCards.map((cardEl) => {
          if (!cardEl.querySelector('.card-swap-card-rim')) {
            const rim = document.createElement('span');
            rim.className = 'card-swap-card-rim';
            rim.setAttribute('aria-hidden', 'true');
            cardEl.appendChild(rim);
          }
          return cardEl;
        });
      } else {
        const itemsList =
          Array.isArray(this.options.items) && this.options.items.length > 0
            ? this.options.items
            : DEFAULT_ITEMS;

        cardNodes = itemsList.map((item) => this._createItemCard(item));
      }

      cardNodes.forEach((cardEl, index) => {
        const slot = document.createElement('div');
        slot.className = 'card-swap-slot';
        slot.setAttribute('data-swap-index', String(index));

        const shade = document.createElement('span');
        shade.className = 'card-swap-shade';
        shade.setAttribute('aria-hidden', 'true');

        slot.appendChild(cardEl);
        slot.appendChild(shade);
        this.stage.appendChild(slot);

        this.slotEls.push(slot);
        this.shadeEls.push(shade);
      });

      this.root.appendChild(sizer);
      this.root.appendChild(this.stage);

      this.count = cardNodes.length;
      this._syncSettings();
    }

    _createItemCard(item) {
      const card = document.createElement('div');
      card.className = 'card-swap-card';

      const itemWrap = document.createElement('div');
      itemWrap.className = 'card-swap-item';

      if (item.icon || item.title) {
        const head = document.createElement('div');
        head.className = 'card-swap-head';

        if (item.icon) {
          const iconSpan = document.createElement('span');
          iconSpan.className = 'card-swap-icon';
          if (typeof item.icon === 'string') {
            iconSpan.innerHTML = item.icon;
          } else if (item.icon instanceof Node) {
            iconSpan.appendChild(item.icon);
          }
          head.appendChild(iconSpan);
        }

        if (item.title) {
          const titleSpan = document.createElement('span');
          titleSpan.className = 'card-swap-title';
          titleSpan.textContent = item.title;
          head.appendChild(titleSpan);
        }

        itemWrap.appendChild(head);
      }

      if (item.image) {
        const media = document.createElement('div');
        media.className = 'card-swap-media';

        const img = document.createElement('img');
        img.src = item.image;
        img.alt = item.alt ?? item.title ?? '';
        img.draggable = false;

        media.appendChild(img);
        itemWrap.appendChild(media);
      }

      const rim = document.createElement('span');
      rim.className = 'card-swap-card-rim';
      rim.setAttribute('aria-hidden', 'true');

      card.appendChild(itemWrap);
      card.appendChild(rim);
      return card;
    }

    _syncSettings() {
      const o = this.options;
      const cardWidth = Math.max(40, Number(o.width) || 460);
      const cardHeight = Math.max(40, Number(o.height) || 340);
      const visible = clamp(Math.round(o.visibleCards), 1, Math.max(1, this.count));

      const bounds = stackBounds({
        width: cardWidth,
        height: cardHeight,
        cardDistance: o.cardDistance,
        verticalDistance: o.verticalDistance,
        depth: Math.max(0, o.depth),
        skewAmount: o.skewAmount,
        visible,
        hoverSpread: o.hoverSpread
      });

      this.settings = {
        width: cardWidth,
        height: cardHeight,
        dx: o.cardDistance,
        dy: o.verticalDistance,
        dz: Math.max(0, o.depth),
        skew: o.skewAmount,
        visible,
        delay: o.delay,
        autoplay: o.autoplay,
        pauseOnHover: o.pauseOnHover,
        draggable: o.draggable,
        speed: clamp(o.speed, 0.1, 4),
        bounce: clamp(o.bounce, 0, 1),
        parallax: clamp(o.parallax, 0, 1),
        hoverSpread: Math.max(0, o.hoverSpread),
        dim: clamp(o.dim, 0, 1),
        bounds,
        onCardClick: o.onCardClick,
        onChange: o.onChange
      };

      const themeVars = THEMES[o.theme] ?? THEMES.dark;
      Object.entries(themeVars).forEach(([prop, val]) => {
        this.root.style.setProperty(prop, val);
      });

      this.root.style.setProperty('--swap-w', `${cardWidth}px`);
      this.root.style.setProperty('--swap-h', `${cardHeight}px`);
      this.root.style.setProperty('--swap-ox', `${bounds.originX}px`);
      this.root.style.setProperty('--swap-oy', `${bounds.originY}px`);
      this.root.style.setProperty('--swap-stage-w', `${bounds.width}px`);
      this.root.style.setProperty('--swap-stage-h', `${bounds.height}px`);
      this.root.style.setProperty('--swap-ratio', `${bounds.width} / ${bounds.height}`);
      this.root.style.setProperty('--swap-radius', `${Math.max(0, o.cardRadius)}px`);
    }

    _initEngine() {
      if (!this.count) return;

      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      const now = performance.now();
      const s0 = this.settings;

      const deck = Array.from({ length: this.count }, (_, index) => ({
        el: this.slotEls[index],
        shade: this.shadeEls[index],
        index,
        pos: index,
        from: index,
        hold: 0,
        nudge: 0,
        phase: 'rest',
        dir: { x: 0, y: 1 },
        tilt: 0,
        top: 0,
        under: false,
        x: 0,
        y: 0,
        z: 0,
        r: 0,
        p: 0,
        v: { x: 0, y: 0, z: 0, r: 0, p: 0 }
      }));

      const state = {
        order: deck.map((card) => card.index),
        raf: 0,
        last: 0,
        timer: 0,
        queue: [],
        layers: 0,
        scale: 1,
        hovered: false,
        overCard: false,
        inView: true,
        drag: null,
        spread: 0,
        spreadV: 0,
        px: 0,
        py: 0,
        pvx: 0,
        pvy: 0,
        tx: 0,
        ty: 0,
        dragged: false
      };

      const slot = (position, s) => {
        const q = Math.min(position, s.visible);
        const spread = 1 + state.spread;
        return { x: q * s.dx * spread, y: -q * s.dy * spread, z: -q * s.dz, r: 0, p: q };
      };

      const clearance = (s, dir) => Math.abs(dir.x) * s.width + Math.abs(dir.y) * s.height + 12;

      const targetOf = (card, s, time) => {
        if (card.phase === 'exit') {
          const base = slot(0, s);
          const reach = clearance(s, card.dir) * 1.3;
          return { x: base.x + card.dir.x * reach, y: base.y + card.dir.y * reach, z: base.z, r: card.tilt, p: 0 };
        }
        if (card.phase === 'enter') {
          const base = slot(0, s);
          return { x: base.x, y: base.y + clearance(s, DOWN) * 1.3, z: base.z, r: 0, p: card.p };
        }
        const position = (time < card.hold ? card.from : card.pos) + card.nudge;
        return slot(Math.max(0, position), s);
      };

      const layerOf = (card) => {
        if (card.top) return 1000 + card.top;
        if (card.under) return 1;
        return 10 + (this.count - card.pos) * 2;
      };

      const write = (card, s) => {
        const { el, shade } = card;
        if (!el) return;
        el.style.transform = `translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, ${card.z.toFixed(2)}px) rotate(${card.r.toFixed(3)}deg) skewY(${s.skew}deg)`;
        el.style.zIndex = String(layerOf(card));
        const fade = clamp(s.visible - card.p, 0, 1);
        el.style.opacity = fade < 1 ? fade.toFixed(3) : '';
        el.style.visibility = fade <= 0.001 ? 'hidden' : '';
        if (shade) {
          const depthT = clamp(card.p / Math.max(1, s.visible - 1), 0, 1);
          shade.style.opacity = (s.dim * 0.62 * depthT).toFixed(3);
        }
        el.style.cursor = card.phase === 'drag' ? 'grabbing' : card.pos > 0 ? 'pointer' : s.draggable ? 'grab' : '';
        if (card.pos === 0) el.setAttribute('data-front', '');
        else el.removeAttribute('data-front');
      };

      const writeStage = (s) => {
        const ox = s.bounds.originX + state.px;
        const oy = s.bounds.originY + state.py;
        this.stage.style.perspectiveOrigin = `${ox.toFixed(2)}px ${oy.toFixed(2)}px`;
      };

      const integrate = (card, target, omega, zeta, dt) => {
        const k = omega * omega;
        const d = 2 * zeta * omega;
        const steps = Math.max(1, Math.ceil(dt / STEP));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          for (const axis of AXES) {
            const velocity = card.v[axis] + (k * (target[axis] - card[axis]) - d * card.v[axis]) * h;
            card.v[axis] = velocity;
            card[axis] += velocity * h;
          }
        }
      };

      const scalar = (value, velocity, target, omega, zeta, dt) => {
        const k = omega * omega;
        const d = 2 * zeta * omega;
        const steps = Math.max(1, Math.ceil(dt / STEP));
        const h = dt / steps;
        let x = value;
        let v = velocity;
        for (let i = 0; i < steps; i++) {
          v += (k * (target - x) - d * v) * h;
          x += v * h;
        }
        return [x, v];
      };

      const frame = (time) => {
        state.raf = 0;
        const s = this.settings;
        const dt = state.last ? Math.min(0.05, (time - state.last) / 1000) : 1 / 60;
        state.last = time;
        const speed = s.speed;
        const restOmega = TAU * 1.7 * speed;
        const restZeta = reduce ? 1 : 1 - 0.72 * s.bounce;
        const exitOmega = TAU * 1.9 * speed;
        let busy = false;

        const spreadTarget = state.hovered && !reduce ? s.hoverSpread : 0;
        [state.spread, state.spreadV] = scalar(state.spread, state.spreadV, spreadTarget, TAU * 1.4, 0.9, dt);
        [state.px, state.pvx] = scalar(state.px, state.pvx, reduce ? 0 : state.tx, TAU * 1.1, 1, dt);
        [state.py, state.pvy] = scalar(state.py, state.pvy, reduce ? 0 : state.ty, TAU * 1.1, 1, dt);

        if (
          Math.abs(state.spread - spreadTarget) > 0.0005 ||
          Math.abs(state.spreadV) > 0.0005 ||
          Math.abs(state.px - state.tx) > 0.05 ||
          Math.abs(state.py - state.ty) > 0.05 ||
          Math.abs(state.pvx) + Math.abs(state.pvy) > 0.05
        ) {
          busy = true;
        }
        writeStage(s);

        for (const card of deck) {
          if (card.phase === 'drag') {
            busy = true;
            write(card, s);
            continue;
          }
          const target = targetOf(card, s, time);
          const moving = card.phase === 'exit' || card.phase === 'enter';
          integrate(card, target, moving ? exitOmega : restOmega, moving ? 1 : restZeta, dt);
          if (card.phase === 'exit') {
            const base = slot(0, s);
            const travelled = (card.x - base.x) * card.dir.x + (card.y - base.y) * card.dir.y;
            if (travelled >= clearance(s, card.dir)) {
              card.phase = 'rest';
              card.top = 0;
              card.hold = 0;
            }
          } else if (card.phase === 'enter') {
            const base = slot(0, s);
            if (card.y - base.y >= clearance(s, DOWN)) {
              card.phase = 'rest';
              card.under = false;
              card.hold = 0;
            }
          }
          if (card.hold > time || card.phase !== 'rest') busy = true;
          for (const axis of AXES) {
            const limit = axis === 'p' ? 0.001 : 0.02;
            if (Math.abs(target[axis] - card[axis]) > limit || Math.abs(card.v[axis]) > limit) busy = true;
          }
          write(card, s);
        }

        if (busy) {
          state.raf = requestAnimationFrame(frame);
        } else {
          state.last = 0;
          for (const card of deck) {
            if (card.top && card.phase === 'rest') card.top = 0;
          }
        }
      };

      const wake = () => {
        if (!state.raf) state.raf = requestAnimationFrame(frame);
      };

      const paused = () => {
        const s = this.settings;
        return (
          !s.autoplay ||
          this.count < 2 ||
          (s.pauseOnHover && state.overCard) ||
          state.drag ||
          !state.inView ||
          document.visibilityState === 'hidden'
        );
      };

      const schedule = () => {
        clearTimeout(state.timer);
        state.timer = 0;
        if (paused()) return;
        state.timer = window.setTimeout(() => {
          state.timer = 0;
          shift(1);
        }, Math.max(400, this.settings.delay));
      };

      const settleOrder = (time, stagger) => {
        state.order.forEach((index, position) => {
          const card = deck[index];
          if (card.pos === position) return;
          card.from = card.pos;
          card.pos = position;
          card.hold = time + Math.max(0, position) * stagger;
        });
      };

      const shift = (direction, options = {}) => {
        if (this.count < 2) return;
        const s = this.settings;
        const time = performance.now();
        const stagger = 0.05 / s.speed;
        if (direction > 0) {
          const front = deck[state.order[0]];
          state.order = [...state.order.slice(1), front.index];
          settleOrder(time, stagger * 1000);
          front.phase = 'exit';
          front.dir = options.dir ?? DOWN;
          front.tilt = options.tilt ?? 0;
          front.top = ++state.layers;
          front.under = false;
          front.nudge = 0;
          front.hold = 0;
          if (options.velocity) {
            front.v.x = options.velocity.x;
            front.v.y = options.velocity.y;
          }
        } else {
          const back = deck[state.order[this.count - 1]];
          state.order = [back.index, ...state.order.slice(0, this.count - 1)];
          settleOrder(time, stagger * 1000);
          back.phase = 'enter';
          back.top = 0;
          back.under = true;
          back.nudge = 0;
          back.hold = 0;
        }
        deck.forEach((card) => {
          if (card.phase === 'rest') card.nudge = 0;
        });
        s.onChange?.(state.order[0]);
        wake();
        schedule();
      };

      const goTo = (position) => {
        state.queue.forEach(clearTimeout);
        state.queue = [];
        const gap = 110 / this.settings.speed;
        for (let i = 0; i < position; i++) {
          state.queue.push(window.setTimeout(() => shift(1), i * gap));
        }
      };

      const fit = () => {
        const s = this.settings;
        const w = this.root.clientWidth;
        const h = this.root.clientHeight;
        const scale = Math.min(1, w / s.bounds.width, h > 0 ? h / s.bounds.height : 1);
        state.scale = scale > 0 ? scale : 1;
        this.stage.style.transform = `translate(-50%, -50%) scale(${state.scale.toFixed(4)})`;
      };

      const local = (event) => {
        const box = this.root.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top, w: box.width, h: box.height };
      };

      const onMove = (event) => {
        const s = this.settings;
        if (event.pointerType !== 'touch') {
          const point = local(event);
          const nx = clamp((point.x / Math.max(1, point.w)) * 2 - 1, -1, 1);
          const ny = clamp((point.y / Math.max(1, point.h)) * 2 - 1, -1, 1);
          state.tx = nx * s.parallax * 0.35 * s.bounds.width;
          state.ty = ny * s.parallax * 0.35 * s.bounds.height;
          state.hovered = true;
          const overCard = Boolean(event.target?.closest?.('[data-swap-index]'));
          if (overCard !== state.overCard) {
            state.overCard = overCard;
            schedule();
          }
          wake();
        }
        const drag = state.drag;
        if (!drag || drag.id !== event.pointerId) return;
        const dx = (event.clientX - drag.startX) / state.scale;
        const dy = (event.clientY - drag.startY) / state.scale;
        if (!drag.active) {
          if (Math.hypot(dx, dy) < 5) return;
          drag.active = true;
          state.dragged = true;
          const card = deck[drag.index];
          card.phase = 'drag';
          card.v = { x: 0, y: 0, z: 0, r: 0, p: 0 };
          this.root.setPointerCapture?.(event.pointerId);
          this.root.style.cursor = 'grabbing';
        }
        const card = deck[drag.index];
        const base = slot(0, s);
        card.x = base.x + dx;
        card.y = base.y + dy;
        card.z = base.z;
        card.r = clamp(dx * 0.035, -9, 9);
        card.p = 0;
        const time = performance.now();
        drag.samples.push({ x: card.x, y: card.y, t: time });
        while (drag.samples.length > 2 && time - drag.samples[0].t > 90) drag.samples.shift();
        const progress = clamp(Math.hypot(dx, dy) / (Math.min(s.width, s.height) * 0.3), 0, 1);
        const next = deck[state.order[1]];
        if (next && next.phase === 'rest') next.nudge = -0.22 * progress;
        wake();
      };

      const onLeave = (event) => {
        if (event.pointerType === 'touch') return;
        if (state.drag?.active) return;
        state.hovered = false;
        state.overCard = false;
        state.tx = 0;
        state.ty = 0;
        schedule();
        wake();
      };

      const onDown = (event) => {
        const s = this.settings;
        state.dragged = false;
        if (!s.draggable || event.button > 0 || this.count < 2) return;
        const target = event.target?.closest?.('[data-swap-index]');
        if (!target || !this.root.contains(target)) return;
        const index = Number(target.getAttribute('data-swap-index'));
        if (index !== state.order[0] || deck[index].phase !== 'rest') return;
        state.drag = {
          id: event.pointerId,
          index,
          startX: event.clientX,
          startY: event.clientY,
          active: false,
          samples: []
        };
        schedule();
      };

      const onUp = (event) => {
        const drag = state.drag;
        if (!drag || drag.id !== event.pointerId) return;
        state.drag = null;
        this.root.style.cursor = '';
        if (!drag.active) {
          schedule();
          return;
        }
        this.root.releasePointerCapture?.(event.pointerId);
        const s = this.settings;
        const card = deck[drag.index];
        const base = slot(0, s);
        const first = drag.samples[0];
        const lastSample = drag.samples[drag.samples.length - 1];
        const span = first && lastSample ? Math.max(0.016, (lastSample.t - first.t) / 1000) : 1;
        const velocity =
          first && lastSample && lastSample !== first
            ? { x: (lastSample.x - first.x) / span, y: (lastSample.y - first.y) / span }
            : { x: 0, y: 0 };
        const offset = { x: card.x - base.x, y: card.y - base.y };
        const distance = Math.hypot(offset.x, offset.y);
        const fling = Math.hypot(velocity.x, velocity.y);
        const next = deck[state.order[1]];
        if (next) next.nudge = 0;
        if (event.type !== 'pointercancel' && (distance > Math.min(s.width, s.height) * 0.3 || fling > 700)) {
          const aim = { x: offset.x + velocity.x * 0.12, y: offset.y + velocity.y * 0.12 };
          const length = Math.hypot(aim.x, aim.y) || 1;
          card.phase = 'rest';
          shift(1, {
            dir: { x: aim.x / length, y: aim.y / length },
            tilt: card.r,
            velocity
          });
        } else {
          card.phase = 'rest';
          card.v.x = velocity.x;
          card.v.y = velocity.y;
          wake();
          schedule();
        }
      };

      const onClick = (event) => {
        if (state.dragged) {
          state.dragged = false;
          return;
        }
        const target = event.target?.closest?.('[data-swap-index]');
        if (!target || !this.root.contains(target)) return;
        const index = Number(target.getAttribute('data-swap-index'));
        this.settings.onCardClick?.(index);
        const position = state.order.indexOf(index);
        if (position > 0) goTo(position);
      };

      const onKeyDown = (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          shift(1);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          shift(-1);
        }
      };

      const onVisibility = () => schedule();

      if (this.options.intro && !reduce) {
        deck.forEach((card) => {
          card.from = 0;
          card.hold = now + (card.pos * 70) / s0.speed;
        });
        this.stage.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
      } else {
        deck.forEach((card) => {
          Object.assign(card, slot(card.pos, s0));
        });
      }

      fit();
      writeStage(s0);
      deck.forEach((card) => write(card, s0));
      wake();

      const resizeObserver = new ResizeObserver(fit);
      resizeObserver.observe(this.root);

      const intersectionObserver = new IntersectionObserver((entries) => {
        state.inView = entries[entries.length - 1]?.isIntersecting ?? true;
        schedule();
      });
      intersectionObserver.observe(this.root);

      this.root.addEventListener('pointermove', onMove);
      this.root.addEventListener('pointerleave', onLeave);
      this.root.addEventListener('pointerdown', onDown);
      this.root.addEventListener('pointerup', onUp);
      this.root.addEventListener('pointercancel', onUp);
      this.root.addEventListener('click', onClick);
      this.root.addEventListener('keydown', onKeyDown);
      document.addEventListener('visibilitychange', onVisibility);
      schedule();

      this._api = {
        next: () => shift(1),
        prev: () => shift(-1),
        refresh: () => {
          this._syncSettings();
          fit();
          wake();
          schedule();
        },
        destroy: () => {
          cancelAnimationFrame(state.raf);
          clearTimeout(state.timer);
          state.queue.forEach(clearTimeout);
          resizeObserver.disconnect();
          intersectionObserver.disconnect();
          this.root.removeEventListener('pointermove', onMove);
          this.root.removeEventListener('pointerleave', onLeave);
          this.root.removeEventListener('pointerdown', onDown);
          this.root.removeEventListener('pointerup', onUp);
          this.root.removeEventListener('pointercancel', onUp);
          this.root.removeEventListener('click', onClick);
          this.root.removeEventListener('keydown', onKeyDown);
          document.removeEventListener('visibilitychange', onVisibility);
        }
      };
    }

    next() {
      this._api?.next();
    }

    prev() {
      this._api?.prev();
    }

    setTheme(theme) {
      this.options.theme = theme === 'light' ? 'light' : 'dark';
      this._api?.refresh();
    }

    update(newOptions = {}) {
      Object.assign(this.options, newOptions);
      this._api?.refresh();
    }

    destroy() {
      this._api?.destroy();
      this.root.innerHTML = '';
    }
  }

  global.CardSwap = CardSwap;
})(window);
