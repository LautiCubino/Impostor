let jugadores = [];
let roles = [];
let vivos = [];
let jugadorActual = 0;
let votos = {};
let juegoTerminado = false;
let tematica = "futbolista";
let personajesAsignados = {};

// Colores únicos para los avatares
const colores = ['#e74c3c','#3498db','#f1c40f','#9b59b6','#1abc9c','#e67e22','#2ecc71','#95a5a6','#d35400','#34495e','#16a085','#c0392b'];

// Personajes por temática
const personajesPorTematica = {
    futbolista: ["Messi","Cristiano Ronaldo","Neymar","Mbappé","Kane","Lewandowski","Salah","Modric","De Bruyne","Haaland","Vinicius","Griezmann","Lautaro","Dybala","Ramos","Pogba","Sterling","Kante","Foden","Son"],
    superheroe: ["Spiderman","Batman","Ironman","Wonder Woman","Thor","Hulk","Superman","Flash","Aquaman","Capitan America"],
    animales: ["Tigre","Elefante","Lobo","Delfín","Águila","Pantera","Oso","Cebra","Jirafa","León"]
};

function mostrarPantalla(id) {
    document.querySelectorAll(".pantalla").forEach(p => p.classList.remove("activa"));
    document.getElementById(id).classList.add("activa");
}

function iniciarJuego() {
    const cantidad = parseInt(document.getElementById("cantidad-jugadores").value);
    tematica = document.getElementById("tematica").value;
    jugadores = Array.from({ length: cantidad }, (_, i) => `Jugador ${i + 1}`);
    vivos = [...jugadores];
    juegoTerminado = false;

    // Asignar roles: todos ciudadanos, 1 impostor
    roles = Array(cantidad).fill("Ciudadano"); 
    let impostorIndex = Math.floor(Math.random() * cantidad);
    roles[impostorIndex] = "Impostor";

    // Asignar personajes de la temática
    // Elegir un personaje random para todos los ciudadanos
    let personajes = personajesPorTematica[tematica];
    let personajeRandom = personajes[Math.floor(Math.random() * personajes.length)];

    personajesAsignados = {};
    vivos.forEach((jugador, index) => {
        if(roles[index] !== "Impostor") {
            personajesAsignados[jugador] = personajeRandom; // mismo personaje para todos
        } else {
            personajesAsignados[jugador] = null; // impostor no tiene personaje
        }
    });

    jugadorActual = 0;

    mostrarPantalla("pantalla-roles");
    document.getElementById("titulo-jugador").textContent = jugadores[jugadorActual];
    document.getElementById("rol-jugador").textContent = 'Presione "Mostrar rol" para ver su rol';
    document.getElementById("personaje-jugador").textContent = '';
    document.getElementById("avatar-jugador").style.backgroundColor = colores[jugadorActual % colores.length];
    document.getElementById("btn-mostrar").disabled = false;
    document.getElementById("btn-siguiente").disabled = true;
}

function typeEffect(element, text, speed = 50) {
    element.textContent = "";
    let i = 0;
    let timer = setInterval(() => {
        element.textContent += text[i];
        i++;
        if (i >= text.length) clearInterval(timer);
    }, speed);
}

function mostrarRol() {
    const rolElemento = document.getElementById("rol-jugador");
    const personajeElemento = document.getElementById("personaje-jugador");
    const avatar = document.getElementById("avatar-jugador");

    avatar.style.backgroundColor = colores[jugadorActual % colores.length];
    avatar.style.transform = 'scale(1.2)';
    setTimeout(() => avatar.style.transform = 'scale(1)', 500);

    typeEffect(rolElemento, roles[jugadorActual], 100);

    let personaje = personajesAsignados[jugadores[jugadorActual]];
    if(personaje) {
        typeEffect(personajeElemento, personaje, 100);
    } else {
        personajeElemento.textContent = "";
    }

    document.getElementById("btn-siguiente").disabled = false;
    document.getElementById("btn-mostrar").disabled = true;
}

function siguienteJugador() {
    jugadorActual++;
    if (jugadorActual < jugadores.length) {
        const rolElemento = document.getElementById("rol-jugador");
        const personajeElemento = document.getElementById("personaje-jugador");
        rolElemento.textContent = 'Presione "Mostrar rol" para ver su rol';
        personajeElemento.textContent = '';
        document.getElementById("btn-siguiente").disabled = true;
        document.getElementById("btn-mostrar").disabled = false;
        document.getElementById("titulo-jugador").textContent = jugadores[jugadorActual];
        document.getElementById("avatar-jugador").style.backgroundColor = colores[jugadorActual % colores.length];
    } else {
        iniciarVotacion();
    }
}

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

    if(rolExpulsado === "Impostor") {
        resultado.textContent = `${expulsado} fue expulsado. Era el impostor 😈`;
    } else {
        resultado.textContent = `${expulsado} fue expulsado. No era impostor ✅`;
    }
    resultado.style.color = colores[expulsadoIndex % colores.length];

    let impostores = vivos.filter(j => roles[jugadores.indexOf(j)] === "Impostor").length;
    let ciudadanos = vivos.length - impostores;

    const estado = document.getElementById("estado-juego");
    if(impostores === 0){
        estado.textContent = "¡Los ciudadanos ganaron! 🎉";
        juegoTerminado = true;
    } else if(impostores >= ciudadanos){
        estado.textContent = "¡El impostor ganó! 👹";
        juegoTerminado = true;
    } else {
        estado.textContent = "La partida sigue...";
        juegoTerminado = false;
    }

    document.getElementById("btn-continuar").style.display = juegoTerminado ? "none" : "inline-block";
    document.getElementById("btn-reiniciar").style.display = juegoTerminado ? "inline-block" : "none";
}

function continuarJuego() {
    if(!juegoTerminado){
        jugadorActual = 0;
        iniciarVotacion();
    }
}

function reiniciar() {
    mostrarPantalla("pantalla-inicio");
}



