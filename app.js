// --- 1. CONSTANTES Y ELEMENTOS DEL DOM ---
const TASA_CAMBIO_USD = 26.30;

// Elementos de la UI
const body = document.body;
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const menuBtn = document.getElementById('menu-btn');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const appContent = document.getElementById('app-content');
const addBtn = document.getElementById('add-btn');

// Secciones
const resumenSection = document.getElementById('resumen');
const transaccionesSection = document.getElementById('transacciones');
const informesSection = document.getElementById('informes');
const navLinks = document.querySelectorAll('.sidebar ul li a');

// Elementos de Resumen
const balanceLpsEl = document.getElementById('balance-lps');
const balanceUsdEl = document.getElementById('balance-usd');
const mesIngresosEl = document.getElementById('mes-ingresos');
const mesGastosEl = document.getElementById('mes-gastos');
const mesNetoEl = document.getElementById('mes-neto');
const graficoPlaceholder = document.getElementById('grafico-placeholder');

// Elementos de Transacciones
const listaMovimientosEl = document.getElementById('lista-movimientos');
const filtroFechaInput = document.getElementById('filtro-fecha');
const btnMostrarTodos = document.getElementById('btn-mostrar-todos');

// Elementos del Modal de Añadir Transacción
const addTransactionModal = document.getElementById('add-transaction-modal');
const closeButton = addTransactionModal.querySelector('.close-button');
const addTransactionForm = document.getElementById('add-transaction-form');
const modalDescripcionInput = document.getElementById('modal-descripcion');
const modalMontoInput = document.getElementById('modal-monto');
const modalTipoSelect = document.getElementById('modal-tipo');
const modalCategoriaSelect = document.getElementById('modal-categoria');

// Elementos de Informes
const informeCategoriasMesEl = document.getElementById('informe-categorias-mes');

// --- 2. DATOS ---
// Cargamos las transacciones y categorías desde localStorage.
let transacciones = JSON.parse(localStorage.getItem('transacciones')) || [];
let categorias = JSON.parse(localStorage.getItem('categorias')) || [
    { id: 'salario', nombre: 'Salario', tipo: 'ingreso' },
    { id: 'venta', nombre: 'Venta', tipo: 'ingreso' },
    { id: 'comida', nombre: 'Comida/Mercado', tipo: 'gasto' },
    { id: 'transporte', nombre: 'Transporte', tipo: 'gasto' },
    { id: 'alquiler', nombre: 'Alquiler/Casa', tipo: 'gasto' },
    { id: 'servicios', nombre: 'Servicios Básicos', tipo: 'gasto' },
    { id: 'entretenimiento', nombre: 'Entretenimiento', tipo: 'gasto' },
    { id: 'ropa', nombre: 'Ropa', tipo: 'gasto' },
    { id: 'salud', nombre: 'Salud', tipo: 'gasto' },
    { id: 'educacion', nombre: 'Educación', tipo: 'gasto' },
    { id: 'otros-ingresos', nombre: 'Otros Ingresos', tipo: 'ingreso' },
    { id: 'otros-gastos', nombre: 'Otros Gastos', tipo: 'gasto' },
];

// --- 3. FUNCIONES DE UTILIDAD ---

/**
 * Guarda el array de transacciones en localStorage.
 */
function guardarTransacciones() {
    localStorage.setItem('transacciones', JSON.stringify(transacciones));
}

/**
 * Formatea un número a moneda de Lempiras (Lps).
 * @param {number} valor
 * @returns {string}
 */
function formatLps(valor) {
    return `Lps. ${valor.toFixed(2)}`;
}

/**
 * Formatea un número a moneda de Dólares (USD).
 * @param {number} valor
 * @returns {string}
 */
function formatUsd(valor) {
    return `$ ${valor.toFixed(2)} USD`;
}

/**
 * Obtiene el nombre de una categoría dado su ID.
 * @param {string} idCategoria
 * @returns {string}
 */
function getNombreCategoria(idCategoria) {
    const categoria = categorias.find(cat => cat.id === idCategoria);
    return categoria ? categoria.nombre : 'Sin Categoría';
}

/**
 * Alterna el modo oscuro/claro.
 */
