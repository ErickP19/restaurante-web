const MENU = [
    // PLATOS FUERTES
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
    
    // BEBIDAS
    { id: 11, nombre: "Jugo de Naranja", precio: 0.50, categoria: "Bebidas" },
    { id: 12, nombre: "Jugo de Mora", precio: 0.50, categoria: "Bebidas" },
    { id: 13, nombre: "Jugo de Tamarindo", precio: 0.50, categoria: "Bebidas" },
    { id: 14, nombre: "Horchata", precio: 0.00, categoria: "Bebidas", gratis: true },
    { id: 15, nombre: "Colas Personales", precio: 0.50, categoria: "Bebidas" },
    { id: 16, nombre: "Cervezas", precio: 3.00, categoria: "Bebidas" }
];

let carrito = JSON.parse(localStorage.getItem("carrito_agachaditos")) || [];
let pedidos = JSON.parse(localStorage.getItem("pedidos_agachaditos")) || [];
let mesaSeleccionada = "";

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

// Selección de mesa
document.querySelectorAll(".mesa-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".mesa-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        mesaSeleccionada = btn.dataset.mesa;
        document.getElementById("mesa-seleccionada").value = mesaSeleccionada;
    });
});

document.getElementById("btn-clear-cart").addEventListener("click", () => {
    if (carrito.length === 0) return;
    if (confirm("¿Vaciar el carrito?")) {
        carrito = [];
        guardarCarrito();
        renderCarrito();
    }
});

// Confirmar pedido (incluye mesa y notas)
document.getElementById("btn-checkout").addEventListener("click", () => {
    if (carrito.length === 0) {
        alert("El carrito está vacío.");
        return;
    }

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
        total
    };

    pedidos.unshift(nuevoPedido);
    localStorage.setItem("pedidos_agachaditos", JSON.stringify(pedidos));

    // Limpiar carrito, notas y mesa
    carrito = [];
    document.getElementById("order-notes").value = "";
    mesaSeleccionada = "";
    document.querySelectorAll(".mesa-btn").forEach(b => b.classList.remove("active"));
    document.getElementById("mesa-seleccionada").value = "";

    guardarCarrito();
    renderCarrito();
    renderHistorial();
    alert(`Pedido para Mesa ${nuevoPedido.mesa} confirmado ✅`);
});

// Filtrar historial por mesa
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
        const detalle = pedido.items
            .map(i => `${i.cantidad}x ${i.nombre}`)
            .join(", ");

        const notasHtml = pedido.notas 
            ? `<div class="order-notes">📝 <strong>Nota:</strong> ${pedido.notas}</div>` 
            : "";

        const mesaHtml = pedido.mesa 
            ? `<span class="mesa-badge">Mesa ${pedido.mesa}</span>` 
            : "";

        div.innerHTML = `
            <strong>Pedido #${pedidosFiltrados.length - index}</strong> - <small>${pedido.fecha}</small>
            ${mesaHtml}
            <p>${detalle}</p>
            ${notasHtml}
            <strong>Total: $${pedido.total.toFixed(2)}</strong>
        `;
        container.appendChild(div);
    });
}

// Borrar historial completo
document.getElementById("btn-clear-history").addEventListener("click", () => {
    if (pedidos.length === 0) {
        alert("No hay pedidos para borrar.");
        return;
    }
    if (confirm("¿Seguro que quieres borrar TODOS los pedidos realizados?")) {
        pedidos = [];
        localStorage.removeItem("pedidos_agachaditos");
        renderHistorial();
    }
});

// Inicializar
renderMenu();
renderCarrito();
renderHistorial();