# 💰 Gestor de Gastos 


Aplicación web completa para gestión de gastos personales con seguimiento de préstamos y exportación a Excel.

## 🚀 Características

### ✅ Funcionalidades Principales
- **💰 Gestión de Presupuesto**: 
  - Configurar ingreso mensual
  - Seguimiento automático de gastos vs ingreso
  - Visualización en tiempo real del dinero disponible
  - Alertas visuales cuando excedes el presupuesto (se pone ROJO)
  - Sistema de semáforo: Verde (bien), Naranja (alerta), Rojo (excedido)
- **Registro de Gastos**: Agregar gastos con concepto, monto, categoría y fecha
- **Gastos Recurrentes**: Marcar gastos que se repiten mensualmente (servicios, suscripciones, etc.)
- **Vista Mensual Completa**: Ver todos los meses del año con sus gastos totales
- **Detalle por Mes**: Ver gastos específicos de cada mes individual
- **Consumo por Períodos**: Visualización de gastos diarios, mensuales y anuales
- **Gestión de Préstamos**: Control de dinero prestado y recibido
- **Exportación Excel Avanzada**: 
  - Exportar todos los gastos
  - Exportar gastos de un mes específico
  - Exportar préstamos
  - Exportar historial de presupuesto e ingresos
- **Copiar al Siguiente Mes**: Copiar automáticamente gastos recurrentes al mes siguiente
- **Aplicar a Todo el Año**: Aplicar gastos recurrentes a todos los meses del año
- **Base de Datos Local**: Almacenamiento persistente en LocalStorage
- **Interfaz Responsive**: Adaptable a móviles, tablets y desktop

### 📊 Estadísticas y Gráficos
- Gasto diario actual
- Gasto mensual actual
- Gasto anual total
- Gráfico de gastos por categoría
- Gráfico de evolución mensual (últimos 12 meses)
- Totales de préstamos pendientes

## 📁 Estructura del Proyecto

```
gestor-gastos/
│
├── index.html       # Estructura HTML (Frontend)
├── styles.css       # Diseño y estilos CSS
├── script.js        # Lógica JavaScript
└── README.md        # Documentación
```

## 🛠️ Tecnologías Utilizadas

### HTML5
- Estructura semántica
- Formularios con validación
- Sistema de tabs dinámico

### CSS3
- Variables CSS personalizadas
- Flexbox y Grid Layout
- Diseño responsive
- Animaciones y transiciones
- Sistema de themes

### JavaScript (ES6+)
- Clases y POO
- LocalStorage API
- Manipulación del DOM
- Event Listeners
- Arrow functions
- Template literals

### Librerías Externas
- **Chart.js**: Gráficos interactivos
- **SheetJS (xlsx)**: Exportación a Excel

## 🎯 Cómo Usar

### 1. Instalación
No requiere instalación. Simplemente abre `index.html` en un navegador web moderno.

### 2. Registrar Gastos
1. Ve a la pestaña "Registrar Gasto"
2. Completa el formulario:
   - Concepto: Descripción del gasto
   - Monto: Cantidad gastada
   - Categoría: Tipo de gasto
   - Fecha: Fecha del gasto
3. Click en "Agregar Gasto"

### 3. Configurar y Monitorear Presupuesto

#### 💰 Lo Más Importante: Control de Ingresos vs Gastos

Esta es la funcionalidad principal para controlar tus finanzas:

**Configurar tu ingreso mensual:**
1. Ve a la pestaña "💰 Presupuesto"
2. Selecciona el mes
3. Ingresa tu ingreso mensual (ej: $3000.00)
4. Click en "Guardar Ingreso"

**Monitoreo en Tiempo Real:**
El sistema automáticamente:
- ✅ **Calcula cuánto has gastado** del mes
- ✅ **Muestra cuánto te queda disponible**
- ✅ **Te alerta visualmente según tu situación:**
  - 🟢 **Verde (0-74% gastado)**: ✅ Vas bien! Sigue así
  - 🟠 **Naranja (75-99% gastado)**: ⚠️ Cuidado, estás cerca del límite
  - 🔴 **Rojo (100%+ gastado)**: 🚨 ¡ALERTA! Has excedido tu presupuesto

