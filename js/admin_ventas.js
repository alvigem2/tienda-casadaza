document.addEventListener('DOMContentLoaded', async () => {
    // Establecer fechas por defecto (últimas 2 semanas)
    const fechaFin = new Date();
    const fechaInicio = new Date();
    fechaInicio.setDate(fechaFin.getDate() - 14);

    document.querySelector('#fecha-fin').value = fechaFin.toISOString().split('T')[0];
    document.querySelector('#fecha-inicio').value = fechaInicio.toISOString().split('T')[0];

    await cargarVentas(
        fechaInicio.toISOString().split('T')[0],
        fechaFin.toISOString().split('T')[0]
    );

    // Eventos de filtro
    document.querySelector('#btn-filtrar').addEventListener('click', aplicarFiltro);

    // Cerrar modal
    document.querySelector('#cerrar-modal').addEventListener('click', () => {
        document.querySelector('#modal-detalle').style.display = 'none';
    });

    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (e) => {
        if (e.target === document.querySelector('#modal-detalle')) {
            document.querySelector('#modal-detalle').style.display = 'none';
        }
    });
});

async function cargarVentas(fechaInicio = null, fechaFin = null) {
    try {
        let query = supabaseAdmin
            .from('ventas')
            .select(`
                id,
                orden,
                fecha_venta,
                cliente_nombre,
                detalle_venta (
                    cantidad,
                    productos (
                        nombre,
                        precio_venta
                    )
                )
            `)
            .order('fecha_venta', { ascending: false });

        if (fechaInicio && fechaFin) {
            query = query.gte('fecha_venta', fechaInicio).lte('fecha_venta', fechaFin);
        }

        const { data, error } = await query;
        if (error) throw error;

        mostrarVentas(data);
        actualizarTotalVentas(data);
    } catch (err) {
        console.error('Error cargando ventas:', err.message);
    }
}

function mostrarVentas(ventas) {
    const tbody = document.querySelector('#tabla-ventas');
    tbody.innerHTML = '';

    ventas.forEach(venta => {
        const total = venta.detalle_venta
            .reduce((acc, d) => acc + (parseFloat(d.productos.precio_venta) * d.cantidad), 0)
            .toFixed(2);

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${venta.orden ?? '-'}</td>
            <td>${new Date(venta.fecha_venta).toLocaleDateString()}</td>
            <td>${venta.cliente_nombre}</td>
            <td>${total}</td>
            <td><button class="btn-ver" data-id="${venta.id}">Detalle</button></td>
        `;

        tbody.appendChild(fila);
    });

    // Eventos para los botones de ver
    document.querySelectorAll('.btn-ver').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const idVenta = e.target.getAttribute('data-id');
            const venta = ventas.find(v => v.id == idVenta);
            if (venta) {
                mostrarDetalleVenta(venta);
            }
        });
    });
}

function mostrarDetalleVenta(venta) {
    const modal = document.querySelector('#modal-detalle');
    const titulo = document.querySelector('#modal-titulo');
    const tbody = document.querySelector('#detalle-tabla');
    const totalDetalle = document.querySelector('#detalle-total');

    titulo.textContent = `VENTA #${venta.orden ?? venta.id} - ${new Date(venta.fecha_venta).toLocaleDateString()} - ${venta.cliente_nombre}`;
    tbody.innerHTML = '';

    let total = 0;
    venta.detalle_venta.forEach(item => {
        const subtotal = parseFloat(item.productos.precio_venta) * item.cantidad;
        total += subtotal;

        const fila = `
            <tr>
                <td>${item.productos.nombre}</td>
                <td>${item.cantidad}</td>
                <td>${parseFloat(item.productos.precio_venta).toFixed(2)}</td>
                <td>${subtotal.toFixed(2)}</td>
            </tr>
        `;
        tbody.innerHTML += fila;
    });

    totalDetalle.textContent = `TOTAL: ${total.toFixed(2)}`;
    modal.style.display = 'block';
}

function actualizarTotalVentas(ventas) {
    const total = ventas.reduce((acc, venta) => {
        return acc + venta.detalle_venta.reduce((subAcc, item) => {
            return subAcc + (parseFloat(item.productos.precio_venta) * item.cantidad);
        }, 0);
    }, 0);

    document.querySelector('#total-ventas-text').textContent = `TOTAL VENTAS: ${total.toFixed(2)}`;
}

async function aplicarFiltro() {
    const inicio = document.querySelector('#fecha-inicio').value;
    const fin = document.querySelector('#fecha-fin').value;
    if (inicio && fin) {
        await cargarVentas(inicio, fin);
    }
}
