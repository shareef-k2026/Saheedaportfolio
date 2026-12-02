/* ==========================================================================
   Fathimath Saheeda K. — Portfolio
   --------------------------------------------------------------------------
   1. Config & helpers      6. Portfolio filter & modal
   2. Preloader             7. Reviews & FAQ
   3. Navigation & theme    8. Scroll effects
   4. Typed text            9. Contact form
   5. Experience & services 10. 3D mode & hero scene
   ========================================================================== */
"use strict";

/* ---------- 1. Config & helpers ---------- */

const CONFIG = {
    ownerEmail: "faathisaee961@gmail.com",
    whatsapp: "919633505961",
    // Add your EmailJS keys to send mail directly. Until then the form opens a Gmail draft.
    emailJs: {
        publicKey: "YOUR_PUBLIC_KEY",
        serviceId: "YOUR_SERVICE_ID",
        templateId: "YOUR_TEMPLATE_ID"
    },
    experiences: [
        {
            num: "01",
            title: "Personal Tuition Teacher",
            loc: "Edachakai, Padane",
            desc: "Provided personalized home tuition to students across subjects. With over 5 years of teaching experience, I focus on strengthening understanding, improving learning skills, and helping students reach their educational goals."
        },
        {
            num: "02",
            title: "Marriage Album Creation",
            loc: "Edachakai, Padane",
            desc: "Crafted elegant, personalized wedding albums with creative photo compositions and thoughtful layouts, transforming precious moments into timeless visual stories that beautifully preserve love and cherished memories."
        }
    ]
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = matchMedia("(hover: hover)").matches;
const hasObserver = "IntersectionObserver" in window;

const is3D = () => document.body.classList.contains("mode-3d");
const wrap = (index, length) => (index + length) % length;

const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } }
};

/** Runs `onEnter` once for each element the first time it scrolls into view. */
function observeOnce(elements, onEnter, options) {
    if (!hasObserver) return elements.forEach(onEnter);
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            onEnter(entry.target);
            observer.unobserve(entry.target);
        });
    }, options);
    elements.forEach(el => observer.observe(el));
}

let toastTimer;
function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------- 2. Preloader ---------- */

function initPreloader() {
    const preloader = $("#preloader");
    const label = $("#loadValue");
    const hide = () => preloader?.classList.add("hide");

    if (label) {
        let percent = 0;
        const timer = setInterval(() => {
            percent = Math.min(100, percent + Math.random() * 20 + 10);
            label.textContent = `${Math.floor(percent)}%`;
            if (percent >= 100) clearInterval(timer);
        }, 70);
    }
    addEventListener("load", () => setTimeout(hide, 500));
    setTimeout(hide, 2500); // safety net if a slow asset delays "load"
}

/* ---------- 3. Navigation & theme ---------- */

function initNavigation() {
    const menuBtn = $("#menuBtn");
    const sidebar = $("#sidebar");
    const links = $$("#navLinks a");

    const setMenu = open => {
        sidebar?.classList.toggle("open", open);
        menuBtn?.setAttribute("aria-expanded", String(open));
        if (menuBtn) menuBtn.innerHTML = `<i class="fas ${open ? "fa-times" : "fa-bars"}"></i>`;
    };

    menuBtn?.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
    links.forEach(link => link.addEventListener("click", () => setMenu(false)));
    addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

    // Highlight the link of the section currently in view
    if (!hasObserver) return;
    const observer = new IntersectionObserver(entries => {
        entries.filter(e => e.isIntersecting).forEach(({ target }) => {
            links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === `#${target.id}`));
        });
    }, { rootMargin: "-40% 0px -52% 0px" });
    links.map(a => $(a.getAttribute("href"))).filter(Boolean).forEach(section => observer.observe(section));
}

function initTheme() {
    const buttons = $$("#themeBtn, #themeBtnMobile");

    const apply = theme => {
        document.documentElement.dataset.theme = theme;
        buttons.forEach(btn => {
            const icon = $("i", btn);
            if (icon) icon.className = theme === "dark" ? "fas fa-sun" : "fas fa-moon";
        });
    };

    apply(storage.get("theme") || "dark");
    buttons.forEach(btn => btn.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        apply(next);
        storage.set("theme", next);
    }));
}

