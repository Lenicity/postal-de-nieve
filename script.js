// ---------- MODO ----------
if (location.hash === "#editar") {
    document.body.dataset.modo = "editor";
}

document.querySelector(".crear").addEventListener("click", () => {
    location.hash = "editar";
});

// ---------- FIGURITA ----------
const figuras = ["abeto", "muneco", "casa"];
const figuraElegida = new URLSearchParams(location.hash.slice(1)).get("f");
if (figuras.includes(figuraElegida)) {
    document.querySelector(".figurita").dataset.capa = "figurita-" + figuraElegida;
}

function anadirBocanadas(dibujo) {
    for (let i = 0; i < 8; i++) {
        const bocanada = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        bocanada.setAttribute("class", "bocanada");
        bocanada.setAttribute("cx", "560");
        bocanada.setAttribute("cy", "390");
        bocanada.setAttribute("r", "10");
        bocanada.style.setProperty("--retraso", i * 0.75 + "s");
        dibujo.appendChild(bocanada);
    }
}

// ---------- CAPAS ----------
async function cargarCapa(capa) {
    const respuesta = await fetch(`img/${capa.dataset.capa}.svg`);
    capa.innerHTML = await respuesta.text();
    if (capa.dataset.capa === "figurita-casa") {
        anadirBocanadas(capa.querySelector("svg"));
    }
}

document.querySelectorAll("[data-capa]").forEach(cargarCapa);

// ---------- NIEVE ----------
const lienzo = document.querySelector(".nieve");
const pincel = lienzo.getContext("2d");

const CENTRO_X = 498;
const CENTRO_Y = 451;
const RADIO = 262;
const SUELO = 652;
const copos = [];

function ajustarTamano() {
    const ancho = lienzo.clientWidth;
    lienzo.width = ancho * devicePixelRatio;
    lienzo.height = ancho * 1.2 * devicePixelRatio;
    const escala = lienzo.width / 1000;
    pincel.setTransform(escala, 0, 0, escala, 0, 0);
}

function crearCopos() {
    for (let i = 0; i < 300; i++) {
        copos.push({
            x: CENTRO_X - RADIO + Math.random() * RADIO * 2,
            y: CENTRO_Y - RADIO + Math.random() * (SUELO - CENTRO_Y + RADIO),
            tamano: 2 + Math.random() * 4,
            velocidad: 0.3 + Math.random() * 0.7,
            opacidad: 0.6 + Math.random() * 0.4,
            vaiven: Math.random() * 6.28,
            vx: 0,
            vy: 0,
        });
    }
}

function dibujar() {
    pincel.clearRect(0, 0, 1000, 1200);
    pincel.save();
    pincel.beginPath();
    pincel.arc(CENTRO_X, CENTRO_Y, RADIO, 0, Math.PI * 2);
    pincel.clip();

    for (const copo of copos) {
        const enElSuelo = copo.y >= SUELO - copo.tamano;

        if (!enElSuelo || copo.vy < 0) {
            copo.vx *= 0.97;
            copo.vy *= 0.97;
            copo.vaiven += 0.02;
            copo.x += copo.vx + Math.sin(copo.vaiven) * 0.3;
            copo.y += copo.vy + copo.velocidad;
        }

        const dx = copo.x - CENTRO_X;
        const dy = copo.y - CENTRO_Y;
        const distancia = Math.hypot(dx, dy);
        const limite = RADIO - copo.tamano;
        if (distancia > limite) {
            const nx = dx / distancia;
            const ny = dy / distancia;
            copo.x = CENTRO_X + nx * limite;
            copo.y = CENTRO_Y + ny * limite;
            const choque = copo.vx * nx + copo.vy * ny;
            if (choque > 0) {
                copo.vx -= 1.6 * choque * nx;
                copo.vy -= 1.6 * choque * ny;
            }
        }

        if (copo.y > SUELO - copo.tamano) {
            copo.y = SUELO - copo.tamano;
            copo.vx = 0;
            copo.vy = 0;
        }
        pincel.globalAlpha = copo.opacidad;
        pincel.fillStyle = "#FFFFFF";
        pincel.beginPath();
        pincel.arc(copo.x, copo.y, copo.tamano, 0, Math.PI * 2);
        pincel.fill();
    }

    pincel.restore();
    requestAnimationFrame(dibujar);
}

