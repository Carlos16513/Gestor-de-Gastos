// ============================================
// BASE DE DATOS - LocalStorage
// ============================================

class Database {
    constructor() {
        this.gastos = this.cargar('gastos') || [];
        this.prestamos = this.cargar('prestamos') || [];
        this.ingresos = this.cargar('ingresos') || [];
    }

    cargar(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }

    guardar(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    agregarGasto(gasto) {
        gasto.id = Date.now();
        gasto.recurrente = gasto.recurrente || false;
        this.gastos.push(gasto);
        this.guardar('gastos', this.gastos);
    }

    eliminarGasto(id) {
        this.gastos = this.gastos.filter(g => g.id !== id);
        this.guardar('gastos', this.gastos);
    }

    agregarPrestamo(prestamo) {
        prestamo.id = Date.now();
        prestamo.pagado = false;
        this.prestamos.push(prestamo);
        this.guardar('prestamos', this.prestamos);
    }

    marcarPagado(id) {
        const prestamo = this.prestamos.find(p => p.id === id);
        if (prestamo) {
            prestamo.pagado = true;
            this.guardar('prestamos', this.prestamos);
        }
    }

    eliminarPrestamo(id) {
        this.prestamos = this.prestamos.filter(p => p.id !== id);
        this.guardar('prestamos', this.prestamos);
    }

    obtenerGastos() {
        return this.gastos;
    }

    obtenerPrestamos() {
        return this.prestamos;
    }

    agregarIngreso(ingreso) {
        // Verificar si ya existe un ingreso para ese mes
        const index = this.ingresos.findIndex(i => i.mes === ingreso.mes);
        if (index !== -1) {
            this.ingresos[index] = ingreso;
        } else {
            this.ingresos.push(ingreso);
        }
        this.guardar('ingresos', this.ingresos);
    }

    obtenerIngreso(mes) {
        return this.ingresos.find(i => i.mes === mes);
    }

    obtenerIngresos() {
        return this.ingresos;
    }

    eliminarIngreso(mes) {
        this.ingresos = this.ingresos.filter(i => i.mes !== mes);
        this.guardar('ingresos', this.ingresos);
    }
}

// Instancia global de la base de datos
const db = new Database();

// ============================================
// GESTIÓN DE TABS
// ============================================

function inicializarTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Remover active de todos
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Activar el seleccionado
            btn.classList.add('active');
            document.getElementById(targetTab).classList.add('active');

            // Actualizar datos según la pestaña
            if (targetTab === 'resumen') {
                actualizarResumen();
            } else if (targetTab === 'prestamos') {
                renderizarPrestamos();
            } else if (targetTab === 'mensual') {
                renderizarVistaMensual();
                renderizarGastosRecurrentes();
            } else if (targetTab === 'presupuesto') {
                inicializarPresupuesto();
            }
        });
    });
}

// ============================================
// FORMULARIO DE GASTOS
// ============================================

function inicializarFormularioGastos() {
    const form = document.getElementById('gastoForm');
    const fechaInput = document.getElementById('fecha');
    const esPrestamoCheck = document.getElementById('esPrestamo');
    const prestamoFields = document.getElementById('prestamoFields');
    
    // Establecer fecha actual por defecto
    fechaInput.value = new Date().toISOString().split('T')[0];

    // Mostrar/ocultar campos de préstamo
    esPrestamoCheck.addEventListener('change', (e) => {
        prestamoFields.style.display = e.target.checked ? 'block' : 'none';
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const gasto = {
            concepto: document.getElementById('concepto').value,
            monto: parseFloat(document.getElementById('monto').value),
            categoria: document.getElementById('categoria').value,
            fecha: document.getElementById('fecha').value,
            recurrente: document.getElementById('recurrente').checked
        };

        db.agregarGasto(gasto);
        
        // Si es un préstamo, también agregarlo a préstamos
        if (esPrestamoCheck.checked) {
            const prestamo = {
                nombre: document.getElementById('nombrePrestamista').value,
                tipo: document.getElementById('tipoPrestamoGasto').value,
                monto: gasto.monto,
                fecha: gasto.fecha,
                notas: document.getElementById('notasPrestamo2').value
            };
            db.agregarPrestamo(prestamo);
        }
        
        form.reset();
        fechaInput.value = new Date().toISOString().split('T')[0];
        prestamoFields.style.display = 'none';
        
        renderizarGastos();
        renderizarPrestamos();
        actualizarPresupuestoActual(); // Actualizar presupuesto cuando se agrega gasto
        mostrarNotificacion(esPrestamoCheck.checked ? 'Gasto y préstamo agregados' : 'Gasto agregado correctamente', 'success');
    });
}