**Visualización:**
- **Círculo central**: Muestra el dinero disponible
  - Se pone ROJO cuando excedes el presupuesto
  - Anima y pulsa para llamar tu atención
- **Barra de progreso**: Indica visualmente cuánto % has gastado
- **Detalles numéricos**:
  - 💵 Ingreso Total
  - 📊 Gastado
  - 💰 Disponible
  - 📈 Porcentaje Gastado

**Navegar entre meses:**
- Usa los botones ◀ y ▶ para ver otros meses
- Compara cómo te fue en diferentes meses

**Alertas Automáticas:**
Cuando excedes tu presupuesto, verás:
- Círculo rojo pulsante
- Mensaje de cuánto te has excedido
- Recomendaciones para ajustar

### 4. Ver Estadísticas
1. Ve a la pestaña "Resumen"
2. Visualiza:
   - Gastos del día, mes y año
   - Gráfico por categorías
   - Evolución mensual

### 5. Vista Mensual y Gastos Recurrentes

#### Ver Todos los Meses
1. Ve a la pestaña "Vista Mensual"
2. Visualiza todos los meses del año con:
   - Total gastado por mes
   - Cantidad de gastos por mes
3. Navega entre años con los botones:
   - ◀ Anterior (año anterior)
   - Hoy (año actual)
   - Siguiente ▶ (año siguiente)

#### Ver Detalle de un Mes Específico
1. Click en cualquier tarjeta de mes
2. Verás:
   - Total del mes
   - Gastos recurrentes del mes
   - Cantidad de gastos
   - Tabla detallada con todos los gastos

#### Gastos Recurrentes
Los gastos recurrentes son aquellos que se repiten cada mes (alquiler, servicios, suscripciones, etc.):

**Registrar un gasto recurrente:**
1. Al agregar un gasto, marca la casilla "💫 Gasto recurrente mensual"
2. Este gasto se identifica como recurrente y puede copiarse a otros meses

**Copiar recurrentes al siguiente mes:**
1. Selecciona un mes en la Vista Mensual
2. Click en "📅 Copiar Recurrentes al Siguiente Mes"
3. Todos los gastos recurrentes se copiarán automáticamente al mes siguiente

**Aplicar a todo el año:**
1. En la sección "Gastos Recurrentes Mensuales"
2. Click en "🔄 Aplicar a Todos los Meses"
3. Los gastos recurrentes se aplicarán a todos los meses del año actual

**Gestionar recurrentes:**
- Ver lista de todos los gastos recurrentes configurados
- Eliminar todos los gastos de un tipo recurrente específico

### 5. Gestionar Préstamos
1. Ve a la pestaña "Préstamos"
2. Registra préstamos:
   - Tipo: "Yo presté" o "Me prestaron"
   - Nombre de la persona
   - Monto y fecha
3. Marca como pagado cuando se liquide
4. Visualiza totales pendientes

### 6. Exportar a Excel
- **Todos los gastos**: En pestaña "Registrar Gasto", click en "📊 Exportar Excel"
- **Mes específico**: En "Vista Mensual", selecciona un mes y click en "📊 Exportar Este Mes"
- **Préstamos**: En pestaña "Préstamos", click en "📊 Exportar Préstamos"
- **Presupuesto e Ingresos**: En pestaña "💰 Presupuesto", click en "📊 Exportar Ingresos"
- Se descargará un archivo .xlsx con todos los datos

## 💾 Base de Datos

### LocalStorage
Los datos se guardan en el navegador usando LocalStorage:

```javascript
// Estructura de Gastos
{
    id: Number,
    concepto: String,
    monto: Number,
    categoria: String,
    fecha: String (YYYY-MM-DD),
    recurrente: Boolean  // true si es un gasto mensual recurrente
}

// Estructura de Préstamos
{
    id: Number,
    nombre: String,
    tipo: String ('prestado' | 'recibido'),
    monto: Number,
    fecha: String (YYYY-MM-DD),
    notas: String,
    pagado: Boolean
}

// Estructura de Ingresos
{
    mes: String (YYYY-MM),  // Ej: "2026-01"
    monto: Number           // Ingreso mensual
}
```

