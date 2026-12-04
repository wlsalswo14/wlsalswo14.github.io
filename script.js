/**
 * Minjae Jin — Silicon Die & AI Systems Dark Portfolio
 * Autonomous Orthogonal Silicon Interconnect Bus + Clocked Signal Pulses
 * + Wafer Photolithography Scanline + Subtle Optical-Probe Pointer Highlight
 */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    // 1. Header glass border on scroll
    const header = document.getElementById('header');
    const onScroll = () => {
        if (!header) return;
        header.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 2. Language toggle (EN / KO) + Hero Typing Segments
    const langBtns = document.querySelectorAll('.lang-btn');
    const typingTarget = document.getElementById('typing-target');
    let typingTimer;
    let segments = ['Agentic Workflows', 'Grounded RAG', 'AI Accelerators'];
    let segIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    const getSegments = (lang) =>
        lang === 'ko'
            ? ['에이전트 워크플로우', '출처 기반 RAG', 'AI 가속기']
            : ['Agentic Workflows', 'Grounded RAG', 'AI Accelerators'];

    const tickTyping = () => {
        if (!typingTarget) return;
        const current = segments[segIdx];
        if (isDeleting) {
            charIdx--;
            typingTarget.textContent = current.substring(0, charIdx);
            if (charIdx === 0) {
                isDeleting = false;
                segIdx = (segIdx + 1) % segments.length;
                typingTimer = setTimeout(tickTyping, 380);
            } else {
                typingTimer = setTimeout(tickTyping, 35);
            }
        } else {
            charIdx++;
            typingTarget.textContent = current.substring(0, charIdx);
            if (charIdx === current.length) {
                isDeleting = true;
                typingTimer = setTimeout(tickTyping, 2000);
            } else {
                typingTimer = setTimeout(tickTyping, 72);
            }
        }
    };

    const restartTyping = (lang, delay = 400) => {
        if (!typingTarget) return;
        clearTimeout(typingTimer);
        segments = getSegments(lang);
        segIdx = 0;
        charIdx = 0;
        isDeleting = false;
        if (prefersReducedMotion) {
            typingTarget.textContent = segments[0];
            return;
        }
        typingTarget.textContent = '';
        typingTimer = setTimeout(tickTyping, delay);
    };

    const applyLang = (lang) => {
        document.documentElement.setAttribute('lang', lang);
        localStorage.setItem('portfolio-lang', lang);
        langBtns.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });
        restartTyping(lang, 500);
    };

    const savedLang = localStorage.getItem('portfolio-lang') || 'en';
    applyLang(savedLang);

    langBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const next = btn.dataset.lang;
            if (next && document.documentElement.getAttribute('lang') !== next) {
                applyLang(next);
            }
        });
    });

    // 3. Scroll reveal
    const revealTargets = document.querySelectorAll('.scroll-reveal');
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
        );
        revealTargets.forEach((el) => revealObserver.observe(el));
    } else {
        revealTargets.forEach((el) => el.classList.add('active'));
    }

    // 4. Nav active link scrollspy
    const sections = document.querySelectorAll('main > section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    if ('IntersectionObserver' in window && navLinks.length) {
        const spy = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach((link) => {
                        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                    });
                });
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );
        sections.forEach((sec) => spy.observe(sec));
    }

    // 5. Subtle card pointer edge sheen
    const cards = document.querySelectorAll('.glow-card');
    if (isFinePointer && !prefersReducedMotion) {
        cards.forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                card.style.setProperty('--my', `${e.clientY - rect.top}px`);
            });
        });
    }

    // 6. Autonomous Semiconductor Silicon Interconnect & Systolic Bus Canvas
    const canvas = document.getElementById('bg-canvas');
    const aura = document.getElementById('cursor-aura');

    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let dpr = 1;
        const CELL = 48; // Aligns cleanly with CSS 48px wafer grid!

        let traces = [];
        let pulses = [];
        let viaFlashes = [];
        let systolicCells = [];

        const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

        // Deterministic-feel procedural Manhattan (90deg + 45deg chamfer) PCB/Silicon bus traces
        const buildCircuit = () => {
            traces = [];
            pulses = [];
            viaFlashes = [];
            systolicCells = [];

            const cols = Math.ceil(width / CELL) + 1;
            const rows = Math.ceil(height / CELL) + 1;
            const traceCount = width < 640 ? 14 : 26;

            for (let i = 0; i < traceCount; i++) {
                // Start from edges or aligned grid intersections
                let gx = Math.floor(Math.random() * cols);
                let gy = Math.floor(Math.random() * rows);
                if (i % 3 === 0) gx = 0;
                else if (i % 3 === 1) gx = cols - 1;

                const pts = [{ x: gx * CELL, y: gy * CELL }];
                const segments = 4 + Math.floor(Math.random() * 5);
                let dir = Math.floor(Math.random() * 4); // 0:R, 1:D, 2:L, 3:U

                for (let s = 0; s < segments; s++) {
                    const len = 2 + Math.floor(Math.random() * 4);
                    // Occasionally insert a clean 45-degree 1-cell silicon chamfer
                    if (s > 0 && Math.random() > 0.55) {
                        const diagX = (dir === 0 ? 1 : dir === 2 ? -1 : (Math.random() > 0.5 ? 1 : -1));
                        const diagY = (dir === 1 ? 1 : dir === 3 ? -1 : (Math.random() > 0.5 ? 1 : -1));
                        gx = Math.max(0, Math.min(cols, gx + diagX));
                        gy = Math.max(0, Math.min(rows, gy + diagY));
                        pts.push({ x: gx * CELL, y: gy * CELL });
                    }

                    if (dir === 0) gx = Math.min(cols, gx + len);
                    else if (dir === 1) gy = Math.min(rows, gy + len);
                    else if (dir === 2) gx = Math.max(0, gx - len);
                    else gy = Math.max(0, gy - len);

                    const prev = pts[pts.length - 1];
                    const nx = gx * CELL;
                    const ny = gy * CELL;
                    if (nx !== prev.x || ny !== prev.y) {
                        pts.push({ x: nx, y: ny });
                    }
                    // Turn 90 degrees
                    dir = (dir + (Math.random() > 0.5 ? 1 : 3)) % 4;
                }

                if (pts.length < 3) continue;

                // Precompute cumulative segment lengths for constant-speed pulse propagation
                const cum = [0];
                let totalLen = 0;
                for (let k = 1; k < pts.length; k++) {
                    const dx = pts[k].x - pts[k - 1].x;
                    const dy = pts[k].y - pts[k - 1].y;
                    totalLen += Math.hypot(dx, dy);
                    cum.push(totalLen);
                }

                if (totalLen < CELL * 3) continue;
                traces.push({ pts, cum, totalLen });
            }

            // Spawn autonomous clocked data pulses along the silicon traces
            const pulseCount = Math.min(traces.length, width < 640 ? 9 : 16);
            for (let i = 0; i < pulseCount; i++) {
                const trIdx = i % traces.length;
                pulses.push({
                    traceIdx: trIdx,
                    dist: Math.random() * traces[trIdx].totalLen,
                    speed: 68 + Math.random() * 64, // px/sec crisp clock speed
                    tail: 58 + Math.random() * 52,
                    bright: Math.random() > 0.45
                });
            }

            // Subtle AI systolic-array processing element tiles (quiet pulsing die blocks)
            const tileCount = width < 640 ? 8 : 16;
            for (let i = 0; i < tileCount; i++) {
                systolicCells.push({
                    x: Math.floor(Math.random() * cols) * CELL,
                    y: Math.floor(Math.random() * rows) * CELL,
                    phase: Math.random() * Math.PI * 2,
                    speed: 0.45 + Math.random() * 0.55
                });
            }
        };

        const sampleTrace = (trace, dist) => {
            const clamped = Math.max(0, Math.min(trace.totalLen, dist));
            const { pts, cum } = trace;
            for (let i = 1; i < cum.length; i++) {
                if (clamped <= cum[i]) {
                    const segLen = cum[i] - cum[i - 1] || 1;
                    const ratio = (clamped - cum[i - 1]) / segLen;
                    return {
                        x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * ratio,
                        y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * ratio
                    };
                }
            }
            return pts[pts.length - 1];
        };

        let lastWidth = 0;

        const resize = (force = false) => {
            const newW = window.innerWidth;
            // On mobile, scrolling hides/shows the browser address bar and fires resize
            // with only height changing — ignore height-only resizes so the canvas never flickers/resets!
            if (!force && lastWidth > 0 && Math.abs(newW - lastWidth) < 2) {
                return;
            }
            lastWidth = newW;
            const rect = canvas.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = Math.max(1, Math.round(rect.width || newW));
            height = Math.max(1, Math.round(rect.height || window.innerHeight));
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            buildCircuit();
        };
        resize(true);
        window.addEventListener('resize', () => resize(false), { passive: true });
        window.addEventListener('orientationchange', () => setTimeout(() => resize(true), 200), { passive: true });

        if (isFinePointer) {
            window.addEventListener('pointermove', (e) => {
                if (!pointer.active) {
                    pointer.x = e.clientX;
                    pointer.y = e.clientY;
                    pointer.active = true;
                    if (aura) aura.classList.add('visible');
                }
                pointer.tx = e.clientX;
                pointer.ty = e.clientY;
            }, { passive: true });

            document.addEventListener('mouseleave', () => {
                pointer.active = false;
                if (aura) aura.classList.remove('visible');
            });
        }

        let rafId = null;
        let lastTime = performance.now();

        const render = (now) => {
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            const t = now * 0.001;

            if (pointer.active) {
                pointer.x += (pointer.tx - pointer.x) * 0.08;
                pointer.y += (pointer.ty - pointer.y) * 0.08;
                if (aura) {
                    aura.style.transform = `translate3d(${pointer.x.toFixed(1)}px, ${pointer.y.toFixed(1)}px, 0)`;
                }
            }

            ctx.clearRect(0, 0, width, height);

            // Layer 1: Quiet Systolic-Array PE Matrix Tiles (subtle AI compute cells breathing)
            for (let i = 0; i < systolicCells.length; i++) {
                const sc = systolicCells[i];
                const wave = Math.pow(0.5 + 0.5 * Math.sin(t * sc.speed + sc.phase), 3);
                if (wave > 0.15) {
                    ctx.fillStyle = `rgba(56, 189, 248, ${(wave * 0.045).toFixed(4)})`;
                    ctx.fillRect(sc.x + 1, sc.y + 1, CELL - 2, CELL - 2);
                    ctx.strokeStyle = `rgba(56, 189, 248, ${(wave * 0.14).toFixed(4)})`;
                    ctx.lineWidth = 0.75;
                    ctx.strokeRect(sc.x + 0.5, sc.y + 0.5, CELL - 1, CELL - 1);
                }
            }

            // Layer 2: Precision Wafer Reticle Fiducials (+) at sparse macro intersections
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
            ctx.lineWidth = 1;
            const macro = CELL * 4;
            for (let y = macro; y < height; y += macro) {
                for (let x = macro; x < width; x += macro) {
                    ctx.beginPath();
                    ctx.moveTo(x - 4, y);
                    ctx.lineTo(x + 4, y);
                    ctx.moveTo(x, y - 4);
                    ctx.lineTo(x, y + 4);
                    ctx.stroke();
                }
            }

            // Layer 3: Slow Photolithography Wafer Scanline (autonomous sweeping laser bar)
            const scanY = ((t * 52) % (height + 240)) - 120;
            const scanGrad = ctx.createLinearGradient(0, scanY - 70, 0, scanY + 2);
            scanGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
            scanGrad.addColorStop(0.88, 'rgba(56, 189, 248, 0.032)');
            scanGrad.addColorStop(1, 'rgba(56, 189, 248, 0.12)');
            ctx.fillStyle = scanGrad;
            ctx.fillRect(0, scanY - 70, width, 72);

            // Layer 4: Etched Orthogonal Silicon Interconnect Traces + Via Pads
            for (let i = 0; i < traces.length; i++) {
                const tr = traces[i];
                const { pts } = tr;

                // Subtle probe boost if pointer is near trace start/mid
                let probeBoost = 0;
                if (pointer.active) {
                    const mid = pts[Math.floor(pts.length / 2)];
                    const d = Math.hypot(mid.x - pointer.x, mid.y - pointer.y);
                    if (d < 170) probeBoost = (1 - d / 170) * 0.12;
                }

                ctx.strokeStyle = `rgba(148, 163, 184, ${(0.085 + probeBoost).toFixed(3)})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(pts[0].x, pts[0].y);
                for (let k = 1; k < pts.length; k++) {
                    ctx.lineTo(pts[k].x, pts[k].y);
                }
                ctx.stroke();

                // Precision Via Pads at endpoints
                const start = pts[0];
                const end = pts[pts.length - 1];
                [start, end].forEach((p) => {
                    ctx.fillStyle = '#06080B';
                    ctx.strokeStyle = `rgba(148, 163, 184, ${(0.22 + probeBoost * 1.6).toFixed(3)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                });
            }

            // Layer 5: Autonomous Clocked Electrical Signal Pulses racing down Silicon Traces
            for (let i = 0; i < pulses.length; i++) {
                const p = pulses[i];
                const tr = traces[p.traceIdx];
                if (!tr) continue;

                p.dist += p.speed * dt;
                if (p.dist - p.tail > tr.totalLen) {
                    // Ping endpoint via & jump to another trace
                    const endPt = tr.pts[tr.pts.length - 1];
                    viaFlashes.push({ x: endPt.x, y: endPt.y, born: now });
                    p.traceIdx = Math.floor(Math.random() * traces.length);
                    p.dist = 0;
                    continue;
                }

                const headDist = Math.min(tr.totalLen, p.dist);
                const tailDist = Math.max(0, p.dist - p.tail);
                if (headDist <= tailDist) continue;

                const steps = 10;
                const headPt = sampleTrace(tr, headDist);
                const tailPt = sampleTrace(tr, tailDist);

                const pGrad = ctx.createLinearGradient(tailPt.x, tailPt.y, headPt.x, headPt.y);
                pGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
                pGrad.addColorStop(0.65, p.bright ? 'rgba(56, 189, 248, 0.45)' : 'rgba(14, 165, 233, 0.32)');
                pGrad.addColorStop(1, p.bright ? 'rgba(186, 230, 253, 0.92)' : 'rgba(125, 211, 252, 0.72)');

                ctx.strokeStyle = pGrad;
                ctx.lineWidth = p.bright ? 1.65 : 1.25;
                ctx.beginPath();
                for (let s = 0; s <= steps; s++) {
                    const d = tailDist + ((headDist - tailDist) * s) / steps;
                    const pt = sampleTrace(tr, d);
                    if (s === 0) ctx.moveTo(pt.x, pt.y);
                    else ctx.lineTo(pt.x, pt.y);
                }
                ctx.stroke();

                // Crisp cold-laser head node
                if (p.dist <= tr.totalLen) {
                    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
                    ctx.beginPath();
                    ctx.arc(headPt.x, headPt.y, 4.5, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = '#E0F2FE';
                    ctx.beginPath();
                    ctx.arc(headPt.x, headPt.y, 1.6, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // Layer 6: Crisp Via Junction Pings when signals arrive
            for (let i = viaFlashes.length - 1; i >= 0; i--) {
                const vf = viaFlashes[i];
                const age = (now - vf.born) / 1000;
                if (age > 0.75) {
                    viaFlashes.splice(i, 1);
                    continue;
                }
                const prog = age / 0.75;
                const alpha = (1 - prog) * 0.55;
                ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(vf.x, vf.y, 3 + prog * 11, 0, Math.PI * 2);
                ctx.stroke();
            }

            rafId = requestAnimationFrame(render);
        };

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            } else if (!document.hidden && !rafId) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(render);
            }
        });

        rafId = requestAnimationFrame(render);
    }

    // 7. Email copy utility
    const copyBtn = document.getElementById('btn-copy-email');
    const emailEl = document.getElementById('email-value');
    const toast = document.getElementById('toast');
    let toastTimer;

    if (copyBtn && emailEl) {
        copyBtn.addEventListener('click', () => {
            const email = emailEl.textContent.trim();
            navigator.clipboard.writeText(email).then(() => {
                const lang = document.documentElement.getAttribute('lang') || 'en';
                if (toast) {
                    toast.textContent = lang === 'ko' ? '이메일이 복사되었습니다.' : 'Email copied to clipboard.';
                    toast.classList.add('show');
                    clearTimeout(toastTimer);
                    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
                }
            }).catch((err) => {
                console.error('Copy failed:', err);
            });
        });
    }
});
