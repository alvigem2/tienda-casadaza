let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

// 🔁 Alternar visibilidad del carrito flotante
function toggleCarrito() {
  document.getElementById('carrito-container')?.classList.toggle('hidden');
}

// ❌ Cerrar el carrito flotante
function cerrarCarrito() {
  document.getElementById('carrito-container')?.classList.add('hidden');
}

// 🔢 Actualizar contador visible en ícono del carrito
function actualizarContadorCarrito() {
  const contador = document.querySelectorAll('#cart-count');
  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  contador.forEach(el => el.textContent = totalItems > 0 ? totalItems : '');
}

// ✅ Mostrar aviso de producto agregado
function mostrarMensajeAgregado() {
  const mensaje = document.getElementById('mensaje-agregado');
  if (!mensaje) return;

  mensaje.classList.remove('hidden', 'mostrar'); // 🔧 Asegura reinicio
  void mensaje.offsetWidth; // Forzar reflow (reiniciar animación)

  mensaje.classList.add('mostrar');

  setTimeout(() => {
    mensaje.classList.remove('mostrar');
    mensaje.classList.add('hidden');
  }, 2000);
}

// 💥 Animar íconos de carrito al agregar producto
function animarCarrito() {
  const iconos = document.querySelectorAll('.cart-icon');
  iconos.forEach(icono => {
    icono.classList.add('vibrar');
    setTimeout(() => icono.classList.remove('vibrar'), 1000);
  });
}

// 🛍️ Mostrar productos dentro del carrito
function renderizarCarrito() {
  const contenedor = document.getElementById('carrito-items');
  const totalEl = document.getElementById('carrito-total');

  if (!contenedor || !totalEl) return;

  contenedor.innerHTML = '';
  let total = 0;

  if (carrito.length === 0) {
    contenedor.innerHTML = '<p>El carrito está vacío.</p>';
  } else {
    carrito.forEach((item, i) => {
      total += item.precio * item.cantidad;
      const div = document.createElement('div');
      div.className = 'item-carrito';
      div.innerHTML = `
        <strong>${item.nombre}</strong><br>
        Cant: 
        <button onclick="cambiarCantidad(${i}, -1)">➖</button> 
        ${item.cantidad}
        <button onclick="cambiarCantidad(${i}, 1)">➕</button><br> 
        <small>Bs. ${item.precio * item.cantidad}</small>
        <button onclick="eliminarDelCarrito(${i})">❌</button>
        <hr>
      `;
      contenedor.appendChild(div);
    });
  }

  totalEl.textContent = `Bs. ${total.toFixed(2)}`;
  localStorage.setItem('carrito', JSON.stringify(carrito));
  actualizarContadorCarrito();
}

// ➕ Agregar un producto (desde cualquier página)
// ➕ Agregar un producto (desde cualquier página)
function agregarAlCarrito(producto) {
  const index = carrito.findIndex(p => p.id === producto.id);

  if (index !== -1) {
    if (carrito[index].cantidad < producto.stock) {
      carrito[index].cantidad += 1;
    } else {
      alert('⚠️ Ya alcanzaste el stock máximo disponible de este producto.');
      return;
    }
  } else {
    if (producto.stock > 0) {
      carrito.push({ ...producto, cantidad: 1 });
    } else {
      alert('⚠️ Este producto está agotado.');
      return;
    }
  }

  renderizarCarrito();
  actualizarContadorCarrito();
  mostrarMensajeAgregado();
  animarCarrito();
}

// 🔄 Cambiar cantidad
function cambiarCantidad(index, delta) {
  const producto = carrito[index];

  const nuevaCantidad = producto.cantidad + delta;
  if (nuevaCantidad > producto.stock) {
    alert('⚠️ Ya alcanzaste el stock disponible.');
    return;
  }

  if (nuevaCantidad <= 0) {
    carrito.splice(index, 1);
  } else {
    carrito[index].cantidad = nuevaCantidad;
  }

  renderizarCarrito();
}

// 🗑️ Eliminar producto individual
function eliminarDelCarrito(index) {
  carrito.splice(index, 1);
  renderizarCarrito();
}

// ❌ Vaciar carrito completamente
function vaciarCarrito() {
  carrito = [];
  renderizarCarrito();
}

// 📲 Enviar pedido por WhatsApp
function realizarPedido() {
  if (carrito.length === 0) return alert('Tu carrito está vacío');

  let mensaje = "Hola, quiero realizar el siguiente pedido:\n\n";
  let total = 0;

  carrito.forEach(p => {
    mensaje += `🛍️ ${p.nombre} x${p.cantidad} = Bs. ${p.precio * p.cantidad}\n`;
    total += p.precio * p.cantidad;
  });

  mensaje += `\n💵 Total: Bs. ${total.toFixed(2)}`;
  const url = `https://wa.me/59176270920?text=${encodeURIComponent(mensaje)}`;
  window.open(url, '_blank');
}

// ✅ Al cargar cualquier página
document.addEventListener('DOMContentLoaded', () => {
  renderizarCarrito();
  actualizarContadorCarrito();
});
