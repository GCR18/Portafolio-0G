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
        'Ingeniero de Sistemas - Estudiante',
        'Desarrollador Web · Angular · PHP · PXP',
        'Soporte Técnico · BoA',
        'Scrum Master · CertiProf'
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

// ---------- Contadores y barras de habilidades ----------
function contar(elemento, fin, sufijo = '', duracion = 1500) {
    if (reducirMovimiento) { elemento.textContent = fin + sufijo; return; }
    const inicio = performance.now();
    function paso(ahora) {
        const t = Math.min((ahora - inicio) / duracion, 1);
        elemento.textContent = Math.round(fin * (1 - Math.pow(1 - t, 3))) + sufijo;
        if (t < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
}

function animarHabilidades() {
    document.querySelectorAll('.skills-grid .caja').forEach(caja => {
        alVer(caja, () => {
            caja.querySelectorAll('.skill').forEach((skill, i) => {
                const nivel = +skill.dataset.nivel;
                setTimeout(() => {
                    skill.querySelector('.barra span').style.width = nivel + '%';
                    contar(skill.querySelector('b'), nivel, '%');
                }, 300 + i * 120);
            });
        }, 0.3);
    });
}

// ---------- Filtros del portfolio ----------
function filtrosPortfolio() {
    const botones = document.querySelectorAll('#filtros .pastilla');
    const proyectos = document.querySelectorAll('#galeria .proyecto');

    botones.forEach(boton => {
        boton.addEventListener('click', () => {
            const filtro = boton.dataset.filtro;
            botones.forEach(b => b.classList.toggle('activa', b === boton));

            // Salida
            proyectos.forEach(p => p.classList.add('saliendo'));
            setTimeout(() => {
                proyectos.forEach((p, i) => {
                    const categorias = p.dataset.categoria.split(' ');
                    const mostrar = filtro === 'todos' || categorias.includes(filtro) || categorias.includes('todos');
                    p.classList.toggle('oculto', !mostrar);
                    p.classList.remove('visible');
                    p.style.setProperty('--retraso', (i * 0.07) + 's');
                });
                // Entrada
                requestAnimationFrame(() => requestAnimationFrame(() => {
                    proyectos.forEach(p => {
                        p.classList.remove('saliendo');
                        if (!p.classList.contains('oculto')) p.classList.add('visible');
                    });
                }));
            }, 300);
        });
    });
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
            { src: 'Imagenes/B1.png', caption: 'Vista principal del sistema - Dashboard y módulo de gestión de herramientas' },
            { src: 'Imagenes/B2.png', caption: 'Módulo de gestión - Control de inventario y trazabilidad' },
            { src: 'Imagenes/B3.png', caption: 'Panel de reportes - Análisis y auditoría de movimientos' }
        ]
    },
    1: {
        titulo: 'Tienda Online',
        imagenes: [
            { src: 'Imagenes/Proyecto1.png', caption: 'Página principal de la tienda online' },
            { src: 'Imagenes/Proyecto1.png', caption: 'Vista detallada del sistema' },
            { src: 'Imagenes/Proyecto1.png', caption: 'Panel de administración' }
        ]
    },
    2: {
        titulo: 'Soporte Técnico - BOA',
        imagenes: [
            { src: 'Imagenes/Config.jpeg', caption: 'Configuración y mantenimiento de equipos' },
            { src: 'Imagenes/F4.jpg', caption: 'Soporte técnico especializado' },
            { src: 'Imagenes/F5.jpg', caption: 'Mantenimiento preventivo' },
            { src: 'Imagenes/F3.jpg', caption: 'Instalación de sistemas' }
        ]
    },
    3: {
        titulo: 'Restaurante Web',
        imagenes: [
            { src: 'Imagenes/Proyecto2.png', caption: 'Página principal del restaurante' },
            { src: 'Imagenes/Proyecto2.png', caption: 'Menú interactivo' },
            { src: 'Imagenes/Proyecto2.png', caption: 'Sistema de reservas' }
        ]
    }
};

const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lightbox-img');
const lbThumbs = document.getElementById('lightbox-thumbs');
let galeriaActual = null;
let indiceActual = 0;

function abrirGaleria(id) {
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

    mostrarImagen(0);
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

document.querySelectorAll('.proyecto[data-galeria]').forEach(tarjeta => {
    tarjeta.addEventListener('click', () => abrirGaleria(tarjeta.dataset.galeria));
    tarjeta.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirGaleria(tarjeta.dataset.galeria); }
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

// ---------- Inicio ----------
document.addEventListener('DOMContentLoaded', () => {
    titulosAnimados();
    revelarAlScroll();
    declaracionAnimada();
    rolesAnimados();
    animarHabilidades();
    filtrosPortfolio();
    footerAnimado();
    seccionActiva();
});
