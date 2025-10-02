// ---------- BANNERS ----------
async function cargarBanners() {
  const { data: banners, error } = await supa
    .from('banners')
    .select('*')
    .eq('estado', true) // ← FILTRO para que solo muestre los activos
    .order('orden');

  if (error || !banners) return;

  const contenedor = document.getElementById('slides-container');
  contenedor.innerHTML = '';

  banners.forEach(b => {
    if (b.imagen_url) {
      const img = document.createElement('img');
      img.src = b.imagen_url;
      img.className = 'slide';
      contenedor.appendChild(img);
    }
  });

  iniciarSlider();
}

let slideIndex = 0;
function cambiarSlide(n) {
  const slides = document.querySelectorAll('.slide');
  if (!slides.length) return;
  slideIndex = (slideIndex + n + slides.length) % slides.length;
  document.querySelector('.slides').style.transform = `translateX(-${slideIndex * 100}%)`;
}
function iniciarSlider() {
  cambiarSlide(0);
}

// ---------- PRODUCTOS DESTACADOS ----------
async function cargarProductosDestacados() {
  const { data: productos, error } = await supa
    .from('productos')
    .select('*')
    .eq('activo', true)
    .limit(6);

  if (error || !productos) return;

  const contenedor = document.getElementById('productos-destacados');
  contenedor.innerHTML = '';

  productos.forEach(prod => {
    const card = document.createElement('div');
    card.className = 'producto';
    card.innerHTML = `
      <img src="${prod.imagen_url}" alt="${prod.nombre}" style="max-width:100%; height:200px; object-fit:cover; border-radius:8px;">
      <h3>${prod.nombre}</h3>
      <p>Bs. ${prod.precio_venta}</p>
            <button onclick='agregarAlCarrito({
        id: ${prod.id},
        nombre: "${prod.nombre}",
        precio: ${prod.precio_venta},
        stock: ${prod.stock}
      })'>Agregar</button>
    `;
    contenedor.appendChild(card);
  });
}

// ---------- NAV y eventos ----------
function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('show');
}

window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  navbar.classList.toggle('scroll', window.scrollY > 50);
});

// ---------- INIT ----------
document.addEventListener('DOMContentLoaded', () => {
  cargarBanners();
  cargarProductosDestacados();
  actualizarContadorCarrito(); // ✅ Asegura que el contador del carrito esté correcto

  // Escuchar íconos del carrito para abrir/cerrar ventana flotante
  document.querySelectorAll('.cart-icon').forEach(icon => {
    icon.addEventListener('click', toggleCarrito);
  });
});
