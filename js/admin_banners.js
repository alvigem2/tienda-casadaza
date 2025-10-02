// Ejecuta el código una vez cargado el DOM
document.addEventListener('DOMContentLoaded', () => {
  cargarBanners(); // Carga inicial de banners

  const form = document.getElementById('formBanner');
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); // Previene recarga del formulario

    // Captura los valores del formulario
    const file = document.getElementById('imagenFile').files[0];
    const orden = parseInt(document.getElementById('orden').value);
    const link_destino = document.getElementById('link_destino').value || null;
    const estado = document.getElementById('estado').checked;

    if (!file || isNaN(orden)) {
      alert('Por favor selecciona una imagen y completa el orden.');
      return;
    }

    // Construcción del path y nombre del archivo
    const ext = file.name.split('.').pop();
    const fileName = `banner_${Date.now()}.${ext}`;
    const filePath = `banners/${fileName}`;

    // Subida al bucket 'imagenes'
    const { error: uploadError } = await supabaseAdmin
      .storage.from('imagenes')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Error al subir la imagen:', uploadError);
      alert('Error al subir la imagen');
      return;
    }

    // Obtener URL pública
    const { data: urlData } = supabaseAdmin
      .storage
      .from('imagenes')
      .getPublicUrl(filePath);

    const imagen_url = urlData.publicUrl;

    // Inserta el nuevo banner en la tabla
    const { error } = await supabaseAdmin.from('banners').insert([{
      imagen_url,
      orden,
      estado,
      link_destino
    }]);

    if (error) {
      alert('Error al guardar el banner');
      return;
    }

    form.reset(); // Limpia el formulario
    cargarBanners(); // Recarga la lista
  });
});

// Función para cargar y renderizar los banners
async function cargarBanners() {
  const { data: banners, error } = await supabaseAdmin
    .from('banners')
    .select('*')
    .order('orden', { ascending: true });

  const tbody = document.getElementById('bannersList');
  tbody.innerHTML = ''; // Limpia la tabla

  if (error || !banners) {
    tbody.innerHTML = '<tr><td colspan="5">Error al cargar banners</td></tr>';
    return;
  }

  for (const banner of banners) {
    const tr = document.createElement('tr');

    // Imagen del banner
    const tdImagen = document.createElement('td');
    tdImagen.innerHTML = `<img src="${banner.imagen_url}" alt="Banner" style="width: 100px;" />`;

    // Orden (editable)
    const tdOrden = document.createElement('td');
    const inputOrden = document.createElement('input');
    inputOrden.type = 'number';
    inputOrden.value = banner.orden;
    tdOrden.appendChild(inputOrden);

    // Link destino (editable)
    const tdLink = document.createElement('td');
    const inputLink = document.createElement('input');
    inputLink.type = 'text';
    inputLink.value = banner.link_destino || '';
    tdLink.appendChild(inputLink);

    // Estado (editable)
    const tdEstado = document.createElement('td');
    const inputEstado = document.createElement('input');
    inputEstado.type = 'checkbox';
    inputEstado.checked = banner.estado;
    tdEstado.appendChild(inputEstado);

    // Acciones (guardar y eliminar)
    const tdAcciones = document.createElement('td');

    // Botón Guardar
    const btnGuardar = document.createElement('button');
    btnGuardar.textContent = 'Guardar';
    btnGuardar.classList.add('boton-accion', 'guardar');
    btnGuardar.onclick = async () => {
      const { error } = await supabaseAdmin.from('banners')
        .update({
          orden: parseInt(inputOrden.value),
          link_destino: inputLink.value,
          estado: inputEstado.checked
        })
        .eq('id', banner.id);
      if (error) return alert('Error al actualizar');
      cargarBanners();
    };

    // Botón Eliminar
    const btnEliminar = document.createElement('button');
    btnEliminar.textContent = 'Eliminar';
    btnEliminar.classList.add('boton-accion', 'eliminar');
    btnEliminar.onclick = async () => {
      if (!confirm('¿Eliminar este banner?')) return;
      const { error } = await supabaseAdmin.from('banners').delete().eq('id', banner.id);
      if (error) return alert('Error al eliminar');
      cargarBanners();
    };

    tdAcciones.appendChild(btnGuardar);
    tdAcciones.appendChild(btnEliminar);

    // Agrega todo a la fila
    tr.appendChild(tdImagen);
    tr.appendChild(tdOrden);
    tr.appendChild(tdLink);
    tr.appendChild(tdEstado);
    tr.appendChild(tdAcciones);

    tbody.appendChild(tr); // Añade la fila a la tabla
  }
}
