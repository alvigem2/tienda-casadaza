
// Cargar promociones y combos
async function cargarPromociones() {
  const { data: productos, error } = await supa
    .from('productos')
    .select('*')
    .in('categoria', ['Promociones', 'Combos'])
    .eq('activo', true);

  if (error) {
    console.error('Error al cargar promociones:', error);
    return;
  }

  const contenedor = document.getElementById('contenedor-promociones');
  contenedor.innerHTML = '';

  // Primero promociones, luego combos
  const orden = ['promociones', 'combos'];

  orden.forEach(cat => {
    productos
      .filter(p => p.categoria.toLowerCase() === cat)
      .forEach(p => contenedor.appendChild(crearTarjetaPromo(p)));
  });
}

function crearTarjetaPromo(p) {
  const card = document.createElement('div');
  card.className = 'promo-card';

  if (p.stock <= 0) {
    card.innerHTML = `
      <div class="promo-img-container">
        <img src="${p.imagen_url}" alt="${p.nombre}" class="promo-img sin-stock">
        <span class="etiqueta-agotado">AGOTADO</span>
      </div>
      <div class="promo-detalles">
        <h3>${p.nombre}</h3>
        <p>${p.descripcion || ''}</p>
        <strong>Bs. ${p.precio_venta}</strong>
        <button disabled class="btn-disabled">Sin stock</button>
      </div>
    `;
  } else {
    card.innerHTML = `
      <div class="promo-img-container">
        <img src="${p.imagen_url}" alt="${p.nombre}" class="promo-img">
        <span class="etiqueta-promo">${p.categoria.toUpperCase()}</span>
      </div>
      <div class="promo-detalles">
        <h3>${p.nombre}</h3>
        <p>${p.descripcion || ''}</p>
        <strong>Bs. ${p.precio_venta}</strong>
        <button onclick='agregarAlCarrito({
          id: ${p.id},
          nombre: "${p.nombre}",
          precio: ${p.precio_venta},
          stock: ${p.stock}
        })'>Agregar</button>
      </div>
    `;
  }

  return card;
}

document.addEventListener('DOMContentLoaded', () => {
  cargarPromociones();
  renderizarCarrito();
  document.querySelectorAll('.cart-icon').forEach(icon => {
    icon.addEventListener('click', toggleCarrito);
  });
});

window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  navbar.classList.toggle('scroll', window.scrollY > 50);
});


// Menú hamburguesa
function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('show');
}
