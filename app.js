// 1. CONFIGURACIÓN DE FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyCVbunpzY1EheHb26FQ5eBuk4t7IsWEhk",
    authDomain: "agachaditos-sabor.firebaseapp.com",
    databaseURL: "https://agachaditos-sabor-default-rtdb.firebaseio.com",
    projectId: "agachaditos-sabor",
    storageBucket: "agachaditos-sabor.firebasestorage.app",
    messagingSenderId: "155483638056",
    appId: "1:155483638056:web:397437eb4f28941541681d"
};

let db = null;
let pedidosRef = null;

try {
    if (typeof firebase !== "undefined") {
        firebase.initializeApp(firebaseConfig);
        db = firebase.database();
        pedidosRef = db.ref("pedidos");
    }
} catch (e) {
    console.error("Error Firebase:", e);
}

// 2. MENÚ REAL
const MENU = [
    { id: 1, nombre: "Seco de Pollo Normal", precio: 3.00, categoria: "Platos Fuertes" },
    { id: 2, nombre: "Seco de Pollo Runa", precio: 3.50, categoria: "Platos Fuertes" },
    { id: 3, nombre: "Seco de Carne", precio: 3.00, categoria: "Platos Fuertes" },
    { id: 4, nombre: "Seco de Chivo", precio: 3.50, categoria: "Platos Fuertes" },
    { id: 5, nombre: "Guata", precio: 3.00, categoria: "Platos Fuertes" },
    { id: 6, nombre: "Broaster", precio: 3.00, categoria: "Platos Fuertes" },
    { id: 7, nombre: "Costilla Asada", precio: 3.50, categoria: "Platos Fuertes" },
    { id: 8, nombre: "Pollo con Champiñones", precio: 3.00, categoria: "Platos Fuertes" },
    { id: 9, nombre: "Cuy", precio: 3.50, categoria: "Platos Fuertes" },
    { id: 10, nombre: "Tallarín con Carne", precio: 3.00, categoria: "Platos Fuertes" },
    { id: 11, nombre: "Jugo de Naranja", precio: 0.50, categoria: "Bebidas" },
    { id: 12, nombre: "Jugo de Mora", precio: 0.50, categoria: "Bebidas" },
    { id: 13, nombre: "Jugo de Tamarindo", precio: 0.50, categoria: "Bebidas" },
    { id: 14, nombre: "Horchata", precio: 0.00, categoria: "Bebidas", gratis: true },
    { id: 15, nombre: "Colas Personales", precio: 0.50, categoria: "Bebidas" },
    { id: 16, nombre: "Cervezas", precio: 3.00, categoria: "Bebidas" }
];

let carrito = JSON.parse(localStorage.getItem("carrito_agachaditos")) || [];
let pedidos = [];

// ================= CAMBIO DE VISTA =================
document.getElementById("btn-vista-mesero").addEventListener("click", () => {
    document.getElementById("vista-mesero").style.display = "block";
    document.getElementById("vista-cocina").style.display = "none";
    document.getElementById("btn-vista-mesero").classList.add("activo");
    document.getElementById("btn-vista-cocina").classList.remove("activo");
});

document.getElementById("btn-vista-cocina").addEventListener("click", () => {
    document.getElementById("vista-mesero").style.display = "none";
    document.getElementById("vista-cocina").style.display = "block";
    document.getElementById("btn-vista-cocina").classList.add("activo");
    document.getElementById("btn-vista-mesero").classList.remove("activo");
});

// ================= MENÚ =================
function renderMenu() {
    const container = document.getElementById("menu-container");
    container.innerHTML = "";
    const categorias = [...new Set(MENU.map(p => p.categoria))];

    categorias.forEach(cat => {
        const tituloCat = document.createElement("h3");
        tituloCat.textContent = cat;
        tituloCat.style.gridColumn = "1 / -1";
        tituloCat.style.marginTop = "10px";
        tituloCat.style.color = "#8e44ad";
        tituloCat.style.fontSize = "1.2rem";
        container.appendChild(tituloCat);

        MENU.filter(p => p.categoria === cat).forEach(plato => {
            const div = document.createElement("div");
            div.className = "dish";
            const precioTexto = plato.gratis ? "GRATIS" : `$${plato.precio.toFixed(2)}`;
            const badge = plato.gratis ? `<span class="badge-gratis">Cortesía</span>` : "";
            div.innerHTML = `
                <div>
                    <h3>${plato.nombre}</h3>
                    ${badge}
                    <p class="price">${precioTexto}</p>
                </div>
                <button class="btn-primary" onclick="agregarAlCarrito(${plato.id})">Agregar</button>
            `;
            container.appendChild(div);
        });
    });
}