function toggleDarkMode() {
    body.classList.toggle('dark-mode');
    body.classList.toggle('light-mode');
    localStorage.setItem('theme', body.classList.contains('dark-mode') ? 'dark' : 'light');
    updateThemeToggleIcon();
}

/**
 * Actualiza el icono del botón de tema.
 */
function updateThemeToggleIcon() {
    themeToggleBtn.innerText = body.classList.contains('dark-mode') ? '☀️' : '💡';
}

/**
 * Carga el tema guardado en localStorage al iniciar.
 */
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    body.classList.remove('light-mode', 'dark-mode'); // Limpiar clases existentes
    body.classList.add(`${savedTheme}-mode`);
    updateThemeToggleIcon();
}

// --- 4. FUNCIONES PRINCIPALES DE RENDERIZADO Y LÓGICA ---

/**
 * Renderiza toda la interfaz de usuario.
 * Se llama al cargar la página y después de cualquier cambio en los datos.
 */
function renderizarUI() {
    actualizarBalanceYTotales();
    actualizarListaMovimientos(filtroFechaInput.value);
    actualizarInformeCategoriasMes();
    renderizarGraficoGastos();
}

/**
 * Calcula y actualiza el balance total y los totales del mes actual.
 */
function actualizarBalanceYTotales() {
    let balanceTotalLps = 0;
    let ingresosMesLps = 0;
    let gastosMesLps = 0;

    const hoy = new Date();
    const mesActual = hoy.getMonth();
    const anioActual = hoy.getFullYear();

    transacciones.forEach(trans => {
        const monto = parseFloat(trans.montoLps);
        balanceTotalLps += monto;

        const fechaTrans = new Date(trans.fecha);
        if (fechaTrans.getMonth() === mesActual && fechaTrans.getFullYear() === anioActual) {
            if (monto > 0) {
                ingresosMesLps += monto;
            } else {
                gastosMesLps += monto;
            }
        }
    });

    balanceLpsEl.innerText = formatLps(balanceTotalLps);
    balanceUsdEl.innerText = formatUsd(balanceTotalLps / TASA_CAMBIO_USD);
    mesIngresosEl.innerText = formatLps(ingresosMesLps);
    mesGastosEl.innerText = formatLps(Math.abs(gastosMesLps));
    mesNetoEl.innerText = formatLps(ingresosMesLps + gastosMesLps); // Gasto es negativo, así que suma
    if ((ingresosMesLps + gastosMesLps) < 0) {
        mesNetoEl.classList.add('gasto');
        mesNetoEl.classList.remove('ingreso');
    } else {
        mesNetoEl.classList.add('ingreso');
        mesNetoEl.classList.remove('gasto');
    }
}

/**
 * Limpia y vuelve a dibujar la lista de movimientos.
 * Si se pasa una fechaFiltro, solo muestra los de ese día.
 * @param {string} fechaFiltro - Fecha en formato YYYY-MM-DD
 */
function actualizarListaMovimientos(fechaFiltro) {
    listaMovimientosEl.innerHTML = ''; // Limpiamos la lista

    let transaccionesAMostrar = transacciones;

    if (fechaFiltro) {
        transaccionesAMostrar = transacciones.filter(trans => {
            return trans.fecha.startsWith(fechaFiltro);
        });
    }

    // Ordenamos por fecha descendente (más recientes primero)
    transaccionesAMostrar.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    if (transaccionesAMostrar.length === 0) {
        listaMovimientosEl.innerHTML = '<p style="text-align: center; color: #888; margin-top: 20px;">No hay movimientos para esta fecha.</p>';
        return;
    }

    transaccionesAMostrar.forEach(agregarMovimientoDOM);
}

/**
 * Crea y añade un movimiento (<li>) a la lista en el DOM.
 * @param {object} trans - La transacción a añadir.
 */
