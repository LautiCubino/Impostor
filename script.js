let jugadores = [];
let roles = [];
let vivos = [];
let jugadorActual = 0;
let votos = {};
let juegoTerminado = false;

// Colores para los avatares
const colores = ['#e74c3c','#3498db','#f1c40f','#9b59b6','#1abc9c','#e67e22','#2ecc71','#95a5a6','#d35400','#34495e','#16a085','#c0392b'];

function mostrarPantalla(id) {
    document.querySelectorAll(".pantalla").forEach(p => p.classList.remove("activa"));
    document.getElementById(id).classList.add("activa");
}

function iniciarJuego() {
    const cantidad = parseInt(document.getElementById("cantidad-jugadores").value);
    jugadores = Array.from({ length: cantidad }, (_, i) => `Jugador ${i + 1}`);
    vivos = [...jugadores];
    juegoTerminado = false;
    roles = asignarRoles(cantidad);
    jugadorActual = 0;
    
    // Preparar pantalla del primer jugador sin mostrar el rol
    mostrarPantalla("pantalla-roles");
    document.getElementById("titulo-jugador").textContent = jugadores[jugadorActual];
    document.getElementById("rol-jugador").textContent = 'Presione "Mostrar rol" para ver su rol';
    document.getElementById("avatar-jugador").style.backgroundColor = "gray";
    document.getElementById("btn-mostrar").disabled = false;
    document.getElementById("btn-siguiente").disabled = true;
}

function asignarRoles(cantidad) {
    let roles = Array(cantidad).fill("Ciudadano");
    roles[Math.floor(Math.random() * cantidad)] = "Impostor";
    return roles;
}

// Animación de tipeo
function typeEffect(element, text, speed = 50) {
    element.textContent = "";
    let i = 0;
    let timer = setInterval(() => {
        element.textContent += text[i];
        i++;
        if (i >= text.length) clearInterval(timer);
    }, speed);
}

// Mostrar rol y avatar
function mostrarRol() {
    const rolElemento = document.getElementById("rol-jugador");
    const avatar = document.getElementById("avatar-jugador");

    // Mostrar avatar
    avatar.style.backgroundColor = colores[jugadorActual % colores.length];
    avatar.style.transform = 'scale(1.2)';
    setTimeout(() => avatar.style.transform = 'scale(1)', 500);

    // Animación de tipeo del rol
    typeEffect(rolElemento, roles[jugadorActual], 100);

    // Habilitar botón "Siguiente" y deshabilitar "Mostrar rol"
    document.getElementById("btn-siguiente").disabled = false;
    document.getElementById("btn-mostrar").disabled = true;
}

function siguienteJugador() {
    // Preparar pantalla para siguiente jugador
    jugadorActual++;
    if (jugadorActual < jugadores.length) {
        const rolElemento = document.getElementById("rol-jugador");
        rolElemento.textContent = "Presione \"Mostrar rol\" para ver su rol";
        // Deshabilitar "Siguiente" hasta que muestren el rol
        document.getElementById("btn-siguiente").disabled = true;
        document.getElementById("btn-mostrar").disabled = false;
        // Cambiar nombre del jugador
        document.getElementById("titulo-jugador").textContent = jugadores[jugadorActual];
        // Cambiar avatar a gris temporalmente
        const avatar = document.getElementById("avatar-jugador");
        avatar.style.backgroundColor = "gray";
    } else {
        // Todos los jugadores ya vieron su rol → iniciar votación
        iniciarVotacion();
    }
}


// Iniciar votación con tarjetas de colores
function iniciarVotacion() {
    mostrarPantalla("pantalla-votacion");
    const lista = document.getElementById("lista-votacion");
    lista.innerHTML = "";
    votos = {};

    vivos.forEach((jugador, index) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.textContent = jugador;
        btn.style.backgroundColor = colores[index % colores.length];
        btn.onclick = () => votar(index);
        li.appendChild(btn);
        lista.appendChild(li);
    });
}

function votar(indice) {
    votos[indice] = (votos[indice] || 0) + 1;
    if (Object.values(votos).reduce((a,b) => a+b, 0) === vivos.length) {
        mostrarResultados();
    }
}

function mostrarResultados() {
    mostrarPantalla("pantalla-resultados");

    let expulsadoIndex = Object.keys(votos).reduce((a,b) => votos[a] > votos[b] ? a : b);
    let expulsado = vivos[expulsadoIndex];
    let rolExpulsado = roles[jugadores.indexOf(expulsado)];

    vivos = vivos.filter(j => j !== expulsado);

    const resultado = document.getElementById("resultado-expulsado");
    resultado.textContent = `${expulsado} fue expulsado. Era ${rolExpulsado}.`;
    resultado.style.color = colores[expulsadoIndex % colores.length];

    let impostores = vivos.filter(j => roles[jugadores.indexOf(j)] === "Impostor").length;
    let ciudadanos = vivos.length - impostores;

    const estado = document.getElementById("estado-juego");
    if (impostores === 0) {
        estado.textContent = "¡Los ciudadanos ganaron! 🎉";
        juegoTerminado = true;
    } else if (impostores >= ciudadanos) {
        estado.textContent = "¡El impostor ganó! 👹";
        juegoTerminado = true;
    } else {
        estado.textContent = "La partida sigue...";
    }

    document.getElementById("btn-continuar").style.display = juegoTerminado ? "none" : "inline-block";
    document.getElementById("btn-reiniciar").style.display = juegoTerminado ? "inline-block" : "none";
}

function continuarJuego() {
    if (!juegoTerminado) {
        jugadorActual = 0;
        iniciarVotacion();
    }
}

function reiniciar() {
    mostrarPantalla("pantalla-inicio");
}