// ================= CARRITO =================
function agregarAlCarrito(id) {
    const plato = MENU.find(p => p.id === id);
    const existente = carrito.find(item => item.id === id);
    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({ ...plato, cantidad: 1 });
    }
    guardarCarrito();
    renderCarrito();
}

function quitarDelCarrito(id) {
    carrito = carrito.filter(item => item.id !== id);
    guardarCarrito();
    renderCarrito();
}

function guardarCarrito() {
    localStorage.setItem("carrito_agachaditos", JSON.stringify(carrito));
}

function renderCarrito() {
    const list = document.getElementById("cart-list");
    const totalSpan = document.getElementById("cart-total");
    list.innerHTML = "";
    let total = 0;

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        const li = document.createElement("li");
        li.innerHTML = `
            <span>${item.cantidad}x ${item.nombre} - $${subtotal.toFixed(2)}</span>
            <button class="remove-btn" onclick="quitarDelCarrito(${item.id})">X</button>
        `;
        list.appendChild(li);
    });

    totalSpan.textContent = `$${total.toFixed(2)}`;
}

document.getElementById("btn-clear-cart").addEventListener("click", () => {
    if (carrito.length === 0) return;
    if (confirm("¿Vaciar el carrito?")) {
        carrito = [];
        guardarCarrito();
        renderCarrito();
    }
});

// ================= CONFIRMAR PEDIDO =================
document.getElementById("btn-checkout").addEventListener("click", () => {
    if (carrito.length === 0) {
        alert("El carrito está vacío.");
        return;
    }

    const mesaSelect = document.getElementById("mesa-seleccionada");
    const mesaSeleccionada = mesaSelect ? mesaSelect.value : "";

    if (!mesaSeleccionada) {
        alert("Por favor selecciona una mesa (1 a 6).");
        return;
    }

    const notasInput = document.getElementById("order-notes").value.trim();
    const total = carrito.reduce((sum, i) => sum + i.precio * i.cantidad, 0);

    const nuevoPedido = {
        fecha: new Date().toLocaleString(),
        mesa: mesaSeleccionada,
        items: [...carrito],
        notas: notasInput,
        total,
        estado: "pendiente",
        pagado: false
    };

    if (!pedidosRef) {
        alert("Firebase no está conectado.");
        return;
    }

    pedidosRef.push(nuevoPedido)
        .then(() => {
            carrito = [];
            document.getElementById("order-notes").value = "";
            if (mesaSelect) mesaSelect.value = "";
            guardarCarrito();
            renderCarrito();
            alert(`Pedido para Mesa ${mesaSeleccionada} enviado a cocina ✅`);
        })
        .catch((error) => {
            console.error("Error:", error);
            alert("Error al enviar pedido.");
        });
});

// ================= ESCUCHAR FIREBASE =================
if (pedidosRef) {
    pedidosRef.on("value", (snapshot) => {
        const data = snapshot.val();
        if (data) {
            pedidos = Object.entries(data)
                .map(([key, value]) => ({ idFirebase: key, ...value }))
                .reverse();
        } else {
            pedidos = [];
        }
        renderHistorial();
        renderCocina();
    });
} else {
    renderHistorial();
}

// ================= HISTORIAL MESERO =================
document.getElementById("filter-mesa").addEventListener("change", () => {
    renderHistorial();
});

