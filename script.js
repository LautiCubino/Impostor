let jugadores = [];
let roles = [];
let vivos = [];
let jugadorActual = 0;
let votos = {};
let juegoTerminado = false;

// Función para mostrar la pantalla deseada
function mostrarPantalla(id) {
    document.querySelectorAll(".pantalla").forEach(p => p.classList.remove("activa"));
    document.getElementById(id).classList.add("activa");
}

// Iniciar juego
function iniciarJuego() {
    const cantidad = parseInt(document.getElementById("cantidad-jugadores").value);
    jugadores = Array.from({ length: cantidad }, (_, i) => `Jugador ${i + 1}`);
    vivos = [...jugadores];
    juegoTerminado = false;

    roles = asignarRoles(cantidad);
    jugadorActual = 0;
    mostrarPantalla("pantalla-roles");
    mostrarRol();
}

// Asignar roles (1 impostor y el resto ciudadanos)
function asignarRoles(cantidad) {
    let roles = Array(cantidad).fill("Ciudadano");
    roles[Math.floor(Math.random() * cantidad)] = "Impostor";
    return roles;
}

// Mostrar rol de jugador actual
function mostrarRol() {
    document.getElementById("titulo-jugador").textContent = jugadores[jugadorActual];
    document.getElementById("rol-jugador").textContent = "Presiona siguiente para revelar tu rol...";

    setTimeout(() => {
        document.getElementById("rol-jugador").textContent = roles[jugadorActual];
    }, 2000);
}

// Pasar al siguiente jugador o iniciar votación
function siguienteJugador() {
    jugadorActual++;
    if (jugadorActual < jugadores.length) {
        mostrarRol();
    } else {
        iniciarVotacion();
    }
}

// Iniciar votación
function iniciarVotacion() {
    mostrarPantalla("pantalla-votacion");
    const lista = document.getElementById("lista-votacion");
    lista.innerHTML = "";
    votos = {};

    vivos.forEach((jugador, index) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.textContent = `Expulsar a ${jugador}`;
        btn.onclick = () => votar(index);
        li.appendChild(btn);
        lista.appendChild(li);
    });
}

// Registrar votos
function votar(indice) {
    votos[indice] = (votos[indice] || 0) + 1;

    if (Object.values(votos).reduce((a, b) => a + b, 0) === vivos.length) {
        mostrarResultados();
    }
}

// Mostrar resultados de votación
function mostrarResultados() {
    mostrarPantalla("pantalla-resultados");

    let expulsadoIndex = Object.keys(votos).reduce((a, b) => votos[a] > votos[b] ? a : b);
    let expulsado = vivos[expulsadoIndex];
    let rolExpulsado = roles[jugadores.indexOf(expulsado)];

    // Eliminar jugador expulsado
    vivos = vivos.filter(j => j !== expulsado);

    document.getElementById("resultado-expulsado").textContent =
        `${expulsado} fue expulsado. Era ${rolExpulsado}.`;

    // Chequear condiciones de victoria
    let impostores = vivos.filter(j => roles[jugadores.indexOf(j)] === "Impostor").length;
    let ciudadanos = vivos.length - impostores;

    if (impostores === 0) {
        document.getElementById("estado-juego").textContent = "¡Los ciudadanos ganaron! 🎉";
        juegoTerminado = true;
    } else if (impostores >= ciudadanos) {
        document.getElementById("estado-juego").textContent = "¡El impostor ganó! 👹";
        juegoTerminado = true;
    } else {
        document.getElementById("estado-juego").textContent = "La partida sigue...";
    }

    document.getElementById("btn-continuar").style.display = juegoTerminado ? "none" : "inline-block";
    document.getElementById("btn-reiniciar").style.display = juegoTerminado ? "inline-block" : "none";
}

// Continuar juego a la siguiente ronda
function continuarJuego() {
    if (!juegoTerminado) {
        jugadorActual = 0;
        iniciarVotacion();
    }
}

// Reiniciar juego
function reiniciar() {
    mostrarPantalla("pantalla-inicio");
}