/* ---------- 4. Typed text ---------- */

function initTypedText() {
    const el = $("#typed");
    if (!el || prefersReducedMotion) return;

    const words = JSON.parse(el.dataset.words);
    let word = 0;
    let chars = words[0].length;
    let deleting = true;

    const tick = () => {
        const current = words[word];
        el.textContent = current.slice(0, chars);
        let delay = deleting ? 45 : 90;

        if (!deleting && chars === current.length) {
            deleting = true;
            delay = 1600;
        } else if (deleting && chars === 0) {
            deleting = false;
            word = wrap(word + 1, words.length);
            delay = 350;
        } else {
            chars += deleting ? -1 : 1;
        }
        setTimeout(tick, delay);
    };
    tick();
}

/* ---------- 5. Experience & services ---------- */

function initExperience() {
    const card = $("#expCard");
    if (!card) return;

    const { experiences } = CONFIG;
    const fields = {
        num: $("#expNum"), title: $("#expTitle"), loc: $("#expLoc"),
        desc: $("#expDesc"), counter: $("#expCounter")
    };
    let index = 0;

    const render = () => {
        const item = experiences[index];
        fields.num.textContent = item.num;
        fields.title.textContent = item.title;
        fields.loc.textContent = item.loc;
        fields.desc.textContent = item.desc;
        fields.counter.textContent = `${index + 1} of ${experiences.length}`;
    };

    const step = direction => {
        index = wrap(index + direction, experiences.length);
        render();
        card.classList.remove("flip-3d");
        void card.offsetWidth; // restart the flip animation
        card.classList.add("flip-3d");
    };

    $("#prevExp")?.addEventListener("click", () => step(-1));
    $("#nextExp")?.addEventListener("click", () => step(1));
    $("#expNextLink")?.addEventListener("click", () => step(1));
}

function initServices() {
    const panels = $$("#servicesTrack .svc-panel");
    const counter = $("#svcCounter");
    if (!panels.length) return;
    let index = 0;

    const render = () => {
        if (counter) counter.textContent = `${index + 1} of ${panels.length}`;
        panels.forEach((panel, i) => {
            panel.classList.toggle("is-current", i === index);
            panel.setAttribute("aria-expanded", String(i === index));
        });
    };

    panels.forEach((panel, i) => {
        panel.addEventListener("click", () => { index = i; render(); });
        // Mouse passing over a panel opens it (desktop layout only; touch keeps tap)
        panel.addEventListener("mouseenter", () => {
            if (!matchMedia("(min-width: 921px) and (hover: hover)").matches || index === i) return;
            index = i;
            render();
        });
        panel.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); index = i; render(); }
        });
    });
    $("#prevSvc")?.addEventListener("click", () => { index = wrap(index - 1, panels.length); render(); });
    $("#nextSvc")?.addEventListener("click", () => { index = wrap(index + 1, panels.length); render(); });
    render();
}

/* ---------- 6. Portfolio filter & modal ---------- */

function initPortfolio() {
    const cards = $$(".project-card");
    const filters = $$(".project-filters .filter-btn");

    filters.forEach(btn => btn.addEventListener("click", () => {
        const category = btn.dataset.filter;
        filters.forEach(b => b.classList.toggle("active", b === btn));
        cards.forEach(card => { card.hidden = category !== "all" && card.dataset.category !== category; });
    }));

    const modal = $("#projectModal");
    const closeBtn = $("#closeModal");
    const video = $("#modalVideo");
    const note = $("#modalMessage");
    let opener = null;

    const open = card => {
        opener = document.activeElement;
        $("#modalTitle").textContent = card.dataset.title;
        $("#modalDescription").textContent = card.dataset.description;

        video.pause();
        video.removeAttribute("src");
        const hasVideo = Boolean(card.dataset.video);
        video.hidden = !hasVideo;
        note.hidden = hasVideo;
        if (hasVideo) {
            video.src = card.dataset.video;
            video.load();
        }

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        closeBtn.focus();
    };

    const close = () => {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
        video.pause();
        opener?.focus();
    };

    $$(".view-project").forEach(btn => btn.addEventListener("click", () => open(btn.closest(".project-card"))));
    closeBtn?.addEventListener("click", close);
    $("#modalOverlay")?.addEventListener("click", close);
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && modal?.classList.contains("active")) close();
    });
}