function renderizarGastos() {
    const tbody = document.getElementById('listaGastos');
    const gastos = db.obtenerGastos().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    if (gastos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <div class="empty-state-icon">📭</div>
                    <p>No hay gastos registrados</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = gastos.map(gasto => `
        <tr>
            <td>${formatearFecha(gasto.fecha)}</td>
            <td>${gasto.concepto}</td>
            <td><span class="badge badge-${obtenerColorCategoria(gasto.categoria)}">${gasto.categoria}</span></td>
            <td><strong>$${gasto.monto.toFixed(2)}</strong></td>
            <td>
                ${gasto.recurrente ? '<button class="btn btn-success" onclick="eliminarGasto(' + gasto.id + ')">🗑️ Eliminar</button>' : '<button class="btn btn-danger" onclick="eliminarGasto(' + gasto.id + ')">🗑️ Eliminar</button>'}
            </td>
        </tr>
    `).join('');
}

function eliminarGasto(id) {
    if (confirm('¿Estás seguro de eliminar este gasto?')) {
        db.eliminarGasto(id);
        renderizarGastos();
        actualizarPresupuestoActual(); // Actualizar presupuesto cuando se elimina gasto
        mostrarNotificacion('Gasto eliminado', 'danger');
    }
}

function obtenerColorCategoria(categoria) {
    const colores = {
        'Alimentación': 'success',
        'Transporte': 'warning',
        'Servicios': 'danger',
        'Entretenimiento': 'success',
        'Salud': 'warning',
        'Educación': 'success',
        'Otros': 'warning'
    };
    return colores[categoria] || 'warning';
}

// ============================================
// RESUMEN Y ESTADÍSTICAS
// ============================================

function actualizarResumen() {
    const gastos = db.obtenerGastos();
    const hoy = new Date();
    
    // Gastos por período
    const gastoDiario = calcularGastoPorPeriodo(gastos, 'dia', hoy);
    const gastoMensual = calcularGastoPorPeriodo(gastos, 'mes', hoy);
    const gastoAnual = calcularGastoPorPeriodo(gastos, 'año', hoy);

    document.getElementById('gastoDiario').textContent = `$${gastoDiario.toFixed(2)}`;
    document.getElementById('gastoMensual').textContent = `$${gastoMensual.toFixed(2)}`;
    document.getElementById('gastoAnual').textContent = `$${gastoAnual.toFixed(2)}`;

    // Gráfico por categorías
    renderizarGraficoCategorias(gastos);
    
    // Gráfico mensual
    renderizarGraficoMensual(gastos);
}

function calcularGastoPorPeriodo(gastos, periodo, fecha) {
    return gastos
        .filter(gasto => {
            const fechaGasto = new Date(gasto.fecha);
            switch(periodo) {
                case 'dia':
                    return fechaGasto.toDateString() === fecha.toDateString();
                case 'mes':
                    return fechaGasto.getMonth() === fecha.getMonth() && 
                           fechaGasto.getFullYear() === fecha.getFullYear();
                case 'año':
                    return fechaGasto.getFullYear() === fecha.getFullYear();
                default:
                    return false;
            }
        })
        .reduce((total, gasto) => total + gasto.monto, 0);
}

function renderizarGraficoCategorias(gastos) {
    const container = document.getElementById('categoriaChart');
    const categorias = {};

    // Agrupar por categoría
    gastos.forEach(gasto => {
        categorias[gasto.categoria] = (categorias[gasto.categoria] || 0) + gasto.monto;
    });

    const total = Object.values(categorias).reduce((a, b) => a + b, 0);

    if (total === 0) {
        container.innerHTML = '<p class="empty-state">No hay datos para mostrar</p>';
        return;
    }

    container.innerHTML = Object.entries(categorias)
        .sort((a, b) => b[1] - a[1])
        .map(([categoria, monto]) => {
            const porcentaje = (monto / total * 100).toFixed(1);
            return `
                <div class="category-bar">
                    <div class="category-label">
                        <span>${categoria}</span>
                        <span><strong>$${monto.toFixed(2)}</strong> (${porcentaje}%)</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${porcentaje}%">
                            ${porcentaje}%
                        </div>
                    </div>
                </div>
            `;
        }).join('');
}

function renderizarGraficoMensual(gastos) {
    const ctx = document.getElementById('graficoMensual');
    
    // Destruir gráfico anterior si existe
    if (window.graficoMensual instanceof Chart) {
        window.graficoMensual.destroy();
    }

    // Preparar datos de últimos 12 meses
    const meses = [];
    const datos = [];
    const hoy = new Date();

    for (let i = 11; i >= 0; i--) {
        const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
        const nombreMes = fecha.toLocaleDateString('es-ES', { month: 'short', year: 'numeric' });
        meses.push(nombreMes);

        const gastoMes = gastos
            .filter(g => {
                const fechaGasto = new Date(g.fecha);
                return fechaGasto.getMonth() === fecha.getMonth() && 
                       fechaGasto.getFullYear() === fecha.getFullYear();
            })
            .reduce((total, g) => total + g.monto, 0);
        
        datos.push(gastoMes);
    }

    window.graficoMensual = new Chart(ctx, {
        type: 'line',
        data: {
            labels: meses,
            datasets: [{
                label: 'Gastos Mensuales',
                data: datos,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return '$' + context.parsed.y.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// ============================================
// PRÉSTAMOS
// ============================================

function inicializarFormularioPrestamos() {
    const form = document.getElementById('prestamoForm');
    const fechaInput = document.getElementById('fechaPrestamo');
    
    fechaInput.value = new Date().toISOString().split('T')[0];

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const prestamo = {
            nombre: document.getElementById('nombrePrestamo').value,
            tipo: document.getElementById('tipoPrestamo').value,
            monto: parseFloat(document.getElementById('montoPrestamo').value),
            fecha: document.getElementById('fechaPrestamo').value,
            notas: document.getElementById('notasPrestamo').value
        };

        db.agregarPrestamo(prestamo);
        form.reset();
        fechaInput.value = new Date().toISOString().split('T')[0];
        
        renderizarPrestamos();
        mostrarNotificacion('Préstamo registrado correctamente', 'success');
    });
}

function renderizarPrestamos() {
    const tbody = document.getElementById('listaPrestamos');
    const prestamos = db.obtenerPrestamos().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    // Calcular totales
    const totalPrestado = prestamos
        .filter(p => p.tipo === 'prestado' && !p.pagado)
        .reduce((total, p) => total + p.monto, 0);
    
    const totalRecibido = prestamos
        .filter(p => p.tipo === 'recibido' && !p.pagado)
        .reduce((total, p) => total + p.monto, 0);

    document.getElementById('totalPrestado').textContent = `$${totalPrestado.toFixed(2)}`;
    document.getElementById('totalRecibido').textContent = `$${totalRecibido.toFixed(2)}`;

    if (prestamos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <div class="empty-state-icon">💸</div>
                    <p>No hay préstamos registrados</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = prestamos.map(prestamo => `
        <tr>
            <td>${formatearFecha(prestamo.fecha)}</td>
            <td>${prestamo.nombre}</td>
            <td><span class="badge badge-${prestamo.tipo === 'prestado' ? 'success' : 'danger'}">${prestamo.tipo === 'prestado' ? '💸 Yo presté' : '💳 Me prestaron'}</span></td>
            <td><strong>$${prestamo.monto.toFixed(2)}</strong></td>
            <td>
                ${prestamo.pagado 
                    ? '<span class="badge badge-success">✓ Pagado</span>' 
                    : '<span class="badge badge-warning">⏳ Pendiente</span>'}
            </td>
            <td>
                ${!prestamo.pagado ? `<button class="btn btn-success" onclick="marcarPagado(${prestamo.id})">✓ Marcar Pagado</button>` : ''}
                <button class="btn btn-danger" onclick="eliminarPrestamo(${prestamo.id})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

function marcarPagado(id) {
    db.marcarPagado(id);
    renderizarPrestamos();
    mostrarNotificacion('Préstamo marcado como pagado', 'success');
}

function eliminarPrestamo(id) {
    if (confirm('¿Estás seguro de eliminar este préstamo?')) {
        db.eliminarPrestamo(id);
        renderizarPrestamos();
        mostrarNotificacion('Préstamo eliminado', 'danger');
    }
}

// ============================================
// EXPORTAR A EXCEL
// ============================================

function exportarExcel() {
    const gastos = db.obtenerGastos();
    
    if (gastos.length === 0) {
        alert('No hay gastos para exportar');
        return;
    }

    // Preparar datos
    const datos = gastos.map(g => ({
        'Fecha': g.fecha,
        'Concepto': g.concepto,
        'Categoría': g.categoria,
        'Monto': g.monto
    }));

    // Crear libro de trabajo
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datos);

    // Ajustar ancho de columnas
    ws['!cols'] = [
        { wch: 12 },
        { wch: 30 },
        { wch: 15 },
        { wch: 12 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Gastos');

    // Descargar archivo
    const fecha = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `gastos_${fecha}.xlsx`);
    
    mostrarNotificacion('Excel exportado correctamente', 'success');
}

function exportarPrestamosExcel() {
    const prestamos = db.obtenerPrestamos();
    
    if (prestamos.length === 0) {
        alert('No hay préstamos para exportar');
        return;
    }

    const datos = prestamos.map(p => ({
        'Fecha': p.fecha,
        'Nombre': p.nombre,
        'Tipo': p.tipo === 'prestado' ? 'Yo presté' : 'Me prestaron',
        'Monto': p.monto,
        'Estado': p.pagado ? 'Pagado' : 'Pendiente',
        'Notas': p.notas || ''
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datos);

    ws['!cols'] = [
        { wch: 12 },
        { wch: 25 },
        { wch: 15 },
        { wch: 12 },
        { wch: 12 },
        { wch: 30 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Préstamos');

    const fecha = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `prestamos_${fecha}.xlsx`);
    
    mostrarNotificacion('Excel exportado correctamente', 'success');
}

// ============================================
// UTILIDADES
// ============================================

function formatearFecha(fecha) {
    return new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// ============================================
// VISTA MENSUAL
// ============================================

let mesActualVista = new Date();
let mesSeleccionado = null;

function renderizarVistaMensual() {
    const container = document.getElementById('monthsGrid');
    const gastos = db.obtenerGastos();
    
    // Obtener año actual de vista
    const año = mesActualVista.getFullYear();
    
    // Crear 12 meses
    const mesesData = [];
    for (let mes = 0; mes < 12; mes++) {
        const fecha = new Date(año, mes, 1);
        const nombreMes = fecha.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
        
        const gastosDelMes = gastos.filter(g => {
            const fechaGasto = new Date(g.fecha);
            return fechaGasto.getMonth() === mes && fechaGasto.getFullYear() === año;
        });
        
        const totalMes = gastosDelMes.reduce((sum, g) => sum + g.monto, 0);
        
        mesesData.push({
            mes,
            año,
            nombreMes,
            total: totalMes,
            cantidad: gastosDelMes.length
        });
    }
    
    container.innerHTML = mesesData.map(m => `
        <div class="month-card ${mesSeleccionado && mesSeleccionado.mes === m.mes && mesSeleccionado.año === m.año ? 'selected' : ''}" 
             onclick="seleccionarMes(${m.mes}, ${m.año})">
            <div class="month-card-header">${m.nombreMes.split(' ')[0]}</div>
            <div class="month-card-amount">$${m.total.toFixed(2)}</div>
            <div class="month-card-count">${m.cantidad} gasto${m.cantidad !== 1 ? 's' : ''}</div>
        </div>
    `).join('');
}

function cambiarVistaMeses(direccion) {
    if (direccion === 'anterior') {
        mesActualVista.setFullYear(mesActualVista.getFullYear() - 1);
    } else if (direccion === 'siguiente') {
        mesActualVista.setFullYear(mesActualVista.getFullYear() + 1);
    } else if (direccion === 'hoy') {
        mesActualVista = new Date();
    }
    
    renderizarVistaMensual();
}

function seleccionarMes(mes, año) {
    mesSeleccionado = { mes, año };
    renderizarVistaMensual();
    mostrarDetalleMes(mes, año);
}

function mostrarDetalleMes(mes, año) {
    const card = document.getElementById('monthDetailCard');
    const title = document.getElementById('monthDetailTitle');
    const gastos = db.obtenerGastos();
    
    const fecha = new Date(año, mes, 1);
    const nombreMes = fecha.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    
    const gastosDelMes = gastos.filter(g => {
        const fechaGasto = new Date(g.fecha);
        return fechaGasto.getMonth() === mes && fechaGasto.getFullYear() === año;
    });
    
    const totalMes = gastosDelMes.reduce((sum, g) => sum + g.monto, 0);
    const recurrentesMes = gastosDelMes.filter(g => g.recurrente).reduce((sum, g) => sum + g.monto, 0);
    
    title.textContent = `Detalle de ${nombreMes}`;
    document.getElementById('totalMesDetalle').textContent = `$${totalMes.toFixed(2)}`;
    document.getElementById('recurrentesMesDetalle').textContent = `$${recurrentesMes.toFixed(2)}`;
    document.getElementById('cantidadMesDetalle').textContent = gastosDelMes.length;
    
    const tbody = document.getElementById('monthDetailTable');
    
    if (gastosDelMes.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <div class="empty-state-icon">📭</div>
                    <p>No hay gastos en este mes</p>
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = gastosDelMes
            .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
            .map(gasto => `
            <tr>
                <td>${formatearFecha(gasto.fecha)}</td>
                <td>${gasto.concepto}</td>
                <td><span class="badge badge-${obtenerColorCategoria(gasto.categoria)}">${gasto.categoria}</span></td>
                <td><strong>$${gasto.monto.toFixed(2)}</strong></td>
                <td>
                    ${gasto.recurrente 
                        ? '<span class="badge badge-recurrent">💫 Recurrente</span>' 
                        : '<span class="badge badge-warning">Único</span>'}
                </td>
                <td>
                    <button class="btn btn-danger" onclick="eliminarGasto(${gasto.id})">🗑️</button>
                </td>
            </tr>
        `).join('');
    }
    
    card.style.display = 'block';
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function exportarMesExcel() {
    if (!mesSeleccionado) {
        alert('Selecciona un mes primero');
        return;
    }
    
    const gastos = db.obtenerGastos();
    const gastosDelMes = gastos.filter(g => {
        const fechaGasto = new Date(g.fecha);
        return fechaGasto.getMonth() === mesSeleccionado.mes && 
               fechaGasto.getFullYear() === mesSeleccionado.año;
    });
    
    if (gastosDelMes.length === 0) {
        alert('No hay gastos en este mes para exportar');
        return;
    }
    
    const datos = gastosDelMes.map(g => ({
        'Fecha': g.fecha,
        'Concepto': g.concepto,
        'Categoría': g.categoria,
        'Monto': g.monto,
        'Tipo': g.recurrente ? 'Recurrente' : 'Único'
    }));
    
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datos);
    
    ws['!cols'] = [
        { wch: 12 },
        { wch: 30 },
        { wch: 15 },
        { wch: 12 },
        { wch: 12 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, 'Gastos del Mes');
    
    const fecha = new Date(mesSeleccionado.año, mesSeleccionado.mes, 1);
    const nombreArchivo = fecha.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(' ', '_');
    XLSX.writeFile(wb, `gastos_${nombreArchivo}.xlsx`);
    
    mostrarNotificacion('Excel exportado correctamente', 'success');
}

function copiarGastosAlSiguienteMes() {
    if (!mesSeleccionado) {
        alert('Selecciona un mes primero');
        return;
    }
    
    const gastos = db.obtenerGastos();
    const gastosRecurrentes = gastos.filter(g => {
        const fechaGasto = new Date(g.fecha);
        return fechaGasto.getMonth() === mesSeleccionado.mes && 
               fechaGasto.getFullYear() === mesSeleccionado.año &&
               g.recurrente === true;
    });
    
    if (gastosRecurrentes.length === 0) {
        alert('No hay gastos recurrentes en este mes para copiar');
        return;
    }
    
    const siguienteMes = new Date(mesSeleccionado.año, mesSeleccionado.mes + 1, 1);
    let copiados = 0;
    
    gastosRecurrentes.forEach(gasto => {
        const fechaGasto = new Date(gasto.fecha);
        const dia = fechaGasto.getDate();
        
        // Crear fecha para el siguiente mes
        const nuevaFecha = new Date(siguienteMes.getFullYear(), siguienteMes.getMonth(), dia);
        
        // Verificar si ya existe un gasto igual en ese mes
        const yaExiste = gastos.some(g => {
            const fechaG = new Date(g.fecha);
            return g.concepto === gasto.concepto &&
                   g.categoria === gasto.categoria &&
                   fechaG.getMonth() === nuevaFecha.getMonth() &&
                   fechaG.getFullYear() === nuevaFecha.getFullYear();
        });
        
        if (!yaExiste) {
            const nuevoGasto = {
                concepto: gasto.concepto,
                monto: gasto.monto,
                categoria: gasto.categoria,
                fecha: nuevaFecha.toISOString().split('T')[0],
                recurrente: true
            };
            db.agregarGasto(nuevoGasto);
            copiados++;
        }
    });
    
    if (copiados > 0) {
        mostrarNotificacion(`${copiados} gasto(s) recurrente(s) copiado(s) al siguiente mes`, 'success');
        renderizarGastos();
        renderizarVistaMensual();
    } else {
        mostrarNotificacion('Los gastos recurrentes ya existen en el siguiente mes', 'warning');
    }
}

function renderizarGastosRecurrentes() {
    const tbody = document.getElementById('recurrentesTable');
    const gastos = db.obtenerGastos();
    
    // Obtener gastos únicos recurrentes (sin duplicados)
    const recurrentesUnicos = {};
    gastos.filter(g => g.recurrente).forEach(g => {
        const key = `${g.concepto}-${g.categoria}`;
        if (!recurrentesUnicos[key]) {
            recurrentesUnicos[key] = g;
        }
    });
    
    const recurrentes = Object.values(recurrentesUnicos);
    
    if (recurrentes.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <div class="empty-state-icon">💫</div>
                    <p>No hay gastos recurrentes configurados</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = recurrentes.map(gasto => {
        const dia = new Date(gasto.fecha).getDate();
        return `
            <tr>
                <td>${gasto.concepto}</td>
                <td><span class="badge badge-${obtenerColorCategoria(gasto.categoria)}">${gasto.categoria}</span></td>
                <td><strong>$${gasto.monto.toFixed(2)}</strong></td>
                <td>Día ${dia}</td>
                <td>
                    <button class="btn btn-danger" onclick="eliminarTodosRecurrentes('${gasto.concepto}', '${gasto.categoria}')">🗑️ Eliminar Todos</button>
                </td>
            </tr>
        `;
    }).join('');
}

function eliminarTodosRecurrentes(concepto, categoria) {
    if (confirm(`¿Eliminar TODOS los gastos recurrentes de "${concepto}"?`)) {
        const gastos = db.obtenerGastos();
        db.gastos = gastos.filter(g => !(g.concepto === concepto && g.categoria === categoria && g.recurrente));
        db.guardar('gastos', db.gastos);
        
        renderizarGastos();
        renderizarGastosRecurrentes();
        renderizarVistaMensual();
        mostrarNotificacion('Gastos recurrentes eliminados', 'danger');
    }
}

function aplicarRecurrentesTodosMeses() {
    const gastos = db.obtenerGastos();
    const recurrentesUnicos = {};
    
    // Obtener gastos únicos recurrentes
    gastos.filter(g => g.recurrente).forEach(g => {
        const key = `${g.concepto}-${g.categoria}`;
        if (!recurrentesUnicos[key]) {
            recurrentesUnicos[key] = g;
        }
    });
    
    const recurrentes = Object.values(recurrentesUnicos);
    
    if (recurrentes.length === 0) {
        alert('No hay gastos recurrentes para aplicar');
        return;
    }
    
    const añoActual = new Date().getFullYear();
    let agregados = 0;
    
    // Para cada gasto recurrente
    recurrentes.forEach(gastoBase => {
        const diaOriginal = new Date(gastoBase.fecha).getDate();
        
        // Para cada mes del año actual
        for (let mes = 0; mes < 12; mes++) {
            const nuevaFecha = new Date(añoActual, mes, diaOriginal);
            
            // Verificar si ya existe
            const yaExiste = gastos.some(g => {
                const fechaG = new Date(g.fecha);
                return g.concepto === gastoBase.concepto &&
                       g.categoria === gastoBase.categoria &&
                       fechaG.getMonth() === mes &&
                       fechaG.getFullYear() === añoActual;
            });
            
            if (!yaExiste) {
                const nuevoGasto = {
                    concepto: gastoBase.concepto,
                    monto: gastoBase.monto,
                    categoria: gastoBase.categoria,
                    fecha: nuevaFecha.toISOString().split('T')[0],
                    recurrente: true
                };
                db.agregarGasto(nuevoGasto);
                agregados++;
            }
        }
    });
    
    if (agregados > 0) {
        mostrarNotificacion(`${agregados} gasto(s) agregado(s) a lo largo del año`, 'success');
        renderizarGastos();
        renderizarVistaMensual();
    } else {
        mostrarNotificacion('Todos los gastos recurrentes ya están aplicados', 'warning');
    }
}

// ============================================
// PRESUPUESTO E INGRESOS
// ============================================

let mesPresupuestoActual = new Date();

function inicializarFormularioIngresos() {
    const form = document.getElementById('ingresoForm');
    const mesInput = document.getElementById('mesIngreso');
    
    // Establecer mes actual por defecto
    const hoy = new Date();
    mesInput.value = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const ingreso = {
            mes: document.getElementById('mesIngreso').value,
            monto: parseFloat(document.getElementById('montoIngreso').value)
        };

        db.agregarIngreso(ingreso);
        form.reset();
        mesInput.value = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
        
        renderizarIngresos();
        actualizarPresupuestoActual();
        mostrarNotificacion('Ingreso guardado correctamente', 'success');
    });
}

function inicializarPresupuesto() {
    renderizarIngresos();
    actualizarPresupuestoActual();
}

function actualizarPresupuestoActual() {
    const mes = `${mesPresupuestoActual.getFullYear()}-${String(mesPresupuestoActual.getMonth() + 1).padStart(2, '0')}`;
    const nombreMes = mesPresupuestoActual.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    
    document.getElementById('budgetMonthDisplay').textContent = nombreMes;
    
    const ingreso = db.obtenerIngreso(mes);
    const gastos = db.obtenerGastos();
    
    // Calcular gastos del mes
    const gastosDelMes = gastos.filter(g => {
        const fechaGasto = new Date(g.fecha);
        return fechaGasto.getMonth() === mesPresupuestoActual.getMonth() && 
               fechaGasto.getFullYear() === mesPresupuestoActual.getFullYear();
    });
    
    const totalGastado = gastosDelMes.reduce((sum, g) => sum + g.monto, 0);
    
    if (!ingreso) {
        // No hay ingreso configurado
        document.getElementById('budgetIncome').textContent = 'S/0.00';
        document.getElementById('budgetSpent').textContent = `$${totalGastado.toFixed(2)}`;
        document.getElementById('budgetAvailable').textContent = 'S/0.00';
        document.getElementById('budgetPercentage').textContent = '0%';
        document.getElementById('budgetRemaining').textContent = 'S/0.00';
        
        const circle = document.getElementById('budgetCircle');
        circle.classList.remove('over-budget');
        circle.style.setProperty('--budget-angle', '0deg');
        
        const progressFill = document.getElementById('budgetProgressFill');
        progressFill.style.width = '0%';
        progressFill.textContent = '0%';
        progressFill.className = 'budget-progress-fill';
        
        const status = document.getElementById('budgetStatus');
        status.innerHTML = '<p>⚠️ No has configurado un ingreso para este mes</p>';
        status.className = 'budget-status';
        
        document.getElementById('overspendingAlert').style.display = 'none';
        return;
    }
    
    const disponible = ingreso.monto - totalGastado;
    const porcentaje = (totalGastado / ingreso.monto * 100).toFixed(1);
    const angle = Math.min(360, (totalGastado / ingreso.monto * 360));
    
    document.getElementById('budgetIncome').textContent = `$${ingreso.monto.toFixed(2)}`;
    document.getElementById('budgetSpent').textContent = `$${totalGastado.toFixed(2)}`;
    document.getElementById('budgetAvailable').textContent = `$${disponible.toFixed(2)}`;
    document.getElementById('budgetPercentage').textContent = `${porcentaje}%`;
    document.getElementById('budgetRemaining').textContent = `$${Math.abs(disponible).toFixed(2)}`;
    
    const circle = document.getElementById('budgetCircle');
    const progressFill = document.getElementById('budgetProgressFill');
    const status = document.getElementById('budgetStatus');
    
    // Actualizar círculo
    circle.style.setProperty('--budget-angle', `${angle}deg`);
    
    // Actualizar barra de progreso
    progressFill.style.width = `${Math.min(100, porcentaje)}%`;
    progressFill.textContent = `${porcentaje}%`;
    
    // Estados según porcentaje
    if (disponible < 0) {
        // Sobre-gasto (ROJO)
        circle.classList.add('over-budget');
        progressFill.className = 'budget-progress-fill danger';
        status.className = 'budget-status danger';
        status.innerHTML = `<p>🚨 ¡ALERTA! Has excedido tu presupuesto en $${Math.abs(disponible).toFixed(2)}</p>`;
        
        // Mostrar alerta de sobre-gasto
        const alert = document.getElementById('overspendingAlert');
        alert.style.display = 'block';
        document.getElementById('overspendingMessage').textContent = 
            `Has gastado $${totalGastado.toFixed(2)} de $${ingreso.monto.toFixed(2)}. ` +
            `Estás excedido por $${Math.abs(disponible).toFixed(2)}. ` +
            `Considera reducir gastos o ajustar tu presupuesto.`;
    } else if (porcentaje >= 90) {
        // Casi agotado (NARANJA)
        circle.classList.remove('over-budget');
        progressFill.className = 'budget-progress-fill warning';
        status.className = 'budget-status warning';
        status.innerHTML = `<p>⚠️ Cuidado! Solo te quedan $${disponible.toFixed(2)} (${(100 - porcentaje).toFixed(1)}% del presupuesto)</p>`;
        document.getElementById('overspendingAlert').style.display = 'none';
    } else if (porcentaje >= 75) {
        // Alerta temprana (NARANJA)
        circle.classList.remove('over-budget');
        progressFill.className = 'budget-progress-fill warning';
        status.className = 'budget-status warning';
        status.innerHTML = `<p>📊 Has gastado ${porcentaje}% de tu presupuesto. Te quedan $${disponible.toFixed(2)}</p>`;
        document.getElementById('overspendingAlert').style.display = 'none';
    } else {
        // Todo bien (VERDE)
        circle.classList.remove('over-budget');
        progressFill.className = 'budget-progress-fill';
        status.className = 'budget-status success';
        status.innerHTML = `<p>✅ Vas bien! Te quedan $${disponible.toFixed(2)} disponibles (${(100 - porcentaje).toFixed(1)}%)</p>`;
        document.getElementById('overspendingAlert').style.display = 'none';
    }
}

function cambiarMesPresupuesto(direccion) {
    mesPresupuestoActual.setMonth(mesPresupuestoActual.getMonth() + direccion);
    actualizarPresupuestoActual();
}

function renderizarIngresos() {
    const tbody = document.getElementById('ingresosTable');
    const ingresos = db.obtenerIngresos().sort((a, b) => b.mes.localeCompare(a.mes));
    const gastos = db.obtenerGastos();
    
    if (ingresos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <div class="empty-state-icon">💰</div>
                    <p>No has configurado ingresos mensuales</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = ingresos.map(ingreso => {
        const [año, mes] = ingreso.mes.split('-');
        const fecha = new Date(año, mes - 1, 1);
        const nombreMes = fecha.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
        
        // Calcular gastos del mes
        const gastosDelMes = gastos.filter(g => {
            const fechaGasto = new Date(g.fecha);
            return fechaGasto.getMonth() === parseInt(mes) - 1 && 
                   fechaGasto.getFullYear() === parseInt(año);
        });
        
        const totalGastado = gastosDelMes.reduce((sum, g) => sum + g.monto, 0);
        const disponible = ingreso.monto - totalGastado;
        const porcentaje = (totalGastado / ingreso.monto * 100).toFixed(1);
        
        let estadoHtml = '';
        let estadoClass = '';
        
        if (disponible < 0) {
            estadoHtml = `<span class="badge badge-danger">🚨 Excedido</span>`;
        } else if (porcentaje >= 90) {
            estadoHtml = `<span class="badge badge-warning">⚠️ Crítico</span>`;
        } else if (porcentaje >= 75) {
            estadoHtml = `<span class="badge badge-warning">📊 Alerta</span>`;
        } else {
            estadoHtml = `<span class="badge badge-success">✅ Normal</span>`;
        }
        
        return `
            <tr>
                <td><strong>${nombreMes}</strong></td>
                <td>$${ingreso.monto.toFixed(2)}</td>
                <td><span style="color: ${disponible < 0 ? '#ef4444' : '#64748b'}">$${totalGastado.toFixed(2)}</span></td>
                <td><span style="color: ${disponible < 0 ? '#ef4444' : '#10b981'}; font-weight: 700">$${disponible.toFixed(2)}</span></td>
                <td>${estadoHtml}</td>
                <td>
                    <button class="btn btn-danger" onclick="eliminarIngreso('${ingreso.mes}')">🗑️</button>
                </td>
            </tr>
        `;
    }).join('');
}

function eliminarIngreso(mes) {
    if (confirm('¿Estás seguro de eliminar este ingreso?')) {
        db.eliminarIngreso(mes);
        renderizarIngresos();
        actualizarPresupuestoActual();
        mostrarNotificacion('Ingreso eliminado', 'danger');
    }
}

function exportarIngresosExcel() {
    const ingresos = db.obtenerIngresos();
    const gastos = db.obtenerGastos();
    
    if (ingresos.length === 0) {
        alert('No hay ingresos para exportar');
        return;
    }
    
    const datos = ingresos.map(ingreso => {
        const [año, mes] = ingreso.mes.split('-');
        const fecha = new Date(año, mes - 1, 1);
        const nombreMes = fecha.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
        
        const gastosDelMes = gastos.filter(g => {
            const fechaGasto = new Date(g.fecha);
            return fechaGasto.getMonth() === parseInt(mes) - 1 && 
                   fechaGasto.getFullYear() === parseInt(año);
        });
        
        const totalGastado = gastosDelMes.reduce((sum, g) => sum + g.monto, 0);
        const disponible = ingreso.monto - totalGastado;
        const porcentaje = (totalGastado / ingreso.monto * 100).toFixed(1);
        
        return {
            'Mes': nombreMes,
            'Ingreso': ingreso.monto,
            'Gastado': totalGastado,
            'Disponible': disponible,
            'Porcentaje Gastado': porcentaje + '%',
            'Estado': disponible < 0 ? 'Excedido' : disponible < ingreso.monto * 0.1 ? 'Crítico' : 'Normal'
        };
    });
    
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datos);
    
    ws['!cols'] = [
        { wch: 20 },
        { wch: 12 },
        { wch: 12 },
        { wch: 12 },
        { wch: 18 },
        { wch: 12 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, 'Presupuesto');
    
    const fecha = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `presupuesto_${fecha}.xlsx`);
    
    mostrarNotificacion('Excel exportado correctamente', 'success');
}

function mostrarNotificacion(mensaje, tipo) {
    // Crear elemento de notificación
    const notif = document.createElement('div');
    const colores = {
        'success': '#10b981',
        'danger': '#ef4444',
        'warning': '#f59e0b'
    };
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${colores[tipo] || '#10b981'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    notif.textContent = mensaje;
    
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    inicializarTabs();
    inicializarFormularioGastos();
    inicializarFormularioPrestamos();
    inicializarFormularioIngresos();
    renderizarGastos();
    actualizarResumen();
    actualizarPresupuestoActual();
});

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
