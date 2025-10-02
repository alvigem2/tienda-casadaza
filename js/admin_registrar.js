document.addEventListener('DOMContentLoaded', async () => {
  const productoInput = document.getElementById('producto');
  const cantidadInput = document.getElementById('cantidad');
  const clienteInput = document.getElementById('cliente_nombre');
  const btnAgregar = document.getElementById('btn-agregar');
  const tablaDetalle = document.getElementById('tabla-detalle');
  const totalVentaSpan = document.getElementById('total-venta');
  const btnRegistrar = document.getElementById('btn-registrar');
  const tablaUltimasVentas = document.getElementById('ultimas-ventas-body');

  let productos = [];
  let detalleVenta = [];

  // Cargar productos en el datalist
  async function cargarProductos() {
    const { data, error } = await supabaseAdmin
      .from('productos')
      .select('id, nombre, precio_venta, stock')
      .eq('activo', true);

    if (error) {
      alert('Error al cargar productos');
      console.error(error);
      return;
    }

    productos = data;
    const datalist = document.getElementById('lista-productos');
    datalist.innerHTML = '';
    productos.forEach(p => {
      const option = document.createElement('option');
      option.value = p.nombre;
      datalist.appendChild(option);
    });
  }

  // Buscar producto por nombre
  function buscarProducto(nombre) {
    return productos.find(p => p.nombre === nombre);
  }

  // Calcular y actualizar el total
  function actualizarTotal() {
    const total = detalleVenta.reduce((acc, item) => acc + item.subtotal, 0);
    totalVentaSpan.textContent = total.toFixed(2);
  }

  // Renderizar tabla detalle de productos
  function renderizarTabla() {
    tablaDetalle.innerHTML = '';
    detalleVenta.forEach((item, index) => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${item.nombre}</td>
        <td>Bs. ${item.precio.toFixed(2)}</td>
        <td>${item.cantidad}</td>
        <td>Bs. ${item.subtotal.toFixed(2)}</td>
        <td><button onclick="eliminarItem(${index})" class="btn-eliminar">Eliminar</button></td>
      `;
      tablaDetalle.appendChild(fila);
    });
    actualizarTotal();
  }

  // Eliminar producto del detalle
  window.eliminarItem = (index) => {
    detalleVenta.splice(index, 1);
    renderizarTabla();
  };

  // Agregar producto al detalle de venta
  btnAgregar.addEventListener('click', () => {
    const nombre = productoInput.value.trim();
    const cantidad = parseInt(cantidadInput.value);

    if (!nombre || isNaN(cantidad) || cantidad <= 0) {
      alert('Producto o cantidad inválida');
      return;
    }

    const producto = buscarProducto(nombre);
    if (!producto) {
      alert('Producto no encontrado');
      return;
    }

    if (cantidad > producto.stock) {
      alert('Stock insuficiente');
      return;
    }

    const subtotal = cantidad * producto.precio_venta;
    detalleVenta.push({
      id_producto: producto.id,
      nombre: producto.nombre,
      precio: producto.precio_venta,
      cantidad,
      subtotal
    });

    renderizarTabla();
    productoInput.value = '';
    cantidadInput.value = 1;
  });

  // Registrar venta
  btnRegistrar.addEventListener('click', async () => {
    const clienteNombre = clienteInput.value.trim();
    if (!clienteNombre) {
      alert('Por favor, escribe el nombre del cliente');
      return;
    }

    if (detalleVenta.length === 0) {
      alert('Agrega al menos un producto');
      return;
    }

    const total = detalleVenta.reduce((acc, item) => acc + item.subtotal, 0);

    const { data: venta, error: errorVenta } = await supabaseAdmin
      .from('ventas')
      .insert({
        fecha_venta: new Date().toISOString(),
        total,
        cliente_nombre: clienteNombre
      })
      .select()
      .single(); // ❗ se mantiene .select().single() solo si se necesita el ID

    if (errorVenta) {
      alert('Error al registrar venta');
      console.error(errorVenta);
      return;
    }

    // Insertar detalle_venta
    const detalles = detalleVenta.map(item => ({
      venta_id: venta.id,
      producto_id: item.id_producto,
      cantidad: item.cantidad,
      precio_unitario: item.precio,

    }));

    const { error: errorDetalles } = await supabaseAdmin
      .from('detalle_venta')
      .insert(detalles);

    if (errorDetalles) {
      alert('Error al registrar detalle de venta');
      console.error(errorDetalles);
      return;
    }

    // Actualizar stock
    for (const item of detalleVenta) {
      const nuevoStock = productos.find(p => p.id === item.id_producto).stock - item.cantidad;
      await supabaseAdmin
        .from('productos')
        .update({ stock: nuevoStock })
        .eq('id', item.id_producto);
    }

    alert('Venta registrada exitosamente');
    detalleVenta = [];
    renderizarTabla();
    productoInput.value = '';
    cantidadInput.value = 1;
    clienteInput.value = '';
    cargarProductos();
    cargarUltimasVentas();
  });

  // Mostrar últimas 5 ventas
  async function cargarUltimasVentas() {
    const { data, error } = await supabaseAdmin
      .from('ventas')
      .select('fecha_venta, total, cliente_nombre')
      .order('fecha_venta', { ascending: false })
      .limit(5);

    if (error) {
      console.error('Error al cargar últimas ventas:', error);
      return;
    }

    tablaUltimasVentas.innerHTML = '';
    data.forEach(v => {
      const fila = document.createElement('tr');
      const fecha = new Date(v.fecha_venta).toLocaleString();
      fila.innerHTML = `
        <td>${fecha}</td>
        <td>${v.cliente_nombre || '-'}</td>
        <td>Bs. ${v.total.toFixed(2)}</td>
      `;
      tablaUltimasVentas.appendChild(fila);
    });
  }

  // Inicial
  cargarProductos();
  cargarUltimasVentas();
});