### Persistencia
- Los datos persisten entre sesiones
- Se guardan automáticamente al agregar/eliminar
- No se pierden al cerrar el navegador

## 🎨 Personalización

### Colores (CSS Variables)
Edita las variables en `styles.css`:

```css
:root {
    --primary-color: #6366f1;     /* Color principal */
    --secondary-color: #8b5cf6;   /* Color secundario */
    --success-color: #10b981;     /* Verde (éxito) */
    --danger-color: #ef4444;      /* Rojo (peligro) */
}
```

### Categorías
Agrega más categorías en `index.html`:

```html
<select id="categoria">
    <option value="TuCategoria">Tu Categoría</option>
</select>
```

## 🔒 Seguridad y Privacidad

- ✅ Todos los datos se guardan localmente
- ✅ No hay servidores externos
- ✅ No se recopila información personal
- ✅ Funciona sin conexión a Internet (después de cargar)

## 📱 Compatibilidad

### Navegadores Soportados
- ✅ Chrome/Edge (v90+)
- ✅ Firefox (v88+)
- ✅ Safari (v14+)
- ✅ Opera (v76+)

### Dispositivos
- ✅ Desktop (Windows, Mac, Linux)
- ✅ Tablets (iPad, Android)
- ✅ Móviles (iOS, Android)

## 🚧 Limitaciones

- Los datos se almacenan solo en el navegador actual
- Si borras los datos del navegador, perderás la información
- Límite de ~5-10MB de datos (según navegador)
- No sincroniza entre dispositivos

## 💡 Consejos de Uso

1. **⭐ PRIMERO: Configura tu Presupuesto**: Antes que nada, ve a "💰 Presupuesto" y configura tu ingreso mensual
2. **Monitorea Diariamente**: Revisa el círculo de presupuesto cada día para ver cómo vas
3. **Respeta el Código de Colores**: 🟢 Verde = bien, 🟠 Naranja = cuidado, 🔴 Rojo = PARA!
4. **Backup Regular**: Exporta a Excel periódicamente como respaldo
5. **Categorías Consistentes**: Usa las mismas categorías siempre
6. **Registro Inmediato**: Anota gastos inmediatamente después de hacerlos
7. **Gastos Recurrentes**: Marca como recurrentes los gastos fijos mensuales (alquiler, Netflix, gimnasio, etc.)
8. **Revisa Mensual**: Usa la Vista Mensual para analizar tus patrones de gasto
9. **Préstamos**: Mantén actualizado el estado de pagos
10. **Planificación**: Copia gastos recurrentes al inicio de cada mes para tener un presupuesto claro

## 🔄 Actualizaciones Futuras Sugeridas

- [ ] Backend con base de datos SQL
- [ ] Autenticación de usuarios
- [ ] Sincronización en la nube
- [ ] Presupuestos mensuales
- [ ] Recordatorios de préstamos
- [ ] Gráficos más avanzados
- [ ] Importar desde Excel
- [ ] Multi-moneda

## 📝 Licencia

Este proyecto es de código abierto y está disponible para uso personal y comercial.

## 👨‍💻 Desarrollo

### Estructura del Código

**HTML (index.html)**
- Sección de tabs
- Formularios de registro
- Tablas de datos
- Contenedores de gráficos

**CSS (styles.css)**
- Sistema de variables
- Componentes reutilizables
- Media queries responsive
- Animaciones

**JavaScript (script.js)**
- Clase Database (gestión de datos)
- Funciones de renderizado
- Manejadores de eventos
- Exportación Excel
- Gráficos con Chart.js

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Siéntete libre de:
- Reportar bugs
- Sugerir nuevas características
- Mejorar el código
- Agregar documentación

---

**Desarrollado con ❤️ para una mejor gestión financiera personal**