function agregarMovimientoDOM(trans) {
    const monto = parseFloat(trans.montoLps);
    const tipo = monto > 0 ? 'ingreso' : 'gasto';
    const montoAbsoluto = Math.abs(monto);
    const montoUsd = montoAbsoluto / TASA_CAMBIO_USD;

    const fecha = new Date(trans.fecha);
    const fechaFormateada = fecha.toLocaleDateString('es-HN', {
        year: 'numeric', month: '2-digit', day: '2-digit'
    });
    const horaFormateada = fecha.toLocaleTimeString('es-HN', {
        hour: '2-digit', minute: '2-digit'
    });

    const movimientoItem = document.createElement('li');
    movimientoItem.classList.add(tipo);
    movimientoItem.dataset.id = trans.id; // Para futuras eliminaciones

    movimientoItem.innerHTML = `
        <div class="movimiento-header">
            <span>${trans.descripcion}</span>
            <span class="movimiento-monto monto ${tipo}">
                ${tipo === 'ingreso' ? '+' : '-'} ${formatLps(montoAbsoluto)}
            </span>
        </div>
        <div class="movimiento-details">
            <span class="movimiento-categoria">${getNombreCategoria(trans.categoriaId)}</span>
            <span>${fechaFormateada} ${horaFormateada}</span>
        </div>
        <div class="movimiento-details">
             <span class="monto-usd">${formatUsd(montoUsd)}</span>
             <button class="delete-btn" data-id="${trans.id}">🗑️</button>
        </div>
    `;

    listaMovimientosEl.appendChild(movimientoItem);
}

/**
 * Rellena el select de categorías en el modal.
 */
function cargarOpcionesCategoriasModal() {
    modalCategoriaSelect.innerHTML = ''; // Limpiar opciones anteriores

    const tipoSeleccionado = modalTipoSelect.value;
    const categoriasFiltradas = categorias.filter(cat => cat.tipo === tipoSeleccionado);

    categoriasFiltradas.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.innerText = cat.nombre;
        modalCategoriaSelect.appendChild(option);
    });

    // Si no hay categorías para el tipo, agregar una opción por defecto
    if (categoriasFiltradas.length === 0) {
        const defaultOption = document.createElement('option');
        defaultOption.value = 'otros';
        defaultOption.innerText = 'Otros';
        modalCategoriaSelect.appendChild(defaultOption);
    }
}

/**
 * Manejador para el envío del formulario del modal de añadir transacción.
 */
function manejarSubmitModal(evento) {
    evento.preventDefault();

    if (modalDescripcionInput.value.trim() === '' || modalMontoInput.value.trim() === '') {
        alert('Por favor, rellena todos los campos.');
        return;
    }

    const montoRaw = parseFloat(modalMontoInput.value);
    const tipo = modalTipoSelect.value;
    const montoFinal = tipo === 'gasto' ? -Math.abs(montoRaw) : Math.abs(montoRaw);

    const nuevaTransaccion = {
        id: Date.now(),
        descripcion: modalDescripcionInput.value,
        montoLps: montoFinal,
        fecha: new Date().toISOString(),
        categoriaId: modalCategoriaSelect.value
    };

    transacciones.push(nuevaTransaccion);
    guardarTransacciones();
    renderizarUI();
    cerrarModalTransaccion();

    // Limpiar formulario
    modalDescripcionInput.value = '';
    modalMontoInput.value = '';
    modalTipoSelect.value = 'gasto';
    cargarOpcionesCategoriasModal(); // Recargar para el tipo por defecto
}

/**
 * Abre el modal para añadir una transacción.
 */
function abrirModalTransaccion() {
    cargarOpcionesCategoriasModal(); // Asegurarse de que las categorías estén cargadas
    addTransactionModal.classList.add('open');
}

/**
 * Cierra el modal de añadir transacción.
 */
function cerrarModalTransaccion() {
    addTransactionModal.classList.remove('open');
}

/**
 * Elimina una transacción.
 * @param {string} id - El ID de la transacción a eliminar.
 */
function eliminarTransaccion(id) {
    if (confirm('¿Estás seguro de que quieres eliminar esta transacción?')) {
        transacciones = transacciones.filter(trans => trans.id !== parseInt(id));
        guardarTransacciones();
        renderizarUI();
    }
}

/**
 * Muestra una sección específica de la aplicación.
 * @param {string} sectionId - El ID de la sección a mostrar.
 */
function mostrarSeccion(sectionId) {
    // Ocultar todas las secciones
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    // Mostrar la sección deseada
    document.getElementById(sectionId).classList.add('active');

    // Cerrar sidebar si está abierto
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
}

/**
 * Actualiza el informe de gastos por categoría para el mes actual.
 */