/* ---------- 7. Reviews & FAQ ---------- */

function initReviews() {
    const track = $("#slides");
    const dots = $("#sliderDots");
    if (!track || !dots) return;

    const count = track.children.length;
    let index = 0;
    let timer;

    const go = i => {
        index = wrap(i, count);
        track.style.transform = `translateX(-${index * 100}%)`;
        [...dots.children].forEach((dot, n) => dot.classList.toggle("active", n === index));
    };
    const restart = () => {
        clearInterval(timer);
        timer = setInterval(() => go(index + 1), 5000);
    };

    for (let i = 0; i < count; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", `Show review ${i + 1}`);
        dot.addEventListener("click", () => { go(i); restart(); });
        dots.append(dot);
    }
    go(0);
    restart();
}

function initFaq() {
    const items = $$(".faq-item");
    items.forEach(item => item.addEventListener("toggle", () => {
        if (item.open) items.forEach(other => { if (other !== item) other.open = false; });
    }));
}

/* ---------- 8. Scroll effects ---------- */

function animateCount(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const start = performance.now();

    const tick = now => {
        const t = Math.min((now - start) / 1200, 1);
        el.textContent = Math.round(target * (1 - (1 - t) ** 3)) + suffix;
        if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

function initScrollEffects() {
    const progress = $("#scrollProgress");
    const toTop = $("#toTop");

    const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        if (progress) progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
        toTop?.classList.toggle("show", scrollY > 500);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

    observeOnce($$("[data-count]"), animateCount, { threshold: 0.5 });
    observeOnce($$(".reveal"), el => el.classList.add("visible"), { threshold: 0.12 });
}

/* ---------- 9. Contact form ---------- */

function initContact() {
    const { ownerEmail, emailJs } = CONFIG;
    const useEmailJs = Boolean(window.emailjs) && !Object.values(emailJs).some(v => v.startsWith("YOUR_"));
    if (useEmailJs) emailjs.init({ publicKey: emailJs.publicKey });

    $("#copyEmail")?.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(ownerEmail);
            showToast("Email copied ✓");
        } catch { /* clipboard blocked: the mailto link still works */ }
    });

    const form = $("#contactForm");
    const sendBtn = $("#sendBtn");
    const status = $("#formStatus");
    if (!form) return;

    // Send the same form as a WhatsApp message
    $("#waSend")?.addEventListener("click", () => {
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        const text = `Hi Saheeda, I'm ${data.get("from_name")}.\n\nSubject: ${data.get("subject")}\n${data.get("message")}\n\nEmail: ${data.get("reply_to")}`;
        window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
        showToast("Opening WhatsApp ✓");
    });

    const openMailDraft = () => {
        const data = new FormData(form);
        const subject = data.get("subject");
        const body = `${data.get("message")}\n\n--\nName: ${data.get("from_name")}\nEmail: ${data.get("reply_to")}\nPhone: ${data.get("phone") || "-"}`;

        if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
            location.href = `mailto:${ownerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        } else {
            const params = new URLSearchParams({ to: ownerEmail, su: subject, body });
            window.open(`https://mail.google.com/mail/?view=cm&fs=1&${params}`, "_blank", "noopener");
        }
        status.textContent = "Gmail opened — press Send there to deliver your message.";
        showToast("Message ready in Gmail ✓");
        form.reset();
    };

    form.addEventListener("submit", async e => {
        e.preventDefault();
        if (!useEmailJs) return openMailDraft();

        const label = $("span", sendBtn);
        sendBtn.disabled = true;
        label.textContent = "Sending...";
        try {
            await emailjs.sendForm(emailJs.serviceId, emailJs.templateId, form);
            status.textContent = "Message sent successfully!";
            showToast("Message sent successfully ✓");
            form.reset();
        } catch {
            status.textContent = "Sorry, your message could not be sent.";
        } finally {
            sendBtn.disabled = false;
            label.textContent = "Send Message";
        }
    });
}

