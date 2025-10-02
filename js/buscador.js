document.addEventListener('DOMContentLoaded', () => {
  const searchInputs = document.querySelectorAll('.search-input');

  searchInputs.forEach(input => {
    let resultsDiv = input.parentElement.querySelector('.search-results');
    if (!resultsDiv) {
      resultsDiv = document.createElement('div');
      resultsDiv.classList.add('search-results');
      input.parentElement.appendChild(resultsDiv);
    }

    input.addEventListener('input', async () => {
      const query = input.value.trim().toLowerCase();
      resultsDiv.innerHTML = '';

      if (query.length < 2) return;

      const { data: productos, error } = await supabase
        .from('productos')
        .select('id, nombre, precio_venta, stock')
        .ilike('nombre', `%${query}%`);

      if (error) {
        console.error('Error en búsqueda:', error.message);
        return;
      }

      if (!productos || productos.length === 0) {
        resultsDiv.innerHTML = '<div class="result-item">No hay coincidencias.</div>';
        return;
      }

      productos.forEach(prod => {
        const div = document.createElement('div');
        div.classList.add('result-item');
        div.innerHTML = `
          <span class="product-name">${prod.nombre}</span>
          <span class="product-price">Bs. ${prod.precio_venta}</span>
          <button onclick="agregarAlCarritoDesdeBusqueda('${prod.id}', '${prod.nombre}', ${prod.precio_venta})">+</button>
        `;
        resultsDiv.appendChild(div);
      });
    });

    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !resultsDiv.contains(e.target)) {
        resultsDiv.innerHTML = '';
      }
    });
  });
});

function agregarAlCarritoDesdeBusqueda(id, nombre, precio) {
  const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
  const index = carrito.findIndex(p => p.id === id);

  if (index !== -1) {
    carrito[index].cantidad += 1;
  } else {
    carrito.push({ id, nombre, precio, cantidad: 1 });
  }

  localStorage.setItem('carrito', JSON.stringify(carrito));
  alert(`✅ Agregado: ${nombre} - Bs. ${precio}`);
}