function puntoAlAzar() {
    while (true) {
        const angulo = Math.random() * Math.PI * 2;
        const distancia = Math.sqrt(Math.random()) * (RADIO - 10);
        const x = CENTRO_X + Math.cos(angulo) * distancia;
        const y = CENTRO_Y + Math.sin(angulo) * distancia;
        if (y < SUELO - 20) {
            return { x, y };
        }
    }
}

function agitar() {
    const giro = Math.random() < 0.5 ? -1 : 1;
    for (const copo of copos) {
        const destino = puntoAlAzar();
        copo.vx = (destino.x - copo.x) * 0.03 + giro * Math.random() * 2;
        copo.vy = (destino.y - copo.y) * 0.03 - 1;
    }
}

const bola = document.querySelector(".bola");
const tarjeta = document.querySelector(".tarjeta");
const anverso = document.querySelector(".anverso");
const reverso = document.querySelector(".reverso");
const botonLeer = document.querySelector(".leer");
const botonVolver = document.querySelector(".volver");
const botonAgitar = document.querySelector(".agitar");
let temporizador;

function balancear() {
    bola.animate(
        [
            { transform: "rotate(0deg)" },
            { transform: "rotate(-8deg)" },
            { transform: "rotate(6deg)" },
            { transform: "rotate(-3deg)" },
            { transform: "rotate(0deg)" },
        ],
        { duration: 800, easing: "ease-out" }
    );
}



function alAgitar() {
    agitar();
    sonarCascabeles();
    vibrar();
    balancear();
    tarjeta.classList.add("agitada");
    clearTimeout(temporizador);
    temporizador = setTimeout(() => tarjeta.classList.add("lista"), 2000);
}


botonAgitar.addEventListener("click", alAgitar);
document.querySelector(".zona-bola").addEventListener("click", alAgitar);
document.querySelector(".agitar-mini").addEventListener("click", alAgitar);
ajustarTamano();
crearCopos();
dibujar();
window.addEventListener("resize", ajustarTamano);

// ---------- GIRO ----------
function girar(mostrarReverso) {
    tarjeta.classList.toggle("girada", mostrarReverso);
    anverso.inert = mostrarReverso;
    reverso.inert = !mostrarReverso;
}

botonLeer.addEventListener("click", () => {
    girar(true);
    sonarPapel();
    tarjeta.classList.add("leida");
    botonVolver.focus();
    if (document.body.dataset.modo === "recibir") {
        contar("mensaje-leido");
    }
});

botonVolver.addEventListener("click", () => {
    girar(false);
    sonarPapel();
    botonLeer.focus();
});

// ---------- DATOS DEL ENLACE ----------
function actualizarColorBarra() {
    const color = getComputedStyle(document.body).getPropertyValue("--pagina").trim();
    document.querySelector('meta[name="theme-color"]').content = color;
}

