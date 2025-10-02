let productosData = []; // Guardar todos los productos para filtrarlos

document.addEventListener("DOMContentLoaded", async () => {
  await cargarCategorias();
  await cargarProductos();

  const form = document.getElementById("formAgregarProducto");
  form.addEventListener("submit", agregarProducto);

  // 🔍 Evento del buscador
  const buscador = document.getElementById("buscadorProductos");
  if (buscador) {
    buscador.addEventListener("input", filtrarProductos);
  }
});

// Cargar categorías únicas desde productos existentes
async function cargarCategorias() {
  const { data, error } = await supabaseAdmin.from('productos').select('categoria');

  if (error) {
    console.error("Error al cargar categorías:", error.message);
    return;
  }

  const categoriasUnicas = [...new Set(data.map(p => p.categoria).filter(Boolean))];
  const lista = document.getElementById("listaCategorias");
  lista.innerHTML = "";

  categoriasUnicas.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    lista.appendChild(option);
  });
}

// Cargar productos y guardarlos en memoria
async function cargarProductos() {
  const { data, error } = await supabaseAdmin.from('productos').select('*').order('id', { ascending: true });

  if (error) {
    console.error("Error al cargar productos:", error.message);
    return;
  }

  productosData = data; // Guardamos todos los productos para filtrar
  renderizarTabla(productosData);
}

// Renderizar productos en la tabla
function renderizarTabla(lista) {
  const tbody = document.querySelector("#tablaProductos tbody");
  tbody.innerHTML = "";

  lista.forEach(producto => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td><input type="text" name="nombre" value="${producto.nombre}" data-id="${producto.id}" data-campo="nombre"></td>
      <td><input type="number" name="precio" value="${producto.precio_venta}" data-id="${producto.id}" data-campo="precio_venta"></td>
      <td><input type="number" name="stock" value="${producto.stock}" data-id="${producto.id}" data-campo="stock"></td>
      <td>${producto.categoria}</td>
      <td><input type="checkbox" ${producto.activo ? 'checked' : ''} data-id="${producto.id}" data-campo="activo"></td>
      <td><input type="checkbox" ${producto.es_promocion ? 'checked' : ''} data-id="${producto.id}" data-campo="es_promocion"></td>
      <td>
        <img src="${producto.imagen_url}" alt="Producto" width="50">
        <input type="file" id="file-${producto.id}" data-id="${producto.id}" data-campo="imagen_url" style="display:none;">
        <button class="boton-accion editar-imagen" onclick="document.getElementById('file-${producto.id}').click()">Editar IMG</button>
      </td>
      <td>
        <button class="boton-accion guardar" onclick="guardarCambios(${producto.id})">Guardar</button>
        <button class="boton-accion eliminar" onclick="eliminarProducto(${producto.id})">Eliminar</button>
      </td>
    `;

    tbody.appendChild(fila);
  });
}

// 🔍 Filtrar productos en tiempo real
function filtrarProductos() {
  const texto = document.getElementById("buscadorProductos").value.toLowerCase();
  const filtrados = productosData.filter(p =>
    p.nombre.toLowerCase().includes(texto) ||
    (p.categoria && p.categoria.toLowerCase().includes(texto))
  );
  renderizarTabla(filtrados);
}

// Agregar producto nuevo
async function agregarProducto(e) {
  e.preventDefault();

  const imagenFile = document.getElementById("imagenProducto").files[0];
  const nombre = document.getElementById("nombreProducto").value.trim();
  const precio = parseFloat(document.getElementById("precioProducto").value);
  const stock = parseInt(document.getElementById("stockProducto").value);
  const categoria = document.getElementById("categoriaProducto").value.trim();
  const activo = document.getElementById("activoProducto").checked;
  const es_promocion = document.getElementById("promocionProducto").checked;

  if (!imagenFile) return alert("Selecciona una imagen");

  const nombreArchivo = `${Date.now()}_${imagenFile.name}`;
  const { error: imgError } = await supabaseAdmin.storage.from("imagenes").upload(`productos/${nombreArchivo}`, imagenFile);

  if (imgError) {
    console.error("Error subiendo imagen:", imgError.message);
    return;
  }

  const imagen_url = `https://chmcceutjbxjftdinllk.supabase.co/storage/v1/object/public/imagenes/productos/${nombreArchivo}`;

  const { error } = await supabaseAdmin.from("productos").insert({
    nombre,
    precio_venta: precio,
    stock,
    categoria,
    activo,
    es_promocion,
    imagen_url
  });

  if (error) {
    console.error("Error al agregar producto:", error.message);
    return;
  }

  e.target.reset();
  await cargarCategorias();
  await cargarProductos();
}

// Guardar cambios editados
async function guardarCambios(id) {
  const inputs = document.querySelectorAll(`[data-id="${id}"]`);
  const cambios = {};

  inputs.forEach(input => {
    const campo = input.dataset.campo;

    if (campo === "activo" || campo === "es_promocion") {
      cambios[campo] = input.checked;
    } else if (campo === "imagen_url") {
      if (input.files && input.files.length > 0) {
        cambios[campo] = input.files[0];
      }
    } else {
      cambios[campo] = input.value;
    }
  });

  // Subir imagen nueva si existe
  if (cambios.imagen_url instanceof File) {
    const nombreArchivo = `${Date.now()}_${cambios.imagen_url.name}`;
    const { error: imgError } = await supabaseAdmin.storage
      .from("imagenes")
      .upload(`productos/${nombreArchivo}`, cambios.imagen_url);

    if (imgError) return console.error("Error al subir imagen:", imgError.message);

    cambios.imagen_url = `https://chmcceutjbxjftdinllk.supabase.co/storage/v1/object/public/imagenes/productos/${nombreArchivo}`;
  } else {
    delete cambios.imagen_url;
  }

  const { error } = await supabaseAdmin.from("productos").update(cambios).eq("id", id);

  if (error) {
    console.error("Error al guardar cambios:", error.message);
    return;
  }

  await cargarCategorias();
  await cargarProductos();
}

// Eliminar producto
async function eliminarProducto(id) {
  if (!confirm("¿Estás seguro de eliminar este producto?")) return;

  const { error } = await supabaseAdmin.from("productos").delete().eq("id", id);

  if (error) {
    console.error("Error al eliminar producto:", error.message);
    return;
  }

  await cargarCategorias();
  await cargarProductos();
}
