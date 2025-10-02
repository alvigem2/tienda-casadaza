
// Cargar productos agrupados por categoría
async function cargarProductosPorCategoria() {
  const { data: productos, error } = await supa
    .from('productos')
    .select('*')
    .eq('activo', true)
    .order('nombre', { ascending: true });

  if (error) {
    console.error('Error al cargar productos:', error);
    return;
  }

  // Agrupar por categoría
  const categorias = {};
  productos.forEach(p => {
    const cat = p.categoria || 'Sin categoría';
    if (!categorias[cat]) categorias[cat] = [];
    categorias[cat].push(p);
  });

  // Generar sidebar
  const listaCategorias = document.getElementById('lista-categorias');
  listaCategorias.innerHTML = '';

  Object.keys(categorias).forEach((cat, i) => {
    const li = document.createElement('li');
    li.textContent = cat;
    if (i === 0) li.classList.add('active');
    li.onclick = () => {
      document.getElementById(`cat-${cat}`).scrollIntoView({ behavior: 'smooth' });
      document.querySelectorAll('.sidebar-categorias li').forEach(el => el.classList.remove('active'));
      li.classList.add('active');
    };
    listaCategorias.appendChild(li);
  });

  // Mostrar productos por categoría
  const contenedor = document.getElementById('productos-por-categoria');
  contenedor.innerHTML = '';

  Object.entries(categorias).forEach(([cat, productos]) => {
    const titulo = document.createElement('h2');
    titulo.className = 'categoria-titulo';
    titulo.id = `cat-${cat}`;
    titulo.textContent = cat;

    const grid = document.createElement('div');
    grid.className = 'productos-lista';

    productos.forEach(p => {
      const card = document.createElement('div');
      card.className = 'producto';

      // Verificar stock
      if (p.stock <= 0) {
        card.innerHTML = `
          <div style="position:relative;">
            <img src="${p.imagen_url}" alt="${p.nombre}" style="max-width:100%; height:180px; object-fit:cover; border-radius:8px; filter:grayscale(100%) opacity(0.6);">
            <span style="position:absolute; top:8px; left:8px; background:#b30000; color:white; padding:4px 8px; border-radius:4px; font-size:12px;">AGOTADO</span>
          </div>
          <h3>${p.nombre}</h3>
          <p>Bs. ${p.precio_venta}</p>
          <button disabled style="background-color:gray; cursor:not-allowed;">Sin stock</button>
        `;
      } else {
        card.innerHTML = `
          <img src="${p.imagen_url}" alt="${p.nombre}" style="max-width:100%; height:180px; object-fit:cover; border-radius:8px;">
          <h3>${p.nombre}</h3>
          <p>Bs. ${p.precio_venta}</p>
          <button onclick='agregarAlCarrito({
            id: ${p.id},
            nombre: "${p.nombre}",
            precio: ${p.precio_venta},
            stock: ${p.stock}
          })'>Agregar</button>
        `;
      }

      grid.appendChild(card);
    });

    contenedor.appendChild(titulo);
    contenedor.appendChild(grid);
  });
}

//comprimida del header
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  navbar.classList.toggle('scroll', window.scrollY > 50);
});

// Ejecutar al cargar
document.addEventListener('DOMContentLoaded', () => {
  cargarProductosPorCategoria();
  renderizarCarrito(); // Inicializar carrito
  document.querySelectorAll('.cart-icon').forEach(icon => {
    icon.addEventListener('click', toggleCarrito);
  });
});

// Menú hamburguesa
function toggleMenu() {
  const navLinks = document.querySelector('.nav-links');
  navLinks.classList.toggle('show');
}