function renderHistorial() {
    const container = document.getElementById("history-container");
    const filtro = document.getElementById("filter-mesa").value;
    container.innerHTML = "";

    if (pedidos.length === 0) {
        container.innerHTML = "<p>No hay pedidos aún.</p>";
        return;
    }

    const pedidosFiltrados = filtro === "todas"
        ? pedidos
        : pedidos.filter(p => String(p.mesa) === filtro);

    if (pedidosFiltrados.length === 0) {
        container.innerHTML = `<p>No hay pedidos para la Mesa ${filtro}.</p>`;
        return;
    }

    pedidosFiltrados.forEach((pedido, index) => {
        const div = document.createElement("div");
        div.className = "order-item";

        const esPagado = pedido.pagado === true;
        if (esPagado) div.classList.add("pagado");

        const detalle = pedido.items.map(i => `${i.cantidad}x ${i.nombre}`).join(", ");
        const notasHtml = pedido.notas
            ? `<div class="order-notes">📝 <strong>Nota:</strong> ${pedido.notas}</div>`
            : "";

        const mesaHtml = pedido.mesa
            ? `<span class="mesa-badge">Mesa ${pedido.mesa}</span>`
            : "";

        let estadoHtml = "";
        if (pedido.estado === "listo") {
            estadoHtml = `<span class="mesa-badge" style="background:#27ae60;">✅ Listo</span>`;
        } else {
            estadoHtml = `<span class="mesa-badge" style="background:#e67e22;">⏳ En preparación</span>`;
        }

        if (esPagado) {
            estadoHtml += ` <span class="badge-pagado">💵 PAGADO</span>`;
        }

        const botonPagarHtml = !esPagado
            ? `<button class="btn-pagar" onclick="marcarComoPagado('${pedido.idFirebase}')">💵 Marcar como Pagado</button>`
            : `<span class="badge-pagado">✔️ Cobrado</span>`;

        div.innerHTML = `
            <strong>Pedido #${pedidosFiltrados.length - index}</strong> - <small>${pedido.fecha}</small>
            ${mesaHtml} ${estadoHtml}
            <p>${detalle}</p>
            ${notasHtml}
            <strong>Total: $${pedido.total.toFixed(2)}</strong>
            ${botonPagarHtml}
        `;
        container.appendChild(div);
    });
}

// ================= VISTA COCINA =================
function renderCocina() {
    const container = document.getElementById("cocina-container");
    if (!container) return;
    container.innerHTML = "";

    // Solo mostramos los que están en estado "pendiente"
    const pendientes = pedidos.filter(p => p.estado !== "listo");

    if (pendientes.length === 0) {
        container.innerHTML = "<p>👌 No hay pedidos pendientes en cocina.</p>";
        return;
    }

    pendientes.forEach(pedido => {
        const div = document.createElement("div");
        div.className = "cocina-card";

        const listaItems = pedido.items
            .map(i => `<li>${i.cantidad}x ${i.nombre}</li>`)
            .join("");

        const notaHtml = pedido.notas
            ? `<div class="cocina-nota">📝 <strong>Nota:</strong> ${pedido.notas}</div>`
            : "";

        div.innerHTML = `
            <div>
                <h3>🍽️ Mesa ${pedido.mesa}</h3>
                <div class="hora">${pedido.fecha}</div>
                <ul>${listaItems}</ul>
                ${notaHtml}
            </div>
            <button class="btn-listo" onclick="marcarComoListo('${pedido.idFirebase}')">✅ Pedido Listo</button>
        `;
        container.appendChild(div);
    });
}

// ================= MARCAR COMO LISTO =================
function marcarComoListo(idFirebase) {
    if (!pedidosRef) return;
    pedidosRef.child(idFirebase).update({ estado: "listo" })
        .catch(err => alert("Error al actualizar estado"));
}

// ================= MARCAR COMO PAGADO =================
function marcarComoPagado(idFirebase) {
    if (!pedidosRef) return;
    if (confirm("¿Confirmar que este pedido ya fue pagado?")) {
        pedidosRef.child(idFirebase).update({ pagado: true })
            .catch(err => alert("Error al marcar como pagado"));
    }
}

// ================= BORRAR HISTORIAL =================
document.getElementById("btn-clear-history").addEventListener("click", () => {
    if (pedidos.length === 0) {
        alert("No hay pedidos para borrar.");
        return;
    }
    if (confirm("¿Seguro que quieres borrar TODOS los pedidos realizados?")) {
        if (!pedidosRef) return;
        pedidosRef.remove()
            .then(() => alert("Historial borrado en todos los dispositivos 🗑️"))
            .catch(() => alert("Error al borrar."));
    }
});

// ================= INICIALIZAR =================
renderMenu();
renderCarrito();