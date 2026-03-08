/* --- CONFIG JSONBIN --- */
const BIN_ID = "69acf389ae596e708f6b90c0";
const API_KEY = "$2a$10$RAoYFIRVDHCt4oPJG7YF1.Ov6CPifk3ok4jsYWG0hpSE7FxGA2uU6";

/* --- DATOS --- */
const categorias = ["Todos", "Alimentos", "Bebidas", "Lácteos", "Limpieza"];
let productos = [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

const contenedor = document.getElementById("productos");
const categoriasContainer = document.getElementById("categoriasContainer");

/* --- CATEGORÍAS --- */
categorias.forEach(cat => {
  const btn = document.createElement("button");
  btn.innerText = cat;
  btn.classList.add("categoria-btn");
  btn.onclick = () => filtrarPorCategoria(cat);
  categoriasContainer.appendChild(btn);
});

/* --- FUNCIONES JSONBIN --- */
async function cargarProductos() {
  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, {
      headers: { "X-Master-Key": API_KEY }
    });
    const data = await res.json();
    productos = data.record.productos || [];
    mostrarProductos(productos);
    cargarProductosAdmin();
  } catch(err) { console.error("Error JSONBin:", err); }
}

async function guardarProductos() {
  try {
    await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": API_KEY
      },
      body: JSON.stringify({ productos })
    });
  } catch(err) { console.error("Error guardando en JSONBin:", err); }
}

/* --- FILTRO --- */
function filtrarPorCategoria(cat){
  if(cat==="Todos"){mostrarProductos(productos);}
  else{mostrarProductos(productos.filter(p=>p.categoria===cat));}
  document.querySelectorAll(".categoria-btn").forEach(b => b.classList.remove("activo"));
  event.target.classList.add("activo");
}

function filtrarProductos(){
  const texto = document.getElementById("buscador").value.toLowerCase();
  mostrarProductos(productos.filter(p=>p.nombre.toLowerCase().includes(texto)));
}

/* --- MOSTRAR PRODUCTOS --- */
function mostrarProductos(lista){
  contenedor.innerHTML = "";
  lista.forEach(prod => {
    let precioHTML = `<p>$${prod.precio}</p>`;
    if(prod.oferta){
      precioHTML = `<p><span class="precio-tachado">$${prod.precio}</span> <span class="precio-oferta">$${prod.precioOferta}</span></p>`;
    }
    contenedor.innerHTML += `
      <div class="producto">
        ${prod.oferta?'<span class="etiqueta-oferta">OFERTA</span>':''}
        <img src="${prod.imagen}" alt="${prod.nombre}">
        <h3>${prod.nombre}</h3>
        ${precioHTML}
        <button onclick="agregarAlCarrito(${prod.id})">Agregar</button>
      </div>
    `;
  });
}

/* --- CARRITO --- */
function agregarAlCarrito(id){
  const existe = carrito.find(p=>p.id===id);
  const prod = productos.find(p=>p.id===id);
  const precio = prod.oferta ? prod.precioOferta : prod.precio;
  if(existe){ existe.cantidad++; }
  else{ carrito.push({...prod, precio, cantidad:1}); }
  guardarCarrito();
  actualizarCarrito();
  animacionCarrito();
}

function animacionCarrito(){
  const btn = document.querySelector(".boton-carrito");
  btn.classList.add("carrito-animado");
  setTimeout(()=>btn.classList.remove("carrito-animado"),300);
}

function sumarCantidad(id){ const p=carrito.find(p=>p.id===id); p.cantidad++; guardarCarrito(); actualizarCarrito(); }
function restarCantidad(id){ const p=carrito.find(p=>p.id===id); if(p.cantidad>1){p.cantidad--}else{carrito=carrito.filter(x=>x.id!==id);} guardarCarrito(); actualizarCarrito(); }

