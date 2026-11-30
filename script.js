// =========================================================
// PORTAFOLIO GCR // EDITORIAL
// =========================================================

const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.documentElement;

// ---------- Tema claro / oscuro ----------
const btnTema = document.getElementById('toggle-tema');
const metaColor = document.querySelector('meta[name="theme-color"]');

function aplicarTema(tema) {
    raiz.setAttribute('data-theme', tema);
    metaColor.setAttribute('content', tema === 'dark' ? '#151311' : '#d5d0b6');
    try { localStorage.setItem('gcr-tema', tema); } catch (e) {}
}

btnTema.addEventListener('click', () => {
    const nuevo = raiz.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';

    // Sin soporte de View Transitions: cambio directo
    if (!document.startViewTransition || reducirMovimiento) {
        aplicarTema(nuevo);
        return;
    }

    // Revelado circular desde el botón
    const r = btnTema.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    raiz.classList.add('sin-transicion');
    const transicion = document.startViewTransition(() => aplicarTema(nuevo));
    transicion.ready.then(() => {
        raiz.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
            { duration: 750, easing: 'cubic-bezier(.2, .8, .2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
    });
    transicion.finished.then(() => raiz.classList.remove('sin-transicion'));
});

// ---------- Menú ----------
const nav = document.getElementById('nav');
const btnMenu = document.getElementById('btn-menu');

btnMenu.addEventListener('click', () => {
    nav.classList.toggle('responsive');
    btnMenu.classList.toggle('abierto');
});

nav.querySelectorAll('a').forEach(enlace => {
    enlace.addEventListener('click', () => {
        nav.classList.remove('responsive');
        btnMenu.classList.remove('abierto');
    });
});

// Ocultar el header al bajar y mostrarlo al subir
const header = document.getElementById('header');
let ultimoScroll = 0;
window.addEventListener('scroll', () => {
    const actual = window.scrollY;
    const bajando = actual > ultimoScroll && actual > 200;
    header.classList.toggle('oculto', bajando && !nav.classList.contains('responsive'));
    ultimoScroll = actual;
}, { passive: true });

// Marcar la sección activa en el menú
function seccionActiva() {
    const enlaces = nav.querySelectorAll('a');
    const observador = new IntersectionObserver(entradas => {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) {
                enlaces.forEach(a => a.classList.toggle('activo', a.getAttribute('href') === '#' + entrada.target.id));
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(s => observador.observe(s));
}

// ---------- Utilidades de animación ----------
// Ejecuta una función una sola vez cuando el elemento entra en pantalla
function alVer(elemento, funcion, umbral = 0.2) {
    const observador = new IntersectionObserver(entradas => {
        if (entradas[0].isIntersecting) {
            funcion();
            observador.disconnect();
        }
    }, { threshold: umbral });
    observador.observe(elemento);
}

// Divide un título en letras para animarlas una por una
function dividirTexto(elemento) {
    const palabras = elemento.textContent.trim().split(/\s+/);
    let i = 0;
    elemento.setAttribute('aria-label', elemento.textContent.trim());
    elemento.innerHTML = palabras.map(palabra => {
        const letras = [...palabra].map(l => `<span class="letra" style="--i:${i++}">${l}</span>`).join('');
        return `<span class="linea-mascara" aria-hidden="true">${letras}</span>`;
    }).join(' ');
}

function titulosAnimados() {
    document.querySelectorAll('.dividir').forEach(titulo => {
        dividirTexto(titulo);
        const regla = titulo.parentElement.querySelector('.regla');
        alVer(titulo, () => {
            titulo.classList.add('visible');
            if (regla) regla.classList.add('visible');
        });
    });
    // Regla del inicio
    setTimeout(() => document.querySelector('.inicio > .regla').classList.add('visible'), 300);
}

// Revelado al hacer scroll con retraso escalonado entre hermanos
function revelarAlScroll() {
    const elementos = document.querySelectorAll('.revelar');
    elementos.forEach(el => {
        const hermanos = [...el.parentElement.children].filter(h => h.classList.contains('revelar'));
        el.style.setProperty('--retraso', (hermanos.indexOf(el) * 0.1) + 's');
    });

    const observador = new IntersectionObserver(entradas => {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visible');
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.12 });
    elementos.forEach(el => observador.observe(el));
}

// Frase del inicio: las palabras se encienden en secuencia
function declaracionAnimada() {
    const p = document.getElementById('declaracion');
    p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="palabra">${w}</span>`).join(' ');
    const palabras = p.querySelectorAll('.palabra');
    palabras.forEach((palabra, i) => {
        setTimeout(() => palabra.classList.add('on'), reducirMovimiento ? 0 : 1200 + i * 70);
    });
}

// ---------- Texto de rol (máquina de escribir) ----------
function rolesAnimados() {
    const destino = document.getElementById('rol-texto');
    const roles = [
        'Ingeniero de Sistemas',
        'Desarrollador Web · Angular · PHP · SQL',
        'IA aplicada al desarrollo',
        'Scrum · SFPC CertiProf'
    ];
    if (reducirMovimiento) return;

    let indice = 0, letra = roles[0].length, borrando = true;

    function tick() {
        const actual = roles[indice];
        if (borrando) {
            letra--;
            if (letra <= 0) { borrando = false; indice = (indice + 1) % roles.length; }
        } else {
            letra++;
            if (letra >= roles[indice].length) {
                borrando = true;
                destino.textContent = roles[indice];
                return setTimeout(tick, 2200);
            }
        }
        destino.textContent = (borrando ? actual : roles[indice]).slice(0, letra);
        setTimeout(tick, borrando ? 28 : 55);
    }
    setTimeout(tick, 3000);
}


// ---------- Footer ----------
function footerAnimado() {
    const logo = document.getElementById('footer-logo');
    alVer(logo, () => logo.classList.add('visible'), 0.5);

    const btnCopiar = document.getElementById('copiar-email');
    btnCopiar.addEventListener('click', () => {
        const email = btnCopiar.dataset.email;
        const listo = () => {
            btnCopiar.textContent = '¡Copiado!';
            btnCopiar.classList.remove('copiado');
            void btnCopiar.offsetWidth;
            btnCopiar.classList.add('copiado');
            setTimeout(() => { btnCopiar.textContent = 'Copiar'; }, 1800);
        };
        if (navigator.clipboard) {
            navigator.clipboard.writeText(email).then(listo, () => { location.href = 'mailto:' + email; });
        } else {
            location.href = 'mailto:' + email;
        }
    });
}

// =========================================================
// LIGHTBOX (galerías de proyectos)
// =========================================================
const galerias = {
    boa: {
        titulo: 'Sistema de Gestión de Herramientas - BOA',
        imagenes: [
            { src: 'Imagenes/web/S4.webp', caption: 'Inicio de sesión del sistema' },
            { src: 'Imagenes/web/S1.webp', caption: 'Dashboard general - Indicadores de herramientas' },
            { src: 'Imagenes/web/S2.webp', caption: 'Módulo de inventario' },
            { src: 'Imagenes/web/S3.webp', caption: 'Inventario - Ubicación por almacén, estante y nivel' }
        ]
    },
    soporte: {
        titulo: 'Soporte Técnico - BOA',
        imagenes: [
            { src: 'Imagenes/web/Soporte1.webp', caption: 'Hangar de mantenimiento de Boliviana de Aviación' },
            { src: 'Imagenes/web/Soporte2.webp', caption: 'Puesto de trabajo en el almacén' },
            { src: 'Imagenes/web/Soporte3.webp', caption: 'Plataforma del aeropuerto' },
            { src: 'Imagenes/web/Soporte4.webp', caption: 'Interior del hangar de mantenimiento' },
            { src: 'Imagenes/web/Soporte5.webp', caption: 'Oficinas de Boliviana de Aviación' },
            { src: 'Imagenes/web/Soporte6.webp', caption: 'Aeronave de BoA en plataforma' }
        ]
    }
};

const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lightbox-img');
const lbThumbs = document.getElementById('lightbox-thumbs');
let galeriaActual = null;
let indiceActual = 0;

function abrirGaleria(id, inicio = 0) {
    galeriaActual = galerias[id];
    document.getElementById('lightbox-titulo').textContent = galeriaActual.titulo;

    lbThumbs.innerHTML = '';
    galeriaActual.imagenes.forEach((img, i) => {
        const thumb = document.createElement('img');
        thumb.src = img.src;
        thumb.alt = img.caption;
        thumb.addEventListener('click', () => mostrarImagen(i));
        lbThumbs.appendChild(thumb);
    });

    mostrarImagen(inicio);
    lightbox.classList.add('abierto');
    document.body.classList.add('bloqueado');
}

function cerrarGaleria() {
    lightbox.classList.remove('abierto');
    document.body.classList.remove('bloqueado');
}

function mostrarImagen(indice) {
    const total = galeriaActual.imagenes.length;
    indiceActual = (indice + total) % total;
    const img = galeriaActual.imagenes[indiceActual];

    lbImg.src = img.src;
    lbImg.alt = img.caption;
    lbImg.classList.remove('cambio');
    void lbImg.offsetWidth; // reinicia la animación
    lbImg.classList.add('cambio');

    document.getElementById('lightbox-caption').textContent = img.caption;
    document.getElementById('lightbox-contador').textContent =
        String(indiceActual + 1).padStart(2, '0') + '/' + String(total).padStart(2, '0');
    lbThumbs.querySelectorAll('img').forEach((t, i) => t.classList.toggle('active', i === indiceActual));
}

// ---------- Proyectos: presentación automática + miniaturas ----------
document.querySelectorAll('.proyecto-dest').forEach(tarjeta => {
    const id = tarjeta.dataset.galeria;
    const imagenes = galerias[id].imagenes;
    const slides = tarjeta.querySelector('.dest-slides');
    const thumbs = tarjeta.querySelector('.dest-thumbs');
    const contador = tarjeta.querySelector('.dest-cont');
    const DURACION = 4000;
    let actual = 0, temporizador = null;

    slides.innerHTML = imagenes.map((img, i) =>
        `<img src="${img.src}" alt="${img.caption}" loading="lazy" class="${i === 0 ? 'activa' : ''}">`).join('');
    thumbs.innerHTML = imagenes.map((img, i) =>
        `<button type="button" class="${i === 0 ? 'activa' : ''}" aria-label="Ver: ${img.caption}"><img src="${img.src}" alt="" loading="lazy"></button>`).join('');
    const fotos = slides.querySelectorAll('img');
    const botones = thumbs.querySelectorAll('button');

    function ir(i) {
        actual = (i + imagenes.length) % imagenes.length;
        fotos.forEach((f, k) => f.classList.toggle('activa', k === actual));
        botones.forEach((b, k) => b.classList.toggle('activa', k === actual));
        contador.textContent = String(actual + 1).padStart(2, '0') + '/' + String(imagenes.length).padStart(2, '0');
    }
    function iniciar() {
        if (reducirMovimiento || temporizador) return;
        temporizador = setInterval(() => ir(actual + 1), DURACION);
        ir(actual);
    }
    function detener() {
        clearInterval(temporizador); temporizador = null;
    }
    ir(0);

    // Solo avanza cuando la tarjeta está en pantalla
    new IntersectionObserver(([e]) => e.isIntersecting ? iniciar() : detener(), { threshold: 0.35 }).observe(tarjeta);

    botones.forEach((b, i) => b.addEventListener('click', e => {
        e.stopPropagation();
        abrirGaleria(id, i);
    }));
    tarjeta.addEventListener('click', () => abrirGaleria(id, actual));
    tarjeta.addEventListener('keydown', e => {
        if (e.target !== tarjeta) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirGaleria(id, actual); }
    });
});

document.getElementById('lightbox-cerrar').addEventListener('click', cerrarGaleria);
document.getElementById('lightbox-prev').addEventListener('click', () => mostrarImagen(indiceActual - 1));
document.getElementById('lightbox-next').addEventListener('click', () => mostrarImagen(indiceActual + 1));
lightbox.addEventListener('click', e => { if (e.target === lightbox) cerrarGaleria(); });

document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('abierto')) return;
    if (e.key === 'Escape') cerrarGaleria();
    if (e.key === 'ArrowLeft') mostrarImagen(indiceActual - 1);
    if (e.key === 'ArrowRight') mostrarImagen(indiceActual + 1);
});

// =========================================================
// VISOR DE CERTIFICADOS (como un PDF, pero solo visualización)
// =========================================================
const certificados = [
        ['Título Profesional – Ingeniero de Sistemas · Ministerio de Educación, 2026'],
        ['Certificado de Egreso – Ingeniería de Sistemas · UAB, 2025'],
        ['Carta de Conformidad – Trabajo Dirigido · Boliviana de Aviación, 2026'],
        ['Certificado de Trabajo Dirigido – BoA · 824 horas (2025–2026)'],
        ['Certificado de Práctica Profesional – BoA · 345 horas (2025)'],
        ['Scrum Foundation Professional Certification (SFPC) · CertiProf, 2024'],
        ['III Convención Internacional en Ing. de Sistemas · UAB, 2025'],
        ['II Jornada de Actualización: Ethical Hacking en la Era Digital · UAB, 2024'],
        ['II Convención Internacional: Tendencias en Inteligencia Artificial · UAB, 2023'],
        ['I Jornada de Actualización en Ingeniería de Sistemas · UAB, 2023'],
        ['Diploma de Bachiller en Humanidades · 2020']
    ].map(([titulo], i) => ({
    src: 'Imagenes/Certificados/cert-' + String(i + 1).padStart(2, '0') + '.webp',
    titulo
}));

const visor = document.getElementById('visor');
const visorPaginas = document.getElementById('visor-paginas');

function abrirVisor() {
    if (!visorPaginas.children.length) {
        visorPaginas.innerHTML = certificados.map((c, i) => `
            <figure class="visor-pagina">
                <img src="${c.src}" alt="${c.titulo}" loading="${i < 2 ? 'eager' : 'lazy'}" draggable="false">
                <figcaption>${String(i + 1).padStart(2, '0')} · ${c.titulo}</figcaption>
            </figure>`).join('');
    }
    visorPaginas.scrollTop = 0;
    visor.classList.add('abierto');
    document.body.classList.add('bloqueado');
}

function cerrarVisor() {
    visor.classList.remove('abierto', 'protegiendo');
    document.body.classList.remove('bloqueado');
}

document.getElementById('ver-certificados').addEventListener('click', abrirVisor);
document.getElementById('visor-cerrar').addEventListener('click', cerrarVisor);
visor.addEventListener('click', e => { if (e.target === visor) cerrarVisor(); });
// Sin clic derecho, arrastre ni atajos de guardar/imprimir mientras el visor está abierto
['contextmenu', 'dragstart'].forEach(ev => visor.addEventListener(ev, e => e.preventDefault()));
document.addEventListener('keydown', e => {
    if (!visor.classList.contains('abierto')) return;
    if (e.key === 'Escape') cerrarVisor();
    if ((e.ctrlKey || e.metaKey) && ['s', 'p'].includes(e.key.toLowerCase())) e.preventDefault();
});

// ---------- Disuasión de capturas de pantalla ----------
// Un sitio web no puede bloquear capturas del sistema operativo ni del celular;
// esto tapa los certificados en los casos que el navegador sí puede detectar.
let escudoTimer = null;
function proteger(ms = 0) {
    if (!visor.classList.contains('abierto')) return;
    visor.classList.add('protegiendo');
    clearTimeout(escudoTimer);
    if (ms) escudoTimer = setTimeout(desproteger, ms);
}
function desproteger() {
    clearTimeout(escudoTimer);
    if (document.hasFocus() && !document.hidden) visor.classList.remove('protegiendo');
}
// Herramientas de recorte (Win+Shift+S, Cmd+Shift+4...) y cambiar de ventana quitan el foco
window.addEventListener('blur', () => proteger());
window.addEventListener('focus', desproteger);
document.addEventListener('visibilitychange', () => document.hidden ? proteger() : desproteger());
document.addEventListener('keydown', e => {
    if (!visor.classList.contains('abierto')) return;
    const atajoMac = e.metaKey && e.shiftKey && ['3', '4', '5', 's'].includes(e.key.toLowerCase());
    const atajoWin = e.key === 'Meta' || e.key === 'OS'; // tecla Windows (Win+Shift+S)
    if (e.key === 'PrintScreen' || atajoMac || atajoWin) proteger(2500);
});
document.addEventListener('keyup', e => {
    if (e.key !== 'PrintScreen' || !visor.classList.contains('abierto')) return;
    proteger(2500);
    // Intenta reemplazar lo que la tecla Imprimir Pantalla copió al portapapeles
    if (navigator.clipboard) navigator.clipboard.writeText('Contenido protegido - Gabriel Condori Rondo').catch(() => {});
});
// Al imprimir o guardar como PDF tampoco aparecen
window.addEventListener('beforeprint', () => proteger());
window.addEventListener('afterprint', desproteger);

// ---------- Inicio ----------
document.addEventListener('DOMContentLoaded', () => {
    titulosAnimados();
    revelarAlScroll();
    declaracionAnimada();
    rolesAnimados();
    footerAnimado();
    seccionActiva();
});
