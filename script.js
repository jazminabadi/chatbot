
// Elementos principales de la interfaz
const zonaChat = document.getElementById("zona de chat");
const zonaEscritura = document.getElementById("zona de escritura");
const opciones = document.getElementById("opciones");

// Memoria temporal de las elecciones
const memoria = {
    tipo: "",
    marca: "",
    presupuesto: ""
};

// Árbol de conversación
let arbol = {};

// Mostrar un mensaje del bot
function mostrarMensaje(texto) {
    const mensaje = document.createElement("div");

    mensaje.className = "mensaje mensaje-bot";
    mensaje.textContent = texto;

    zonaChat.appendChild(mensaje);
    zonaChat.scrollTop = zonaChat.scrollHeight;
}

// Reemplazar los datos recordados en los textos
function personalizarTexto(texto) {
    return texto.replace(/\{\{(\w+)\}\}/g, (coincidencia, campo) => {
        return memoria[campo] || "Todavía no elegiste";
    });
}

// Mostrar las opciones disponibles
function mostrarOpciones(nodo) {
    opciones.innerHTML = "";

    nodo.opciones.forEach(opcion => {
        const boton = document.createElement("button");

        boton.textContent = opcion.texto;
        boton.className = "opcion";

        if (opcion.terminar) {
            boton.classList.add("terminar");
        }

        boton.addEventListener("click", () => {
            // Guardar la elección de la persona
            if (opcion.guardar) {
                memoria[opcion.guardar.campo] =
                    opcion.guardar.valor;
            }

            // Reiniciar la conversación
            if (opcion.reiniciar) {
                reiniciar();
                return;
            }

            // Ir al siguiente nodo
            mostrarNodo(opcion.siguiente);
        });

        opciones.appendChild(boton);
    });
}

// Mostrar un nodo del árbol
function mostrarNodo(id) {
    const nodo = arbol[id];

    if (!nodo) {
        mostrarMensaje("No se encontró esta opción.");
        return;
    }

    mostrarMensaje(personalizarTexto(nodo.texto));
    mostrarOpciones(nodo);
}

// Volver a empezar
function reiniciar() {
    memoria.tipo = "";
    memoria.marca = "";
    memoria.presupuesto = "";

    zonaChat.innerHTML = "";

    mostrarNodo("inicio");
}

// Comprobar que todos los saltos existan
function validarArbol(datos) {
    for (const nodo of Object.values(datos)) {
        if (!nodo.id || typeof nodo.texto !== "string" ||
            !Array.isArray(nodo.opciones) ||
            nodo.opciones.length === 0) {
            throw new Error("El árbol contiene un nodo incompleto.");
        }

        for (const opcion of nodo.opciones) {
            if (!opcion.texto ||
                (!opcion.reiniciar && !datos[opcion.siguiente])) {
                throw new Error("Hay una opción sin destino válido.");
            }
        }
    }

    if (!datos.inicio) {
        throw new Error("No existe el menú principal.");
    }
}

// Cargar el archivo JSON
async function iniciar() {
    try {
        const respuesta = await fetch("arbol_decision.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el archivo.");
        }

        arbol = await respuesta.json();

        validarArbol(arbol);
        mostrarNodo("inicio");

    } catch (error) {
        zonaChat.innerHTML = "";
        opciones.innerHTML = "";

        mostrarMensaje(
            "Abrí el proyecto con Live Server o un servidor local para que pueda leer arbol_decision.json"
        );
    }
}

// Iniciar el bot
iniciar();
