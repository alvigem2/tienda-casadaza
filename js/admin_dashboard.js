// admin_dashboard.js

// Inicialización Supabase (ya la tienes en adminSupabaseClient.js)

let chartVentas; // Variable global para el gráfico

async function cargarDashboard() {
  // Sesión y usuario
  const { data: sessionData, error: sessionError } = await supabaseAdmin.auth.getSession();
  if (sessionError || !sessionData.session?.user) {
    window.location.href = 'login.html';
    return;
  }
  const email = sessionData.session.user.email;
  document.getElementById('adminEmail').textContent = `Sesión iniciada como: ${email}`;

  document.getElementById('logout').addEventListener('click', async () => {
    await supabaseAdmin.auth.signOut();
    window.location.href = 'login.html';
  });

  // Cargar métricas productos
  const { data: productos, error: errorProductos } = await supabaseAdmin.from('productos').select('*');
  if (!errorProductos) {
    document.getElementById('totalProductos').textContent = productos.length;
    document.getElementById('totalPromos').textContent = productos.filter(p => p.es_promocion).length;
    document.getElementById('totalCombos').textContent = productos.filter(p => p.categoria === 'Combos').length;
  }

  // Banners activos
  const { data: bannersData, error: errorBanners } = await supabaseAdmin
    .from('banners')
    .select('*')
    .eq('estado', true)
    .order('orden', { ascending: true });
  if (!errorBanners && bannersData.length > 0) {
    banners = bannersData;
    document.getElementById('bannerImg').src = banners[0].imagen_url;
  }

  actualizarGanancias();
  cargarGraficoVentas();
  cargarProductosMasVendidos();
}

async function actualizarGanancias() {
  const rango = document.getElementById('rangoGanancias').value;
  let desde = null;
  if (rango === '48h') desde = new Date(Date.now() - 48 * 60 * 60 * 1000);
  if (rango === '7d') desde = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  if (rango === '30d') desde = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  let query = supabaseAdmin.from('ventas').select('total');
  if (desde) query = query.gte('fecha_venta', desde.toISOString());

  const { data: ventas, error } = await query;
  if (!error && ventas) {
    const total = ventas.reduce((sum, v) => sum + parseFloat(v.total || 0), 0);
    document.getElementById('gananciasTotales').textContent = `Bs. ${total.toFixed(2)}`;
  }
}

async function cargarGraficoVentas() {
  // Obtenemos ventas en los últimos 21 días con detalle de cantidad
  const desde = new Date();
  desde.setDate(desde.getDate() - 20); // últimos 21 días incluyendo hoy

  // Consulta: unión ventas y detalle_venta para sumar cantidad por fecha
  const { data, error } = await supabaseAdmin
    .from('detalle_venta')
    .select(`
      cantidad,
      ventas(fecha_venta)
    `)
    .gte('ventas.fecha_venta', desde.toISOString());

  if (error) {
    console.error('Error cargando datos para gráfico de ventas:', error);
    return;
  }

  // Mapear cantidad de productos vendidos por día
  // Creamos un objeto con fecha => suma cantidad
  const ventasPorDia = {};

  // Inicializamos fechas de los últimos 21 días con 0 para no tener huecos
  for (let i = 0; i < 21; i++) {
    const d = new Date(desde);
    d.setDate(desde.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    ventasPorDia[key] = 0;
  }

  data.forEach(item => {
    if (!item.ventas || !item.ventas.fecha_venta) return;
    const fecha = item.ventas.fecha_venta.slice(0, 10); // YYYY-MM-DD
    if (ventasPorDia[fecha] !== undefined) {
      ventasPorDia[fecha] += item.cantidad;
    }
  });

  const labels = Object.keys(ventasPorDia);
  const cantidades = Object.values(ventasPorDia);

  // Crear o actualizar gráfico
  const ctx = document.getElementById('ventasChart').getContext('2d');
  if (chartVentas) {
    chartVentas.data.labels = labels;
    chartVentas.data.datasets[0].data = cantidades;
    chartVentas.update();
  } else {
    chartVentas = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Productos vendidos',
          data: cantidades,
          backgroundColor: 'rgba(54, 162, 235, 0.7)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1
        }]
      },
      options: {
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Unidades vendidas' }
          },
          x: {
            title: { display: true, text: 'Fecha' }
          }
        },
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }
}

async function cargarProductosMasVendidos() {
  const { data, error } = await supabaseAdmin
    .from('detalle_venta')
    .select('producto_id, cantidad, productos(nombre)')
    .limit(1000);

  if (error) {
    console.error('Error cargando productos más vendidos:', error);
    return;
  }

  // Agrupar cantidades por producto
  const cantidadesPorProducto = {};

  data.forEach(item => {
    const nombre = item.productos?.nombre || 'Desconocido';
    cantidadesPorProducto[nombre] = (cantidadesPorProducto[nombre] || 0) + item.cantidad;
  });

  // Ordenar y tomar top 5
  const ordenados = Object.entries(cantidadesPorProducto)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const lista = document.getElementById('listaProductosVendidos');
  lista.innerHTML = '';
  ordenados.forEach(([nombre, cantidad]) => {
    const li = document.createElement('li');
    li.textContent = `${nombre} - ${cantidad} ventas`;
    lista.appendChild(li);
  });
}

let banners = [];
let bannerIndex = 0;

function moverCarrusel(direccion) {
  if (banners.length === 0) return;

  bannerIndex += direccion;

  if (bannerIndex < 0) {
    bannerIndex = banners.length - 1;
  } else if (bannerIndex >= banners.length) {
    bannerIndex = 0;
  }

  document.getElementById('bannerImg').src = banners[bannerIndex].imagen_url;
}

// Al cargar el DOM, ejecutamos la carga completa
document.addEventListener('DOMContentLoaded', cargarDashboard);