function actualizarInformeCategoriasMes() {
    informeCategoriasMesEl.innerHTML = '';
    const hoy = new Date();
    const mesActual = hoy.getMonth();
    const anioActual = hoy.getFullYear();

    const gastosPorCategoria = {};

    transacciones.forEach(trans => {
        const fechaTrans = new Date(trans.fecha);
        if (fechaTrans.getMonth() === mesActual && fechaTrans.getFullYear() === anioActual && trans.montoLps < 0) {
            const categoria = getNombreCategoria(trans.categoriaId);
            gastosPorCategoria[categoria] = (gastosPorCategoria[categoria] || 0) + Math.abs(trans.montoLps);
        }
    });

    if (Object.keys(gastosPorCategoria).length === 0) {
        informeCategoriasMesEl.innerHTML = '<p style="text-align: center; color: #888; margin-top: 20px;">No hay gastos registrados este mes.</p>';
        return;
    }

    for (const categoria in gastosPorCategoria) {
        const li = document.createElement('li');
        li.innerHTML = `<span>${categoria}:</span> <span>${formatLps(gastosPorCategoria[categoria])}</span>`;
        informeCategoriasMesEl.appendChild(li);
    }
}

/**
 * Renderiza un gráfico de pastel simulado para la distribución de gastos.
 * (Esto es una simulación visual, para un gráfico real se usaría una librería como Chart.js)
 */
function renderizarGraficoGastos() {
    const hoy = new Date();
    const mesActual = hoy.getMonth();
    const anioActual = hoy.getFullYear();

    let totalGastosMes = 0;
    let totalIngresosMes = 0;

    transacciones.forEach(trans => {
        const fechaTrans = new Date(trans.fecha);
        if (fechaTrans.getMonth() === mesActual && fechaTrans.getFullYear() === anioActual) {
            if (trans.montoLps < 0) {
                totalGastosMes += Math.abs(trans.montoLps);
            } else {
                totalIngresosMes += trans.montoLps;
            }
        }
    });

    const totalDineroMes = totalIngresosMes; // Consideramos el dinero disponible como los ingresos del mes
    const ahorroNeto = totalIngresosMes - totalGastosMes;

    // Calcular porcentajes
    let degGastos = 0;
    let degIngresos = 0;
    let degNoGastado = 0;

    if (totalDineroMes > 0) {
        degGastos = (totalGastosMes / totalDineroMes) * 360;
        // Limitar gastos a no exceder 360 grados (o el total de ingresos)
        if (degGastos > 360) degGastos = 360;

        degNoGastado = (ahorroNeto / totalDineroMes) * 360;
        if (degNoGastado < 0) degNoGastado = 0; // No gastado no puede ser negativo
        if (degNoGastado > 360) degNoGastado = 360;

        degIngresos = (totalIngresosMes / totalDineroMes) * 360; // Siempre 360 si los ingresos son el 100%

        // Asegurarse de que no haya solapamiento y el total sea 360
        // Simplificación para el gráfico: mostrar Gastos vs No Gastado (Ahorro)
        // Opcional: una porción para el total de ingresos
        // Para este ejemplo simple, nos enfocamos en gastos vs lo que "sobró" de los ingresos.

        // Si los gastos exceden los ingresos, el "no gastado" es 0 o negativo
        if (ahorroNeto < 0) {
            degNoGastado = 0;
            // Podríamos mostrar "excedido" si quisiéramos
        } else {
            degNoGastado = (ahorroNeto / totalDineroMes) * 360;
        }

        // Si los gastos cubren todos los ingresos, y no hay ahorro, el "no gastado" es 0
        if (degGastos + degNoGastado > 360) {
             degNoGastado = 360 - degGastos;
             if (degNoGastado < 0) degNoGastado = 0;
        }

    }

    if (totalGastosMes === 0 && totalIngresosMes === 0) {
        graficoPlaceholder.innerHTML = '<p>No hay datos suficientes para el gráfico este mes.</p>';
        graficoPlaceholder.classList.remove('pie-chart');
        graficoPlaceholder.removeAttribute('style');
        return;
    } else {
        graficoPlaceholder.innerHTML = '';
        graficoPlaceholder.classList.add('pie-chart');
    }

    // Calcular los ángulos para el conic-gradient
    let startDeg = 0;
    const gastoEndDeg = degGastos;
    const noGastadoStartDeg = degGastos;
    const noGastadoEndDeg = degGastos + degNoGastado;

    graficoPlaceholder.style.setProperty('--gasto-color', '#dc3545'); // Rojo
    graficoPlaceholder.style.setProperty('--ingreso-color', '#28a745'); // Verde (no usado directamente en este gráfico de Gasto vs Ahorro)
    graficoPlaceholder.style.setProperty('--no-gastado-color', '#007bff'); // Azul para el ahorro/no gastado

    // Aplicar los ángulos
    graficoPlaceholder.style.setProperty('--start-deg', '0deg');
    graficoPlaceholder.style.setProperty('--gasto-end-deg', `${gastoEndDeg}deg`);
    graficoPlaceholder.style.setProperty('--ingreso-start-deg', `${noGastadoStartDeg}deg`); // Reutilizamos esta var para el inicio del "no gastado"
    graficoPlaceholder.style.setProperty('--ingreso-end-deg', `${noGastadoEndDeg}deg`); // y su final
    graficoPlaceholder.style.setProperty('--no-gastado-start-deg', `${noGastadoEndDeg}deg`);
    graficoPlaceholder.style.setProperty('--no-gastado-end-deg', '360deg'); // El resto

     // Esto es para el gráfico simple de solo dos secciones: Gastos y Ahorro (o lo que queda)
    graficoPlaceholder.style.background = `conic-gradient(
        var(--gasto-color) 0deg ${degGastos}deg,
        var(--no-gastado-color) ${degGastos}deg ${degGastos + degNoGastado}deg
    )`;

    // Si los gastos son 0, mostrar solo el ahorro.
    if (totalGastosMes === 0 && totalIngresosMes > 0) {
         graficoPlaceholder.style.background = `conic-gradient(var(--no-gastado-color) 0deg 360deg)`;
    }
    // Si los ingresos son 0 pero hay gastos (saldo negativo inicial), mostrar solo gastos (rojo completo)
    else if (totalIngresosMes === 0 && totalGastosMes > 0) {
        graficoPlaceholder.style.background = `conic-gradient(var(--gasto-color) 0deg 360deg)`;
    }
}