/* ---------- 10. 3D mode & hero scene ---------- */

const pointer = { x: 0, y: 0 }; // normalised cursor position, -0.5 … 0.5

function init3DMode() {
    const toggle = $("#holoBtn");
    document.body.classList.add("mode-3d");
    toggle?.classList.add("active");

    toggle?.addEventListener("click", () => {
        const on = document.body.classList.toggle("mode-3d");
        toggle.classList.toggle("active", on);
        showToast(on ? "3D Mode ON ✓" : "3D Mode OFF");
    });

    // Cards tilt towards the cursor and light up under it
    if (!canHover || prefersReducedMotion) return;
    $$(".box-card, .hero-image img, .about-photo img").forEach(el => {
        el.addEventListener("pointermove", e => {
            if (!is3D()) return;
            const rect = el.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
            el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
            el.style.transform = `perspective(780px) rotateX(${((0.5 - y) * 24).toFixed(2)}deg) rotateY(${((x - 0.5) * 26).toFixed(2)}deg) translateZ(26px) translateY(-8px) scale(1.04)`;
        });
        el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
}

/** Tilts the hero text and photo with the cursor. Each target is [maxDegrees, translateZ]. */
function bindHeroParallax(content, image) {
    const targets = [[$(".hero-content"), content], [$(".hero-image"), image]];

    document.addEventListener("pointermove", e => {
        pointer.x = e.clientX / innerWidth - 0.5;
        pointer.y = e.clientY / innerHeight - 0.5;
        if (!is3D() || scrollY >= innerHeight) return;

        targets.forEach(([el, [deg, z]]) => {
            if (el) el.style.transform = `perspective(1000px) rotateY(${pointer.x * deg}deg) rotateX(${-pointer.y * deg}deg) translateZ(${z}px)`;
        });
    }, { passive: true });
}

/** WebGL scene (three.js): wireframe knot + icosahedron over a star field. */
function createWebGLScene(canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 5.2;

    const addWireframe = (geometry, color, opacity) => {
        const material = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(1.3, 0, 0);
        scene.add(mesh);
        return mesh;
    };
    const knot = addWireframe(new THREE.TorusKnotGeometry(1.15, 0.32, 120, 18), 0x3da9fc, 0.28);
    const ico = addWireframe(new THREE.IcosahedronGeometry(0.75, 0), 0x12bdaf, 0.42);

    const starGeometry = new THREE.BufferGeometry();
    const positions = Float32Array.from({ length: 600 * 3 }, () => (Math.random() - 0.5) * 14);
    starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const galaxy = new THREE.Points(starGeometry, new THREE.PointsMaterial({
        color: 0x7cc8ff, size: 0.045, transparent: true, opacity: 0.75
    }));
    scene.add(galaxy);

    return {
        parallax: { content: [10, 34], image: [18, 64] },
        resize() {
            const w = canvas.offsetWidth || innerWidth;
            const h = canvas.offsetHeight || innerHeight;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        },
        clear: () => renderer.clear(),
        frame() {
            knot.rotation.x += 0.006;
            knot.rotation.y += 0.009;
            ico.rotation.x -= 0.011;
            ico.rotation.y -= 0.008;
            galaxy.rotation.y += 0.0015;
            camera.position.x += (pointer.x * 1.1 - camera.position.x) * 0.05;
            camera.position.y += (-pointer.y * 1.1 - camera.position.y) * 0.05;
            camera.lookAt(0, 0, 0);
            renderer.render(scene, camera);
        }
    };
}

/** Canvas 2D fallback used when three.js is unavailable: warp stars + cube + octahedron. */
function createCanvasScene(canvas) {
    const ctx = canvas.getContext("2d");
    const OCTAHEDRON = {
        vertices: [[0, 1.3, 0], [1.1, 0, 0], [0, 0, 1.1], [-1.1, 0, 0], [0, 0, -1.1], [0, -1.3, 0]],
        edges: [[0, 1], [0, 2], [0, 3], [0, 4], [5, 1], [5, 2], [5, 3], [5, 4], [1, 2], [2, 3], [3, 4], [4, 1]]
    };
    const CUBE = {
        vertices: [[-1.5, -1.5, -1.5], [1.5, -1.5, -1.5], [1.5, 1.5, -1.5], [-1.5, 1.5, -1.5],
                   [-1.5, -1.5, 1.5], [1.5, -1.5, 1.5], [1.5, 1.5, 1.5], [-1.5, 1.5, 1.5]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
    };
    let stars = [];
    let angle = 0;

    const spawnStar = z => ({ x: (Math.random() - 0.5) * 2.2, y: (Math.random() - 0.5) * 2.2, z });

    const project = (vertices, angleY, angleX, cx, cy, scale) => {
        const [cosY, sinY, cosX, sinX] = [Math.cos(angleY), Math.sin(angleY), Math.cos(angleX), Math.sin(angleX)];
        return vertices.map(([vx, vy, vz]) => {
            const x1 = vx * cosY - vz * sinY;
            const z1 = vx * sinY + vz * cosY;
            const y2 = vy * cosX - z1 * sinX;
            const z2 = vy * sinX + z1 * cosX + 4.4;
            return [cx + (x1 / z2) * scale, cy + (y2 / z2) * scale];
        });
    };

    const drawEdges = (points, edges, color, width) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        edges.forEach(([a, b]) => {
            ctx.beginPath();
            ctx.moveTo(...points[a]);
            ctx.lineTo(...points[b]);
            ctx.stroke();
        });
    };

    return {
        parallax: { content: [8, 24], image: [14, 48] },
        resize() {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
            stars = Array.from({ length: 140 }, () => spawnStar(Math.random() * 1.9 + 0.15));
        },
        clear: () => ctx.clearRect(0, 0, canvas.width, canvas.height),
        frame() {
            const { width, height } = canvas;
            ctx.clearRect(0, 0, width, height);

            stars.forEach((star, i) => {
                const prevZ = star.z;
                star.z -= 0.008;
                if (star.z <= 0.1) { stars[i] = spawnStar(2.0); return; }
                const toScreen = (z) => [width / 2 + (star.x / z) * width * 0.48, height / 2 + (star.y / z) * height * 0.48];
                ctx.beginPath();
                ctx.moveTo(...toScreen(prevZ));
                ctx.lineTo(...toScreen(star.z));
                ctx.strokeStyle = `rgba(124, 200, 255, ${Math.min(0.75, (2.1 - star.z) * 0.42)})`;
                ctx.lineWidth = Math.max(0.7, (2.1 - star.z) * 1.1);
                ctx.stroke();
            });

            angle += 0.015;
            const [cx, cy, scale] = [width * 0.72, height * 0.5, Math.min(width, height) * 0.52];
            drawEdges(project(CUBE.vertices, -angle * 0.7 + pointer.x, angle * 0.5 + pointer.y, cx, cy, scale),
                CUBE.edges, "rgba(61, 169, 252, 0.24)", 1.3);
            drawEdges(project(OCTAHEDRON.vertices, angle * 1.2 + pointer.x, -angle * 0.8 + pointer.y, cx, cy, scale),
                OCTAHEDRON.edges, "rgba(18, 189, 175, 0.38)", 1.6);
        }
    };
}

function initHeroScene() {
    const canvas = $("#hero3d");
    if (!canvas || prefersReducedMotion) return;

    const scene = window.THREE ? createWebGLScene(canvas) : createCanvasScene(canvas);
    bindHeroParallax(scene.parallax.content, scene.parallax.image);
    scene.resize();
    addEventListener("resize", scene.resize);

    // Skip rendering while the hero is scrolled out of view
    let heroVisible = true;
    const hero = $("#home");
    if (hasObserver && hero) {
        new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; }).observe(hero);
    }

    const loop = () => {
        if (heroVisible) is3D() ? scene.frame() : scene.clear();
        requestAnimationFrame(loop);
    };
    loop();
}