function decodificar(texto) {
    const base64 = texto.replace(/-/g, "+").replace(/_/g, "/");
    const binario = atob(base64);
    const bytes = Uint8Array.from(binario, (letra) => letra.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function limpiarMensaje(texto) {
    let saltos = 0;
    return texto
        .replace(/\n{3,}/g, "\n\n")
        .replace(/\n/g, () => (++saltos <= 6 ? "\n" : " "));
}

const datos = new URLSearchParams(location.hash.slice(1));

if (datos.get("a") === "dia") {
    document.body.dataset.ambiente = "dia";
}

actualizarColorBarra();

if (datos.has("m")) {
    try {
        const mensaje = decodificar(datos.get("m"));
        const para = datos.get("p") || "";
        const de = datos.get("d") || "";

        document.body.dataset.modo = "recibir";
        document.querySelector(".titulo").textContent = "Tienes una bola de nieve";
        document.querySelector(".subtitulo").textContent = "Alguien ha pensado en ti estas Navidades";
        document.querySelector(".letrero").textContent = para || "Para ti";
        document.querySelector(".para").textContent = "Para: " + para;
        document.querySelector(".de").textContent = "De: " + de;
        document.querySelector(".para").hidden = !para;
        document.querySelector(".de").hidden = !de;
        document.querySelector(".mensaje").textContent = limpiarMensaje(mensaje);
    } catch {
        document.querySelector(".titulo").textContent = "Este enlace no funciona";
        document.querySelector(".subtitulo").textContent =
            "Puede que se haya cortado al copiarlo. Pide que te lo reenvíen o crea tu propia bola.";
    }
}
window.addEventListener("hashchange", () => location.reload());

// ---------- EDITOR ----------
const formulario = document.querySelector(".formulario");
const figurita = document.querySelector(".figurita");

function actualizarVistaPrevia() {
    const ambiente = formulario.ambiente.value;
    const figura = formulario.figura.value;
    const para = formulario.para.value.trim();
    const de = formulario.de.value.trim();
    const mensaje = formulario.mensaje.value.trim();

    document.body.dataset.ambiente = ambiente === "dia" ? "dia" : "";

    actualizarColorBarra();

    if (figurita.dataset.capa !== "figurita-" + figura) {
        figurita.dataset.capa = "figurita-" + figura;
        cargarCapa(figurita);
    }

    document.querySelector(".letrero").textContent = para || "Para ti";
    document.querySelector(".para").textContent = "Para: " + para;
    document.querySelector(".de").textContent = "De: " + de;
    document.querySelector(".para").hidden = !para;
    document.querySelector(".de").hidden = !de;
    document.querySelector(".mensaje").textContent = limpiarMensaje(mensaje) || "Aquí aparecerá tu mensaje";

    formulario.querySelectorAll(".campo").forEach((campo) => {
        const entrada = campo.querySelector("input, textarea");
        campo.querySelector(".contador").textContent =
            entrada.value.length + "/" + entrada.maxLength + " caracteres";
    });
}

if (document.body.dataset.modo === "editor") {
    actualizarVistaPrevia();
    formulario.addEventListener("input", actualizarVistaPrevia);

    formulario.addEventListener("focusin", (evento) => {
        const campo = evento.target;
        const mostrarReverso = campo.name === "de" || campo.name === "mensaje";
        girar(mostrarReverso);
    });

    document.querySelector(".girar-vista").addEventListener("click", () => {
        girar(!tarjeta.classList.contains("girada"));
    });
}

// ---------- PANEL DESPLEGABLE ----------
const panel = document.querySelector(".panel");
const asa = document.querySelector(".asa");
let inicioY = null;
let inicioPosicion = 0;
let arrastrado = false;

function alturaVisible(estado) {
    if (estado === "completo") return panel.offsetHeight;
    if (estado === "plegado") return asa.offsetHeight;
    return Math.min(400, window.innerHeight * 0.55);
}

function ponerPanel(estado) {
    document.body.dataset.panel = estado;
    formulario.inert = estado === "plegado";
    asa.setAttribute("aria-expanded", String(estado !== "plegado"));
    asa.setAttribute("aria-label", estado === "plegado" ? "Desplegar el panel" : "Plegar el panel");
    if (estado !== "completo") {
        panel.scrollTop = 0;
    }
}

if (document.body.dataset.modo === "editor") {
    ponerPanel("medio");
}

asa.addEventListener("click", () => {
    if (arrastrado) {
        arrastrado = false;
        return;
    }
    ponerPanel(document.body.dataset.panel === "plegado" ? "medio" : "plegado");
});

asa.addEventListener("pointerdown", (evento) => {
    inicioY = evento.clientY;
    inicioPosicion = panel.offsetHeight - alturaVisible(document.body.dataset.panel);
    arrastrado = false;
    asa.setPointerCapture(evento.pointerId);
    panel.style.transition = "none";
});

asa.addEventListener("pointermove", (evento) => {
    if (inicioY === null) return;
    const recorrido = evento.clientY - inicioY;
    if (Math.abs(recorrido) > 6) arrastrado = true;
    const maximo = panel.offsetHeight - asa.offsetHeight;
    const y = Math.min(Math.max(inicioPosicion + recorrido, 0), maximo);
    panel.style.transform = "translateY(" + y + "px)";
});

function soltarAsa(evento) {
    if (inicioY === null) return;
    const recorrido = evento.clientY - inicioY;
    inicioY = null;
    panel.style.transition = "";
    panel.style.transform = "";
    if (!arrastrado) return;

    // Se queda en la altura más cercana a donde se ha soltado
    const y = inicioPosicion + recorrido;
    let elegido = "medio";
    let distancia = Infinity;
    ["completo", "medio", "plegado"].forEach((estado) => {
        const d = Math.abs(panel.offsetHeight - alturaVisible(estado) - y);
        if (d < distancia) {
            distancia = d;
            elegido = estado;
        }
    });
    ponerPanel(elegido);
}

asa.addEventListener("pointerup", soltarAsa);
asa.addEventListener("pointercancel", soltarAsa);

// Al escribir, o al bajar por el formulario, el panel sube del todo
formulario.addEventListener("focusin", (evento) => {
    if (evento.target.matches("input:not([type='radio']), textarea")) {
        ponerPanel("completo");
    }
});

panel.addEventListener("scroll", () => {
    if (document.body.dataset.panel === "medio" && panel.scrollTop > 10) {
        ponerPanel("completo");
    }
});

// ---------- GENERAR Y COMPARTIR ----------
let enlace = "";

function codificar(texto) {
    const bytes = new TextEncoder().encode(texto);
    const binario = String.fromCharCode(...bytes);
    return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function crearEnlace() {
    const datosEnlace = new URLSearchParams();
    if (formulario.ambiente.value === "dia") {
        datosEnlace.set("a", "dia");
    }
    datosEnlace.set("f", formulario.figura.value);
    if (formulario.para.value.trim()) {
        datosEnlace.set("p", formulario.para.value.trim());
    }
    if (formulario.de.value.trim()) {
        datosEnlace.set("d", formulario.de.value.trim());
    }
    datosEnlace.set("m", codificar(formulario.mensaje.value.trim()));
    return location.origin + location.pathname + "#" + datosEnlace.toString();
}

function mostrarAviso(texto) {
    const aviso = document.querySelector(".aviso");
    aviso.textContent = texto;
    aviso.classList.add("visible");
    setTimeout(() => aviso.classList.remove("visible"), 2000);
}

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    enlace = crearEnlace();
    contar("bola-creada");


    const para = formulario.para.value.trim();
    document.querySelector(".compartir-titulo").textContent =
        para ? "Así la verá " + para : "Así se verá tu bola";

    girar(false);
    tarjeta.classList.remove("agitada", "lista", "leida");
    document.body.dataset.modo = "compartir";
    window.scrollTo(0, 0);
    document.querySelector(".compartir-titulo").focus();
});

document.querySelector(".volver-editar").addEventListener("click", () => {
    document.body.dataset.modo = "editor";
    girar(false);
});

document.querySelector(".copiar-boton").addEventListener("click", async () => {
    await navigator.clipboard.writeText(enlace);
    mostrarAviso("¡Enlace copiado!");
});

const botonCompartir = document.querySelector(".compartir-boton");
if (!navigator.share) {
    botonCompartir.hidden = true;
}
botonCompartir.addEventListener("click", () => {
    navigator.share({
        title: "Una bola de nieve para ti",
        text: "Agítala para leer tu mensaje 🎄",
        url: enlace,
    });
});

// ---------- AGITAR CON EL MÓVIL ----------
const SENSIBILIDAD = 12;
let ultimaSacudida = 0;

function alMoverMovil(evento) {
    if (document.body.dataset.modo === "editor") {
        return;
    }

    let fuerza;
    const a = evento.acceleration;
    if (a && a.x !== null) {
        fuerza = Math.hypot(a.x, a.y, a.z);
    } else {
        const g = evento.accelerationIncludingGravity;
        if (!g || g.x === null) {
            return;
        }
        fuerza = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.81);
    }

    const ahora = Date.now();
    if (document.body.classList.contains("envuelta")) {
        return;
    }
    if (fuerza > SENSIBILIDAD && ahora - ultimaSacudida > 1000) {
        ultimaSacudida = ahora;
        alAgitar();
    }
}