// --- 5. EVENT LISTENERS (Oyentes) ---

// Alternar modo oscuro
themeToggleBtn.addEventListener('click', toggleDarkMode);

// Abrir/Cerrar Sidebar
menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
});

// Cerrar sidebar al hacer clic en el overlay
overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
});

// Navegación por secciones del sidebar
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionId = e.target.dataset.section;
        if (sectionId) {
            mostrarSeccion(sectionId);
        }
    });
});

// Abrir modal de añadir transacción
addBtn.addEventListener('click', abrirModalTransaccion);

// Cerrar modal
closeButton.addEventListener('click', cerrarModalTransaccion);
// Cerrar modal al hacer clic fuera del contenido del modal
addTransactionModal.addEventListener('click', (e) => {
    if (e.target === addTransactionModal) {
        cerrarModalTransaccion();
    }
});

// Enviar formulario del modal
addTransactionForm.addEventListener('submit', manejarSubmitModal);

// Filtrar categorías en el modal según el tipo de movimiento
modalTipoSelect.addEventListener('change', cargarOpcionesCategoriasModal);

// Al cambiar la fecha del filtro de transacciones
filtroFechaInput.addEventListener('change', () => actualizarListaMovimientos(filtroFechaInput.value));

// Al hacer clic en "Mostrar Todos" en transacciones
btnMostrarTodos.addEventListener('click', () => {
    filtroFechaInput.value = ''; // Limpiamos el filtro
    actualizarListaMovimientos(''); // Volvemos a renderizar todo sin filtro
});

// Delegación de eventos para botones de eliminar (ya que se añaden dinámicamente)
listaMovimientosEl.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
        const id = e.target.dataset.id;
        eliminarTransaccion(id);
    }
});


// --- 6. INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', () => {
    loadTheme(); // Cargar el tema al inicio
    renderizarUI(); // Renderizar toda la UI al cargar la página
    mostrarSeccion('resumen'); // Mostrar la sección de resumen por defecto
});