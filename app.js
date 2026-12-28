// Menú del restaurante
const MENU = [
    { id: 1, nombre: "Encebollado", precio: 4.00 },
    { id: 2, nombre: "Pollo a la plancha", precio: 6.50 },
    { id: 3, nombre: "Arroz con menestra", precio: 5.00 },
    { id: 4, nombre: "Hamburguesa", precio: 5.50 },
    { id: 5, nombre: "Jugo natural", precio: 1.50 },
    { id: 6, nombre: "Café", precio: 1.20 }
];

let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
let pedidos = JSON.parse(localStorage.getItem("pedidos")) || [];

// Renderiza el menú
function renderMenu() {
    const container = document.getElementById("menu-container");
    container.innerHTML = "";
    MENU.forEach(plato => {
        const div = document.createElement("div");
        div.className = "dish";
        div.innerHTML = `
            <div>
                <h3>${plato.nombre}</h3>
                <p class="price">$${plato.precio.toFixed(2)}</p>
            </div>
            <button class="btn-primary" onclick="agregarAlCarrito(${plato.id})">Agregar</button>
        `;
        container.appendChild(div);
    });
}

// Agrega un plato al carrito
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

// Quita un plato del carrito
function quitarDelCarrito(id) {
    carrito = carrito.filter(item => item.id !== id);
    guardarCarrito();
    renderCarrito();
}

// Guarda carrito en localStorage
function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

// Renderiza carrito y total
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

// Vacía el carrito
document.getElementById("btn-clear-cart").addEventListener("click", () => {
    if (carrito.length === 0) return;
    if (confirm("¿Vaciar el carrito?")) {
        carrito = [];
        guardarCarrito();
        renderCarrito();
    }
});

// Confirma pedido
document.getElementById("btn-checkout").addEventListener("click", () => {
    if (carrito.length === 0) {
        alert("El carrito está vacío.");
        return;
    }

    const total = carrito.reduce((sum, i) => sum + i.precio * i.cantidad, 0);
    const nuevoPedido = {
        fecha: new Date().toLocaleString(),
        items: [...carrito],
        total
    };

    pedidos.unshift(nuevoPedido);
    localStorage.setItem("pedidos", JSON.stringify(pedidos));

    carrito = [];
    guardarCarrito();
    renderCarrito();
    renderHistorial();
    alert("Pedido confirmado ✅");
});

// Renderiza historial
function renderHistorial() {
    const container = document.getElementById("history-container");
    container.innerHTML = "";

    if (pedidos.length === 0) {
        container.innerHTML = "<p>No hay pedidos aún.</p>";
        return;
    }

    pedidos.forEach((pedido, index) => {
        const div = document.createElement("div");
        div.className = "order-item";
        const detalle = pedido.items
            .map(i => `${i.cantidad}x ${i.nombre}`)
            .join(", ");

        div.innerHTML = `
            <strong>Pedido #${pedidos.length - index}</strong> - <small>${pedido.fecha}</small>
            <p>${detalle}</p>
            <strong>Total: $${pedido.total.toFixed(2)}</strong>
        `;
        container.appendChild(div);
    });
}

// Inicializar
renderMenu();
renderCarrito();
renderHistorial();