/* ---------- Skills: tool list + live gauge ---------- */

function initSkills() {
    const tabs = $$(".skill-tab");
    const ring = $("#skillRing");
    if (!tabs.length || !ring) return;

    const out = {
        pct: $("#skillPct"), role: $("#skillRole"),
        name: $("#skillName"), desc: $("#skillDesc")
    };

    const select = tab => {
        tabs.forEach(t => {
            t.classList.toggle("active", t === tab);
            t.setAttribute("aria-selected", String(t === tab));
        });
        const { level, role, desc } = tab.dataset;
        ring.style.setProperty("--p", level);
        out.pct.textContent = `${level}%`;
        out.role.textContent = role;
        out.name.textContent = $("span", tab).textContent;
        out.desc.textContent = desc;
    };

    tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => select(tab));
        tab.addEventListener("keydown", e => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            const next = tabs[wrap(i + (e.key === "ArrowDown" ? 1 : -1), tabs.length)];
            next.focus();
            select(next);
        });
    });

    // Fill the gauge the first time the skills console scrolls into view
    ring.style.setProperty("--p", 0);
    observeOnce([ring], () => select($(".skill-tab.active")), { threshold: 0.4 });
}

/* ---------- Scroll rail: progress line + section stops ---------- */

function initScrollRail() {
    const rail = $("#scrollRail");
    if (!rail) return;

    const sections = $$("main section[id]");
    const dotsList = $("#railDots");
    const fill = $("#railFill");
    const pct = $("#railPct");

    const dots = sections.map(section => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `#${section.id}`;
        a.dataset.label = section.id === "projects" ? "portfolio" : section.id;
        a.setAttribute("aria-label", `Go to ${a.dataset.label}`);
        li.append(a);
        dotsList.append(li);
        return a;
    });

    const update = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? Math.min(1, scrollY / max) : 0;
        fill.style.height = `${p * 100}%`;
        pct.textContent = `${Math.round(p * 100)}%`;
    };
    addEventListener("scroll", update, { passive: true });
    update();

    if (!hasObserver) return;
    const observer = new IntersectionObserver(entries => {
        entries.filter(e => e.isIntersecting).forEach(({ target }) => {
            dots.forEach((dot, i) => dot.classList.toggle("active", sections[i] === target));
        });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(section => observer.observe(section));
}

/* ---------- Portfolio cinema: big screen + film strip (auto-changes every 5 s) ---------- */

function initStudio() {
    const strip = $(".filmstrip");
    const cards = $$(".project-card");
    if (!strip || !cards.length) return;

    const screen = $("#monScreen");
    const bar = $("#progress");
    const out = {
        icon: $("#monIcon"), type: $("#monType"), title: $("#monTitle"), desc: $("#monDesc"),
        clip: $("#monClip"), time: $("#monTime"), no: $("#monNo")
    };
    const STEP = 5000;
    let current = null;
    let timer = null;
    let inView = true;

    const visible = () => cards.filter(c => !c.hidden);
    const cleanTitle = card => card.dataset.title.replace(/^\d+\.\s*/, "");
    const restartBar = () => {
        bar.classList.remove("run");
        void bar.offsetWidth; // restart the progress animation
        bar.classList.add("run");
    };

    const schedule = () => {
        clearTimeout(timer);
        if (!inView || document.hidden) return;
        timer = setTimeout(() => step(1), STEP);
    };
    const step = direction => {
        const list = visible();
        if (list.length > 1) select(list[wrap(list.indexOf(current) + direction, list.length)]);
        else schedule();
    };

    function select(card) {
        if (!card) return;
        current = card;
        const list = visible();
        cards.forEach(c => c.classList.toggle("is-active", c === card));
        out.icon.className = $(".project-icon i", card).className;
        out.type.textContent = $(".project-type", card).textContent;
        out.title.textContent = cleanTitle(card);
        out.desc.textContent = card.dataset.description;
        out.clip.textContent = `${list.indexOf(card) + 1} of ${list.length}`;
        out.time.textContent = card.dataset.time || "00:00";
        out.no.textContent = String(cards.indexOf(card) + 1).padStart(2, "0");
        screen.classList.remove("swap");
        void screen.offsetWidth;
        screen.classList.add("swap");
        restartBar();
        schedule();
    }

    cards.forEach(card => {
        card.addEventListener("click", () => select(card));
        card.addEventListener("keydown", e => {
            if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(card); }
        });
    });
    $("#monOpen")?.addEventListener("click", () => $(".view-project", current)?.click());
    $("#monPrev")?.addEventListener("click", () => step(-1));
    $("#monNext")?.addEventListener("click", () => step(1));

    // initPortfolio has already shown/hidden the cards by the time this runs
    $$(".project-filters .filter-btn").forEach(btn => btn.addEventListener("click", () => {
        if (current.hidden) select(visible()[0]); else select(current);
    }));

    // Pause only while the tab is hidden or the section is off-screen
    document.addEventListener("visibilitychange", () => (document.hidden ? clearTimeout(timer) : select(current)));
    if (hasObserver) {
        new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            if (inView) schedule(); else clearTimeout(timer);
        }, { threshold: 0 }).observe($(".cinema"));
    }

    select(cards[0]);
}