async function activarSensor() {
    if (typeof DeviceMotionEvent === "undefined") {
        return;
    }
    if (typeof DeviceMotionEvent.requestPermission === "function") {
        try {
            const permiso = await DeviceMotionEvent.requestPermission();
            if (permiso !== "granted") {
                return;
            }
        } catch {
            return;
        }
    }
    window.addEventListener("devicemotion", alMoverMovil);
}

activarSensor();
botonAgitar.addEventListener("click", activarSensor, { once: true });
document.querySelector(".zona-bola").addEventListener("click", activarSensor, { once: true });

// ---------- SONIDO Y VIBRACIÓN ----------
const botonSonido = document.querySelector(".sonido");
let audio = null;
let sonidoActivo = true;

try {
    sonidoActivo = localStorage.getItem("sonido") !== "no";
} catch { }

function contextoAudio() {
    if (!audio) {
        audio = new AudioContext();
    }
    if (audio.state === "suspended") {
        audio.resume();
    }
    return audio;
}

function campanita(ctx, inicio, frecuencia, volumen) {
    [1, 2.76, 5.4].forEach((multiplo, i) => {
        const oscilador = ctx.createOscillator();
        const ganancia = ctx.createGain();
        const duracion = 0.8 / (i + 1);
        oscilador.frequency.value = frecuencia * multiplo;
        ganancia.gain.setValueAtTime(0.0001, inicio);
        ganancia.gain.exponentialRampToValueAtTime(volumen / (i + 1.5), inicio + 0.005);
        ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
        oscilador.connect(ganancia).connect(ctx.destination);
        oscilador.start(inicio);
        oscilador.stop(inicio + duracion + 0.05);
    });
}