function actualizarCarrito(){
  const lista = document.getElementById("listaCarrito");
  lista.innerHTML = "";
  let total=0, cantidadTotal=0;
  carrito.forEach(p=>{
    lista.innerHTML += `
      <div class="item-carrito">
        <span>${p.nombre}</span>
        <div class="controles">
          <button onclick="restarCantidad(${p.id})">-</button>
          <span>${p.cantidad}</span>
          <button onclick="sumarCantidad(${p.id})">+</button>
        </div>
        <span>$${p.precio*p.cantidad}</span>
      </div>
    `;
    total += p.precio*p.cantidad;
    cantidadTotal += p.cantidad;
  });
  document.getElementById("total").innerText = "Total: $" + total;
  document.getElementById("contadorCarrito").innerText = cantidadTotal;
}

function guardarCarrito(){ localStorage.setItem("carrito", JSON.stringify(carrito)); }
function vaciarCarrito(){ carrito=[]; guardarCarrito(); actualizarCarrito(); }
function mostrarCarrito(){ document.getElementById("carrito").classList.remove("oculto"); }
function cerrarCarrito(){ document.getElementById("carrito").classList.add("oculto"); }
function pagar(){
  if(carrito.length===0){ alert("Carrito vacío"); return; }
  let mensaje="Pedido Thi-Ti Almacén%0A%0A";
  carrito.forEach(p => { mensaje+=`${p.nombre} x${p.cantidad} $${p.precio*p.cantidad}%0A`; });
  window.open(`https://wa.me/59893634751?text=${mensaje}`,"_blank");
}

/* --- ADMIN --- */
function modoAdminPrompt(){
  const pass = prompt("Contraseña");
  if(pass==="2003"){ document.getElementById("adminPanel").classList.remove("oculto"); cargarProductosAdmin(); }
}

function cerrarAdmin(){ document.getElementById("adminPanel").classList.add("oculto"); }

function agregarProductoAdmin(){
  const nombre = document.getElementById("nuevoNombre").value;
  const precio = document.getElementById("nuevoPrecio").value;
  const categoria = document.getElementById("nuevoCategoria").value;
  const imagenInput = document.getElementById("nuevoImagen");

  if(!nombre || !precio || !categoria || !imagenInput.files.length){ alert("Completa todos los campos"); return; }

  const reader = new FileReader();
  reader.onload = async function(e){
    productos.push({ id:Date.now(), nombre, precio:parseInt(precio), categoria, imagen:e.target.result });
    await guardarProductos();
    await cargarProductos();
  }
  reader.readAsDataURL(imagenInput.files[0]);
}

/* --- CARGAR PRODUCTOS EN SELECT --- */
function cargarProductosAdmin(){
  const select = document.getElementById("editarProducto");
  select.innerHTML="";
  productos.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.innerText = p.nombre;
    select.appendChild(opt);
  });
}

/* --- GUARDAR EDICIÓN --- */
async function guardarEdicion(){
  const id = parseInt(document.getElementById("editarProducto").value);
  const precio = parseInt(document.getElementById("editarPrecio").value);
  const oferta = document.getElementById("activarOferta").checked;
  const precioOferta = parseInt(document.getElementById("precioOferta").value);
  const prod = productos.find(p=>p.id===id);
  if(precio) prod.precio = precio;
  if(oferta){ prod.oferta=true; prod.precioOferta=precioOferta; }
  else{ prod.oferta=false; delete prod.precioOferta; }
  await guardarProductos();
  await cargarProductos();
}

/* --- BORRAR PRODUCTO --- */
async function borrarProducto(){
  const id = parseInt(document.getElementById("editarProducto").value);
  productos = productos.filter(p=>p.id!==id);
  await guardarProductos();
  await cargarProductos();
}

/* --- INICIO --- */
cargarProductos();
actualizarCarrito();

/* --- LLENAR SELECT DE CATEGORÍAS --- */
const selectCat = document.getElementById("nuevoCategoria");
categorias.forEach(c=>{
  if(c!=="Todos"){
    const opt = document.createElement("option");
    opt.value=c; opt.innerText=c;
    selectCat.appendChild(opt);
  }
});

/* --- AUTORECARGA PARA TODOS LOS USUARIOS --- */
setInterval(cargarProductos, 15000); // cada 15 segundos