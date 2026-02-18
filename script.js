// --- VARIABLES Y ELEMENTOS ---
let peliculas = JSON.parse(localStorage.getItem('peliculas')) || [
    {
        id: Date.now(),
        titulo: "Inception",
        genero: "Ciencia Ficción",
        director: "Christopher Nolan",
        ano: 2010,
        calificacion: 8.8,
        descripcion: "Un ladrón que roba secretos corporativos a través del uso de la tecnología de compartir sueños.",
        imagen: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_.jpg"
    }
];

let editando = false;
let peliculaIdEditando = null;

// Elementos de la UI
const loginSection = document.getElementById('loginSection');
const mainContent = document.getElementById('mainContent');
const btnAgregar = document.getElementById('btnAgregar');
const btnLogout = document.getElementById('btnLogout');
const btnLogin = document.getElementById('btnLogin');
const gridPeliculas = document.getElementById('gridPeliculas');
const carouselMovies = document.getElementById('carouselMovies');

// --- SISTEMA DE LOGIN ---
document.getElementById('formLogin').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('inputUser').value;
    const pass = document.getElementById('inputPassword').value;

    // Validación simple (puedes mejorarla con una lista de usuarios en localStorage)
    if ((user === 'admin' && pass === 'admin123') || (user === 'usuario' && pass === '1234')) {
        localStorage.setItem('sesion', JSON.stringify({ user }));
        verificarSesion();
    } else {
        alert("Credenciales incorrectas");
    }
});

function verificarSesion() {
    const sesion = JSON.parse(localStorage.getItem('sesion'));
    if (sesion) {
        loginSection.style.display = 'none';
        mainContent.style.display = 'block';
        btnAgregar.style.display = 'block';
        btnLogout.style.display = 'block';
        btnLogin.style.display = 'none';
        renderPeliculas();
    } else {
        loginSection.style.display = 'flex';
        mainContent.style.display = 'none';
        btnAgregar.style.display = 'none';
        btnLogout.style.display = 'none';
        btnLogin.style.display = 'block';
    }
}

btnLogout.addEventListener('click', () => {
    localStorage.removeItem('sesion');
    verificarSesion();
});

// Ejecutar al cargar
verificarSesion();

// --- FUNCIONES CORE ---

// GUARDAR / ACTUALIZAR
document.getElementById('btnGuardarPelicula').addEventListener('click', () => {
    const nuevaPeli = {
        id: editando ? peliculaIdEditando : Date.now(),
        titulo: document.getElementById('inputTitulo').value,
        genero: document.getElementById('inputGenero').value,
        director: document.getElementById('inputDirector').value,
        ano: document.getElementById('inputAno').value,
        calificacion: document.getElementById('inputCalificacion').value,
        descripcion: document.getElementById('inputDescripcion').value,
        imagen: document.getElementById('inputImagen').value
    };

    if (editando) {
        peliculas = peliculas.map(p => p.id === peliculaIdEditando ? nuevaPeli : p);
        editando = false;
    } else {
        peliculas.push(nuevaPeli);
    }

    localStorage.setItem('peliculas', JSON.stringify(peliculas));
    document.getElementById('formPelicula').reset();
    bootstrap.Modal.getInstance(document.getElementById('modalPelicula')).hide();
    renderPeliculas();
});

// ELIMINAR
function eliminarPelicula(id) {
    if (confirm('¿Estás seguro de eliminar esta película?')) {
        peliculas = peliculas.filter(p => p.id !== id);
        localStorage.setItem('peliculas', JSON.stringify(peliculas));
        renderPeliculas();
    }
}

// PREPARAR EDICIÓN
function prepararEdicion(id) {
    const p = peliculas.find(p => p.id === id);
    document.getElementById('inputTitulo').value = p.titulo;
    document.getElementById('inputGenero').value = p.genero;
    document.getElementById('inputDirector').value = p.director;
    document.getElementById('inputAno').value = p.ano;
    document.getElementById('inputCalificacion').value = p.calificacion;
    document.getElementById('inputDescripcion').value = p.descripcion;
    document.getElementById('inputImagen').value = p.imagen;
    
    document.getElementById('modalTitulo').innerText = "Editar Película";
    editando = true;
    peliculaIdEditando = id;
}

// --- BUSCADOR Y FILTROS ---
const inputBuscar = document.getElementById('inputBuscar');
const selectGenero = document.getElementById('selectGenero');

function filtrarPeliculas() {
    const busqueda = inputBuscar.value.toLowerCase();
    const genero = selectGenero.value;

    const filtradas = peliculas.filter(p => {
        const coincideNombre = p.titulo.toLowerCase().includes(busqueda);
        const coincideGenero = genero === "" || p.genero === genero;
        return coincideNombre && coincideGenero;
    });

    renderPeliculas(filtradas);
}

inputBuscar.addEventListener('input', filtrarPeliculas);
selectGenero.addEventListener('change', filtrarPeliculas);

function renderPeliculas(datos = peliculas) {
    gridPeliculas.innerHTML = '';
    carouselMovies.innerHTML = '';

    if (datos.length === 0) {
        document.getElementById('sinResultados').style.display = 'block';
    } else {
        document.getElementById('sinResultados').style.display = 'none';
    }

    datos.forEach(p => {
        // Renderizar en Grid principal
        gridPeliculas.innerHTML += `
            <div class="col-12 col-sm-6 col-lg-3">
                <div class="movie-card">
                    <img src="${p.imagen}" class="movie-image" alt="${p.titulo}">
                    <div class="movie-content">
                        <span class="movie-genre">${p.genero}</span>
                        <h5 class="movie-title">${p.titulo}</h5>
                        <p class="movie-rating">⭐ ${p.calificacion}</p>
                        <div class="movie-actions">
                            <button class="btn btn-warning btn-sm" onclick="prepararEdicion(${p.id})" data-bs-toggle="modal" data-bs-target="#modalPelicula"><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-danger btn-sm" onclick="eliminarPelicula(${p.id})"><i class="bi bi-trash"></i></button>
                            <button class="btn btn-info btn-sm" onclick="verDetalles(${p.id})" data-bs-toggle="modal" data-bs-target="#modalDetalles"><i class="bi bi-eye"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Renderizar en Slider (Solo las últimas 5)
        carouselMovies.innerHTML += `
            <div class="slider-movie-card" onclick="verDetalles(${p.id})" data-bs-toggle="modal" data-bs-target="#modalDetalles">
                <img src="${p.imagen}" alt="${p.titulo}">
                <div class="slider-movie-info">
                    <h6>${p.titulo}</h6>
                </div>
            </div>
        `;
    });
}

// Funciones adicionales para el Slider y Detalles
function scrollSlider(direction) {
    const container = document.getElementById('carouselMovies');
    const scrollAmount = 300;
    container.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
}

function verDetalles(id) {
    const p = peliculas.find(p => p.id === id);
    document.getElementById('detallesTitulo').innerText = p.titulo;
    document.getElementById('detallesImagen').src = p.imagen;
    document.getElementById('detallesGenero').innerText = p.genero;
    document.getElementById('detallesDirector').innerText = p.director;
    document.getElementById('detallesAno').innerText = p.ano;
    document.getElementById('detallesCalificacion').innerText = p.calificacion;
    document.getElementById('detallesDescripcion').innerText = p.descripcion;
}