function sonarCascabeles() {
    if (!sonidoActivo) return;
    const ctx = contextoAudio();
    const ahora = ctx.currentTime;
    for (let i = 0; i < 12; i++) {
        const momento = ahora + Math.random() * 0.8;
        const frecuencia = 1800 + Math.random() * 1400;
        campanita(ctx, momento, frecuencia, 0.05);
    }
}

const archivoPagina = fetch("sonidos/pagina.mp3").then((respuesta) => respuesta.arrayBuffer());
let paginaLista = null;

async function sonarPapel() {
    if (!sonidoActivo) return;
    const ctx = contextoAudio();
    try {
        if (!paginaLista) {
            paginaLista = archivoPagina.then((datos) => ctx.decodeAudioData(datos));
        }
        const fuente = ctx.createBufferSource();
        fuente.buffer = await paginaLista;
        fuente.connect(ctx.destination);
        fuente.start();
    } catch { }
}

function vibrar() {
    if (sonidoActivo && navigator.vibrate) {
        navigator.vibrate([70, 40, 70, 40, 120]);
    }
}

function actualizarBotonSonido() {
    botonSonido.setAttribute("aria-pressed", String(sonidoActivo));
}

botonSonido.addEventListener("click", () => {
    sonidoActivo = !sonidoActivo;
    try {
        localStorage.setItem("sonido", sonidoActivo ? "si" : "no");
    } catch { }
    actualizarBotonSonido();
});

actualizarBotonSonido();

// ---------- REGALO ----------
const botonRegalo = document.querySelector(".regalo");

if (document.body.dataset.modo === "recibir") {
    document.body.classList.add("envuelta");
    document.querySelector(".subtitulo").textContent = "Toca el regalo para abrirlo";
    tarjeta.inert = true;
}

botonRegalo.addEventListener("click", () => {
    document.body.classList.add("abriendo");
    contar("regalo-abierto");
    document.querySelector(".subtitulo").textContent = "Alguien ha pensado en ti estas Navidades";
    tarjeta.inert = false;
    sonarPapel();
    activarSensor();

    setTimeout(() => {
        document.body.classList.remove("envuelta", "abriendo");
        botonAgitar.focus({ preventScroll: true });
    }, 1300);
});

// ---------- CONTADOR ANÓNIMO ----------
function contar(evento) {
    if (window.umami) {
        window.umami.track(evento);
    }
}