/* ---------- Extra features: before/after slider, local time, share ---------- */

function initCompare() {
    const box = $("#compare");
    const range = $(".compare-range", box || document);
    if (!box || !range) return;

    const set = value => box.style.setProperty("--pos", `${value}%`);
    range.addEventListener("input", () => set(range.value));

    // A short sweep the first time it appears, so people see it is draggable
    let touched = false;
    ["pointerdown", "keydown"].forEach(type => range.addEventListener(type, () => { touched = true; }));
    observeOnce([box], () => {
        if (prefersReducedMotion) return;
        const start = performance.now();
        const sweep = now => {
            const t = (now - start) / 1800;
            if (touched || t >= 1) return;
            const value = 50 + 26 * Math.sin(t * Math.PI * 2);
            range.value = value;
            set(value);
            requestAnimationFrame(sweep);
        };
        requestAnimationFrame(sweep);
    }, { threshold: 0.5 });
}

function initLocalTime() {
    const el = $("#localTime");
    if (!el) return;
    const zone = { timeZone: "Asia/Kolkata" };
    const clock = new Intl.DateTimeFormat("en-IN", { ...zone, hour: "numeric", minute: "2-digit", hour12: true });
    const hour = new Intl.DateTimeFormat("en-GB", { ...zone, hour: "numeric", hourCycle: "h23" });

    const tick = () => {
        const now = new Date();
        const online = Number(hour.format(now)) >= 9 && Number(hour.format(now)) < 21;
        el.textContent = `${clock.format(now)} IST`;
        const badge = document.createElement("span");
        badge.className = `status ${online ? "on" : "off"}`;
        badge.textContent = online ? "Online now" : "Replies soon";
        el.append(badge);
    };
    tick();
    setInterval(tick, 30000);
}

function initShare() {
    $("#shareBtn")?.addEventListener("click", async () => {
        const data = { title: document.title, text: "Fathimath Saheeda — Video Editor & Graphic Designer", url: location.href.split("#")[0] };
        try {
            if (navigator.share) await navigator.share(data);
            else { await navigator.clipboard.writeText(data.url); showToast("Link copied ✓"); }
        } catch { /* share cancelled or clipboard blocked */ }
    });
}

/* ---------- Boot ---------- */

[
    initPreloader, initNavigation, initTheme, initTypedText,
    initExperience, initSkills, initServices, initPortfolio, initStudio, initReviews, initFaq,
    initScrollEffects, initScrollRail, initContact, initCompare, initLocalTime, initShare, init3DMode, initHeroScene
].forEach(init => {
    try { init(); } catch (error) { console.error(`${init.name} failed:`, error); }
});