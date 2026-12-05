// ============================================================================
// TALLER PRÁCTICO DE BASES DE DATOS NoSQL (MongoDB Atlas)
// Especialización en Ciencia de Datos
// ============================================================================
// Base de datos: ecommerce_taller
// Colecciones:
//   1. clientes:  _id, nombre, email, ciudad, segmento, fecha_registro, direccion {pais, depto}
//   2. ordenes:   _id, id_cliente, fecha_orden, canal_venta, metodo_pago, estado,
//                 tiempo_entrega_dias, items [{id_producto, cantidad, precio_unit}], total_orden, resena
//   3. productos: _id, sku, nombre, categoria, marca, precio_base ("$47.38"), stock,
//                 atributos {color, talla, peso_kg}
//
// URI de conexión (configurar en MongoDB for VS Code):
// mongodb+srv://estudiante_taller:claseIA@cluster0.wrt7oj0.mongodb.net/
// ============================================================================

use('ecommerce_taller');



// ============================================================================
// NIVEL 1: BAJO (Consultas Básicas, Filtros Simples y Proyecciones)
// ============================================================================

// Consulta 1: Inspección inicial de documentos
// Recupera un único documento de cada colección (clientes, ordenes y productos)
// para verificar la estructura real de sus campos y tipos de datos.
// Se devuelven los tres documentos en un solo objeto para verlos juntos en el Playground.
use('ecommerce_taller');
({
    cliente: db.clientes.findOne(),
    orden: db.ordenes.findOne(),
    producto: db.productos.findOne()
});




// Consulta 2: Filtrado exacto por categoría
// Lista el sku, nombre, marca y stock (excluyendo el _id) de todos los productos
// que pertenecen a la categoría 'Hogar'.
use('ecommerce_taller');
db.productos.find(
    { categoria: 'Hogar' },
    { _id: 0, sku: 1, nombre: 1, marca: 1, stock: 1 }
);


// Consulta 3: Operadores relacionales en inventario
// Encuentra todos los productos cuyo stock sea menor o igual a 15 unidades,
// ordenados de menor a mayor stock.
use('ecommerce_taller');
db.productos.find(
    { stock: { $lte: 15 } }
).sort({ stock: 1 });


// Consulta 4: Filtro múltiple con $in
// Obtén todas las órdenes cuyo estado sea 'Cancelada' o 'Devuelta',
// mostrando únicamente _id, id_cliente, estado y total_orden.
use('ecommerce_taller');
db.ordenes.find(
    { estado: { $in: ['Cancelada', 'Devuelta'] } },
    { _id: 1, id_cliente: 1, estado: 1, total_orden: 1 }
);


// Consulta 5: Detección de valores nulos
// Cuenta cuántos clientes tienen el campo ciudad igual a null o inexistente,
// y muestra los primeros 5 registros encontrados.
// { ciudad: null } coincide tanto con ciudad = null como con documentos sin el campo.
use('ecommerce_taller');
({
    total_sin_ciudad: db.clientes.countDocuments({ ciudad: null }),
    primeros_5: db.clientes.find({ ciudad: null }).limit(5).toArray()
});


// Consulta 6: Consultas sobre documentos embebidos (Dot Notation)
// Lista el nombre, email y segmento de todos los clientes cuya dirección
// (direccion.pais) corresponda a 'Colombia' o 'Cuba'.
use('ecommerce_taller');
db.clientes.find(
    { 'direccion.pais': { $in: ['Colombia', 'Cuba'] } },
    { _id: 0, nombre: 1, email: 1, segmento: 1 }
);


// Consulta 7: Búsqueda por atributos anidados
// Encuentra todos los productos de color 'Negro' (atributos.color) y talla 'XL'
// (atributos.talla), ordenados descendentemente por atributos.peso_kg.
use('ecommerce_taller');
db.productos.find(
    { 'atributos.color': 'Negro', 'atributos.talla': 'XL' }
).sort({ 'atributos.peso_kg': -1 });


// Consulta 8: Rangos numéricos y canal de venta
// Recupera las órdenes realizadas por el canal_venta 'Web' cuyo total_orden
// esté estrictamente entre 500 y 1500 dólares.
use('ecommerce_taller');
db.ordenes.find(
    { canal_venta: 'Web', total_orden: { $gt: 500, $lt: 1500 } }
);


// Consulta 9: Expresiones regulares ($regex)
// Busca todos los clientes cuyo correo electrónico (email) pertenezca al
// dominio '@example.net' (sin distinguir mayúsculas o minúsculas).
// El '$' exige que el email termine en ese dominio y la bandera 'i' ignora mayúsculas.
use('ecommerce_taller');
db.clientes.find(
    { email: { $regex: /@example\.net$/i } }
);


// Consulta 10: Paginación y Top-N básico
// Obtén las 10 órdenes con mayor tiempo_entrega_dias, mostrando _id,
// canal_venta, estado y tiempo_entrega_dias.
use('ecommerce_taller');
db.ordenes.find(
    {},
    { _id: 1, canal_venta: 1, estado: 1, tiempo_entrega_dias: 1 }
).sort({ tiempo_entrega_dias: -1 }).limit(10);


// ============================================================================
// NIVEL 2: MEDIO (Consultas en Arreglos, Fechas y Pipelines de Agregación Básicos)
// ============================================================================

// Consulta 11: Filtrado de fechas con ISODate
// Encuentra todas las órdenes realizadas durante el primer trimestre del año 2026
// (entre 2026-01-01 y 2026-03-31), mostrando el total de órdenes encontradas.
use('ecommerce_taller');
({
    total_ordenes_q1_2026: db.ordenes.countDocuments({
        fecha_orden: { $gte: ISODate('2026-01-01T00:00:00Z'), $lt: ISODate('2026-04-01T00:00:00Z') }
    }),
    ordenes: db.ordenes.find({
        fecha_orden: { $gte: ISODate('2026-01-01T00:00:00Z'), $lt: ISODate('2026-04-01T00:00:00Z') }
    }).toArray()
});


// Consulta 12: Consultas sobre arreglos con $size
// Identifica las órdenes que contienen exactamente 3 productos distintos en su
// arreglo items y cuyo método de pago sea 'Tarjeta'.
use('ecommerce_taller');
db.ordenes.find({
    items: { $size: 3 },
    metodo_pago: 'Tarjeta',
    $expr: { $eq: [{ $size: { $setUnion: ['$items.id_producto', []] } }, 3] }
});


// Consulta 13: Uso de $elemMatch en ítems de orden
// Busca las órdenes donde al menos un ítem dentro de items tenga una cantidad
// mayor o igual a 5 unidades y un precio_unit superior a 100.
use('ecommerce_taller');
db.ordenes.find({
    items: { $elemMatch: { cantidad: { $gte: 5 }, precio_unit: { $gt: 100 } } }
});


// Consulta 14: Agregación básica — Ventas por canal y estado
// Utiliza aggregate() para calcular el número total de órdenes, el ingreso total
// ($sum de total_orden) y el ticket promedio ($avg) agrupados por canal_venta y estado.
use('ecommerce_taller');
db.ordenes.aggregate([
    {
        $group: {
            _id: { canal_venta: '$canal_venta', estado: '$estado' },
            num_ordenes: { $sum: 1 },
            ingreso_total: { $sum: '$total_orden' },
            ticket_promedio: { $avg: '$total_orden' }
        }
    },
    {
        $project: {
            _id: 0,
            canal_venta: '$_id.canal_venta',
            estado: '$_id.estado',
            num_ordenes: 1,
            ingreso_total: { $round: ['$ingreso_total', 2] },
            ticket_promedio: { $round: ['$ticket_promedio', 2] }
        }
    },
    { $sort: { canal_venta: 1, ingreso_total: -1 } }
]);


// Consulta 15: Distribución geográfica de clientes
// Agrupa la colección clientes por direccion.pais y segmento para obtener el
// conteo de clientes en cada combinación, ordenado de mayor a menor cantidad.
use('ecommerce_taller');
db.clientes.aggregate([
    {
        $group: {
            _id: { pais: '$direccion.pais', segmento: '$segmento' },
            num_clientes: { $sum: 1 }
        }
    },
    { $project: { _id: 0, pais: '$_id.pais', segmento: '$_id.segmento', num_clientes: 1 } },
    { $sort: { num_clientes: -1 } }
]);


// Consulta 16: Descomposición de arreglos con $unwind
// Descompone el arreglo items de las órdenes (excluyendo las 'Cancelada') para
// calcular las 10 referencias (id_producto) más vendidas según la suma total de cantidad.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.id_producto', unidades_vendidas: { $sum: '$items.cantidad' } } },
    { $sort: { unidades_vendidas: -1 } },
    { $limit: 10 }
]);


// Consulta 17: Tiempos de entrega por método de pago
// Calcula el tiempo de entrega mínimo, promedio y máximo (tiempo_entrega_dias)
// por cada metodo_pago, considerando únicamente órdenes entregadas (no canceladas).
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' }, tiempo_entrega_dias: { $ne: null } } },
    {
        $group: {
            _id: '$metodo_pago',
            entrega_min: { $min: '$tiempo_entrega_dias' },
            entrega_promedio: { $avg: '$tiempo_entrega_dias' },
            entrega_max: { $max: '$tiempo_entrega_dias' },
            num_ordenes: { $sum: 1 }
        }
    },
    {
        $project: {
            _id: 0, metodo_pago: '$_id', entrega_min: 1, entrega_max: 1, num_ordenes: 1,
            entrega_promedio: { $round: ['$entrega_promedio', 2] }
        }
    },
    { $sort: { entrega_promedio: 1 } }
]);


// Consulta 18: Auditoría de calidad de datos en reseñas
// Calcula qué porcentaje de las órdenes totales tienen el campo resena en null
// frente a las que sí tienen una reseña registrada (usa $cond dentro de $group).
use('ecommerce_taller');
db.ordenes.aggregate([
    {
        $group: {
            _id: null,
            total_ordenes: { $sum: 1 },
            sin_resena: { $sum: { $cond: [{ $eq: [{ $ifNull: ['$resena', null] }, null] }, 1, 0] } },
            con_resena: { $sum: { $cond: [{ $eq: [{ $ifNull: ['$resena', null] }, null] }, 0, 1] } }
        }
    },
    {
        $project: {
            _id: 0, total_ordenes: 1, sin_resena: 1, con_resena: 1,
            pct_sin_resena: { $round: [{ $multiply: [{ $divide: ['$sin_resena', '$total_ordenes'] }, 100] }, 2] },
            pct_con_resena: { $round: [{ $multiply: [{ $divide: ['$con_resena', '$total_ordenes'] }, 100] }, 2] }
        }
    }
]);


// Consulta 19: Antigüedad de clientes por año de registro
// Extrae el año de fecha_registro ($year) en la colección clientes y cuenta
// cuántos clientes se registraron por año, ordenando cronológicamente.
use('ecommerce_taller');
db.clientes.aggregate([
    { $group: { _id: { $year: { $toDate: '$fecha_registro' } }, num_clientes: { $sum: 1 } } },
    { $project: { _id: 0, anio_registro: '$_id', num_clientes: 1 } },
    { $sort: { anio_registro: 1 } }
]);


// Consulta 20: Valorización de inventario por categoría
// Calcula el stock total disponible y el número de SKUs distintos por categoria
// en productos, filtrando solo categorías con más de 500 unidades en stock.
use('ecommerce_taller');
db.productos.aggregate([
    {
        $group: {
            _id: '$categoria',
            stock_total: { $sum: '$stock' },
            skus: { $addToSet: '$sku' }
        }
    },
    { $match: { stock_total: { $gt: 500 } } },
    { $project: { _id: 0, categoria: '$_id', stock_total: 1, num_skus: { $size: '$skus' } } },
    { $sort: { stock_total: -1 } }
]);


// ============================================================================
// NIVEL 3: ALTO (Cruces con $lookup, Limpieza de Tipos y Análisis Multidimensional)
// ============================================================================

// Consulta 21: Limpieza de precio_base y cálculo de valor real de inventario
// En productos, precio_base está como texto con símbolo $ (ej. "$47.38").
// Limpia el símbolo $, conviértelo a número ($toDouble) y calcula el valor
// monetario total del inventario (precio_numerico * stock) por categoria.
use('ecommerce_taller');
db.productos.aggregate([
    {
        $addFields: {
            precio_numerico: {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$precio_base' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            }
        }
    },
    {
        $group: {
            _id: '$categoria',
            valor_inventario: { $sum: { $multiply: ['$precio_numerico', '$stock'] } },
            stock_total: { $sum: '$stock' },
            precio_promedio: { $avg: '$precio_numerico' }
        }
    },
    {
        $project: {
            _id: 0, categoria: '$_id', stock_total: 1,
            valor_inventario: { $round: ['$valor_inventario', 2] },
            precio_promedio: { $round: ['$precio_promedio', 2] }
        }
    },
    { $sort: { valor_inventario: -1 } }
]);


// Consulta 22: Cruce $lookup entre Órdenes y Clientes
// Une ordenes con clientes (id_cliente -> _id) para calcular el gasto total
// acumulado y la cantidad de órdenes por segmento de cliente, excluyendo 'Cancelada'.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $lookup: { from: 'clientes', localField: 'id_cliente', foreignField: '_id', as: 'cliente' } },
    { $unwind: '$cliente' },
    {
        $group: {
            _id: '$cliente.segmento',
            gasto_total: { $sum: '$total_orden' },
            num_ordenes: { $sum: 1 }
        }
    },
    {
        $project: {
            _id: 0, segmento: '$_id', num_ordenes: 1,
            gasto_total: { $round: ['$gasto_total', 2] },
            ticket_promedio: { $round: [{ $divide: ['$gasto_total', '$num_ordenes'] }, 2] }
        }
    },
    { $sort: { gasto_total: -1 } }
]);


// Consulta 23: Ingresos reales por Categoría de Producto
// Realiza un $unwind de ordenes.items, haz un $lookup hacia productos
// (items.id_producto -> _id) y calcula los ingresos brutos (cantidad * precio_unit)
// y unidades vendidas por categoria y marca.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    // Limpieza de tipos: cantidad y precio_unit pueden venir como texto ("3", "$47.38")
    {
        $addFields: {
            'items.cantidad': {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$items.cantidad' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            },
            'items.precio_unit': {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$items.precio_unit' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            }
        }
    },
    { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'producto' } },
    { $unwind: '$producto' },
    {
        $group: {
            _id: { categoria: '$producto.categoria', marca: '$producto.marca' },
            ingresos_brutos: { $sum: { $multiply: ['$items.cantidad', '$items.precio_unit'] } },
            unidades_vendidas: { $sum: '$items.cantidad' }
        }
    },
    {
        $project: {
            _id: 0, categoria: '$_id.categoria', marca: '$_id.marca', unidades_vendidas: 1,
            ingresos_brutos: { $round: ['$ingresos_brutos', 2] }
        }
    },
    { $sort: { categoria: 1, ingresos_brutos: -1 } }
]);


// Consulta 24: Top 10 Clientes VIP (Pareto de ingresos)
// Identifica los 10 clientes con mayor facturación histórica (órdenes válidas),
// mostrando _id, nombre, email, direccion.pais, número de órdenes, ticket promedio y gasto total.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $group: {
            _id: '$id_cliente',
            num_ordenes: { $sum: 1 },
            gasto_total: { $sum: '$total_orden' },
            ticket_promedio: { $avg: '$total_orden' }
        }
    },
    { $sort: { gasto_total: -1 } },
    { $limit: 10 },
    { $lookup: { from: 'clientes', localField: '_id', foreignField: '_id', as: 'cliente' } },
    { $unwind: '$cliente' },
    {
        $project: {
            _id: 1,
            nombre: '$cliente.nombre',
            email: '$cliente.email',
            pais: '$cliente.direccion.pais',
            num_ordenes: 1,
            ticket_promedio: { $round: ['$ticket_promedio', 2] },
            gasto_total: { $round: ['$gasto_total', 2] }
        }
    },
    { $sort: { gasto_total: -1 } }
]);


// Consulta 25: Detección de discrepancias de precios (precio_unit vs precio_base)
// Cruza ordenes (desempaquetando items) con productos, convierte precio_base a número
// y detecta los ítems vendidos donde precio_unit difiere en más de un 20% respecto al precio_base.

// Resultado: 0 ítems con diferencia > 20%. Se evaluaron 4331 ítems; la diferencia
// máxima entre precio_unit y precio_base fue 5.42% y la promedio 0.02%.
// Solo 4 ítems superan el 5%, por lo que no se detectan discrepancias de precio relevantes.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $unwind: '$items' },
    // Limpieza de tipos: cantidad y precio_unit pueden venir como texto ("3", "$47.38")
    {
        $addFields: {
            'items.cantidad': {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$items.cantidad' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            },
            'items.precio_unit': {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$items.precio_unit' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            }
        }
    },
    { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'producto' } },
    { $unwind: '$producto' },
    {
        $addFields: {
            precio_base_num: {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$producto.precio_base' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            }
        }
    },
    // Evita división por cero y descarta ítems cuyo precio no se pudo convertir
    { $match: { precio_base_num: { $gt: 0 }, 'items.precio_unit': { $ne: null } } },
    {
        $addFields: {
            diferencia_pct: {
                $multiply: [
                    { $divide: [{ $abs: { $subtract: ['$items.precio_unit', '$precio_base_num'] } }, '$precio_base_num'] }, 100]
            }
        }
    },
    { $match: { diferencia_pct: { $gt: 20 } } },
    {
        $project: {
            _id: 0,
            id_orden: '$_id',
            id_producto: '$items.id_producto',
            sku: '$producto.sku',
            nombre: '$producto.nombre',
            precio_unit: '$items.precio_unit',
            precio_base: '$precio_base_num',
            diferencia_pct: { $round: ['$diferencia_pct', 2] }
        }
    },
    { $sort: { diferencia_pct: -1 } }
]);

// Consulta 26: Análisis de productos sin rotación (Left Anti-Join)
// Utiliza $lookup desde productos hacia ordenes para identificar todos los productos
// (_id, sku, nombre, categoria, stock) que nunca han sido incluidos en ninguna orden.

// Resultado: 0 productos sin rotación. Los 80 productos del catálogo aparecen
// en al menos una orden, por lo que no hay inventario estancado.
use('ecommerce_taller');
db.productos.aggregate([
    {
        $lookup: {
            from: 'ordenes',
            localField: '_id',
            foreignField: 'items.id_producto',
            pipeline: [{ $limit: 1 }, { $project: { _id: 1 } }],
            as: 'ordenes'
        }
    },
    { $match: { ordenes: { $size: 0 } } },
    { $project: { _id: 1, sku: 1, nombre: 1, categoria: 1, stock: 1 } },
    { $sort: { stock: -1 } }
]);



// Consulta 27: Tasa de cancelación por país y canal de venta
// Une ordenes con clientes y calcula, para cada direccion.pais y canal_venta,
// el total de órdenes, el total de órdenes 'Cancelada' y el porcentaje de cancelación.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $lookup: { from: 'clientes', localField: 'id_cliente', foreignField: '_id', as: 'cliente' } },
    { $unwind: '$cliente' },
    {
        $group: {
            _id: { pais: '$cliente.direccion.pais', canal_venta: '$canal_venta' },
            total_ordenes: { $sum: 1 },
            canceladas: { $sum: { $cond: [{ $eq: ['$estado', 'Cancelada'] }, 1, 0] } }
        }
    },
    {
        $project: {
            _id: 0, pais: '$_id.pais', canal_venta: '$_id.canal_venta', total_ordenes: 1, canceladas: 1,
            pct_cancelacion: { $round: [{ $multiply: [{ $divide: ['$canceladas', '$total_ordenes'] }, 100] }, 2] }
        }
    },
    { $sort: { pct_cancelacion: -1, total_ordenes: -1 } }
]);


// Consulta 28: Análisis de estacionalidad mensual (Series de Tiempo)
// Agrupa las órdenes válidas por año y mes ($dateToString con formato "%Y-%m" sobre fecha_orden),
// calculando ingresos totales, número de órdenes y clientes únicos ($addToSet + $size) por mes.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$fecha_orden' } },
            ingresos_totales: { $sum: '$total_orden' },
            num_ordenes: { $sum: 1 },
            clientes: { $addToSet: '$id_cliente' }
        }
    },
    {
        $project: {
            _id: 0, mes: '$_id', num_ordenes: 1,
            ingresos_totales: { $round: ['$ingresos_totales', 2] },
            clientes_unicos: { $size: '$clientes' }
        }
    },
    { $sort: { mes: 1 } }
]);


// Consulta 29: Perfilamiento físico de envíos por categoría
// Calcula el peso total enviado (items.cantidad * productos.atributos.peso_kg)
// y el tiempo promedio de entrega por categoria de producto.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'producto' } },
    { $unwind: '$producto' },
    {
        $group: {
            _id: '$producto.categoria',
            peso_total_kg: { $sum: { $multiply: ['$items.cantidad', '$producto.atributos.peso_kg'] } },
            unidades_enviadas: { $sum: '$items.cantidad' },
            tiempo_entrega_promedio: { $avg: '$tiempo_entrega_dias' }
        }
    },
    {
        $project: {
            _id: 0, categoria: '$_id', unidades_enviadas: 1,
            peso_total_kg: { $round: ['$peso_total_kg', 2] },
            tiempo_entrega_promedio: { $round: ['$tiempo_entrega_promedio', 2] }
        }
    },
    { $sort: { peso_total_kg: -1 } }
]);


// Consulta 30: Consultas multifacéticas con $facet
// En una sola ejecución sobre ordenes, utiliza $facet para obtener simultáneamente:
// (a) Top 5 métodos de pago por ingreso,
// (b) Distribución de órdenes por estado, y
// (c) Estadísticas generales (mínimo, promedio, máximo y $stdDevPop) de total_orden.
use('ecommerce_taller');
db.ordenes.aggregate([
    {
        $facet: {
            top_metodos_pago: [
                { $group: { _id: '$metodo_pago', ingreso_total: { $sum: '$total_orden' }, num_ordenes: { $sum: 1 } } },
                { $sort: { ingreso_total: -1 } },
                { $limit: 5 },
                { $project: { _id: 0, metodo_pago: '$_id', num_ordenes: 1, ingreso_total: { $round: ['$ingreso_total', 2] } } }
            ],
            distribucion_estado: [
                { $group: { _id: '$estado', num_ordenes: { $sum: 1 } } },
                { $sort: { num_ordenes: -1 } },
                { $project: { _id: 0, estado: '$_id', num_ordenes: 1 } }
            ],
            estadisticas_total_orden: [
                {
                    $group: {
                        _id: null,
                        minimo: { $min: '$total_orden' },
                        promedio: { $avg: '$total_orden' },
                        maximo: { $max: '$total_orden' },
                        desviacion_estandar: { $stdDevPop: '$total_orden' }
                    }
                },
                {
                    $project: {
                        _id: 0, minimo: 1, maximo: 1,
                        promedio: { $round: ['$promedio', 2] },
                        desviacion_estandar: { $round: ['$desviacion_estandar', 2] }
                    }
                }
            ]
        }
    }
]);


// ============================================================================
// NIVEL 4: MUY ALTO (Analítica Avanzada, Funciones de Ventana, RFM y ML)
// ============================================================================

// Consulta 31: Funciones de ventana ($setWindowFields) — Ingresos acumulados y ranking
// Calcula los ingresos mensuales totales y utiliza $setWindowFields para obtener:
// (a) el acumulado histórico móvil (running total) de ingresos y
// (b) el promedio móvil de ventas de los últimos 3 meses.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $group: {
            _id: { $dateTrunc: { date: '$fecha_orden', unit: 'month' } },
            ingresos_mes: { $sum: '$total_orden' }
        }
    },
    {
        $setWindowFields: {
            sortBy: { _id: 1 },
            output: {
                ingreso_acumulado: { $sum: '$ingresos_mes', window: { documents: ['unbounded', 'current'] } },
                promedio_movil_3m: { $avg: '$ingresos_mes', window: { documents: [-2, 'current'] } }
            }
        }
    },
    {
        $project: {
            _id: 0,
            mes: { $dateToString: { format: '%Y-%m', date: '$_id' } },
            ingresos_mes: { $round: ['$ingresos_mes', 2] },
            ingreso_acumulado: { $round: ['$ingreso_acumulado', 2] },
            promedio_movil_3m: { $round: ['$promedio_movil_3m', 2] }
        }
    },
    { $sort: { mes: 1 } }
]);


// Consulta 32: Ranking de productos dentro de cada categoría ($denseRank)
// Calcula el ingreso total por producto y utiliza $setWindowFields particionando por categoria
// para asignar un ranking ($denseRank) y el porcentaje que representa sobre el total de su categoría.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    // Limpieza de tipos: cantidad y precio_unit pueden venir como texto ("3", "$229")
    {
        $addFields: {
            'items.cantidad': {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$items.cantidad' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            },
            'items.precio_unit': {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$items.precio_unit' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            }
        }
    },
    {
        $group: {
            _id: '$items.id_producto',
            ingreso_total: { $sum: { $multiply: ['$items.cantidad', '$items.precio_unit'] } }
        }
    },
    { $lookup: { from: 'productos', localField: '_id', foreignField: '_id', as: 'producto' } },
    { $unwind: '$producto' },
    { $project: { categoria: '$producto.categoria', sku: '$producto.sku', nombre: '$producto.nombre', ingreso_total: 1 } },
    {
        $setWindowFields: {
            partitionBy: '$categoria',
            sortBy: { ingreso_total: -1 },
            output: {
                ranking: { $denseRank: {} },
                total_categoria: { $sum: '$ingreso_total', window: { documents: ['unbounded', 'unbounded'] } }
            }
        }
    },
    {
        $project: {
            _id: 1, categoria: 1, sku: 1, nombre: 1, ranking: 1,
            ingreso_total: { $round: ['$ingreso_total', 2] },
            pct_categoria: { $round: [{ $multiply: [{ $divide: ['$ingreso_total', '$total_categoria'] }, 100] }, 2] }
        }
    },
    { $sort: { categoria: 1, ranking: 1 } }
]);


// Consulta 33: Segmentación de Clientes RFM (Recency, Frequency, Monetary)
// Sobre órdenes válidas calcula para cada cliente: Recency (días desde última compra hasta fecha máxima
// usando $dateDiff), Frequency (órdenes) y Monetary (gasto total), y clasifica en Alto, Medio, Bajo ($bucket/$switch).
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $group: {
            _id: '$id_cliente',
            ultima_compra: { $max: '$fecha_orden' },
            frequency: { $sum: 1 },
            monetary: { $sum: '$total_orden' }
        }
    },
    { $setWindowFields: { output: { fecha_max: { $max: '$ultima_compra' } } } },
    {
        $addFields: {
            recency: { $dateDiff: { startDate: '$ultima_compra', endDate: '$fecha_max', unit: 'day' } }
        }
    },
    {
        $addFields: {
            r_score: {
                $switch: {
                    branches: [
                        { case: { $lte: ['$recency', 90] }, then: 3 },
                        { case: { $lte: ['$recency', 180] }, then: 2 }
                    ], default: 1
                }
            },
            f_score: {
                $switch: {
                    branches: [
                        { case: { $gte: ['$frequency', 5] }, then: 3 },
                        { case: { $gte: ['$frequency', 3] }, then: 2 }
                    ], default: 1
                }
            },
            m_score: {
                $switch: {
                    branches: [
                        { case: { $gte: ['$monetary', 3000] }, then: 3 },
                        { case: { $gte: ['$monetary', 1000] }, then: 2 }
                    ], default: 1
                }
            }
        }
    },
    { $addFields: { rfm_score: { $add: ['$r_score', '$f_score', '$m_score'] } } },
    {
        $addFields: {
            segmento_rfm: {
                $switch: {
                    branches: [
                        { case: { $gte: ['$rfm_score', 8] }, then: 'Alto' },
                        { case: { $gte: ['$rfm_score', 5] }, then: 'Medio' }
                    ], default: 'Bajo'
                }
            }
        }
    },
    {
        $project: {
            _id: 1, recency: 1, frequency: 1, monetary: { $round: ['$monetary', 2] },
            r_score: 1, f_score: 1, m_score: 1, rfm_score: 1, segmento_rfm: 1
        }
    },
    { $sort: { rfm_score: -1, monetary: -1 } }
]);


// Consulta 34: Análisis de Cohortes de Retención por Año de Registro
// Cruza clientes y ordenes para agrupar clientes por año de registro (cohorte) y calcular
// cuántos clientes de esa cohorte realizaron compras en cada año calendario posterior.
use('ecommerce_taller');
db.clientes.aggregate([
    { $project: { cohorte: { $year: { $toDate: '$fecha_registro' } } } },
    // Tamaño de cada cohorte (todos los clientes registrados ese año)
    { $setWindowFields: { partitionBy: '$cohorte', output: { tamano_cohorte: { $count: {} } } } },
    {
        $lookup: {
            from: 'ordenes',
            localField: '_id',
            foreignField: 'id_cliente',
            pipeline: [
                { $match: { estado: { $ne: 'Cancelada' } } },
                { $project: { _id: 0, anio: { $year: '$fecha_orden' } } }
            ],
            as: 'compras'
        }
    },
    // Años distintos en que compró cada cliente (cada cliente cuenta una vez por año)
    { $project: { cohorte: 1, tamano_cohorte: 1, anios_compra: { $setUnion: ['$compras.anio', []] } } },
    { $unwind: '$anios_compra' },
    { $match: { $expr: { $gte: ['$anios_compra', '$cohorte'] } } },
    {
        $group: {
            _id: { cohorte: '$cohorte', anio_compra: '$anios_compra' },
            clientes_activos: { $sum: 1 },
            tamano_cohorte: { $first: '$tamano_cohorte' }
        }
    },
    {
        $project: {
            _id: 0,
            cohorte: '$_id.cohorte',
            anio_compra: '$_id.anio_compra',
            anios_desde_registro: { $subtract: ['$_id.anio_compra', '$_id.cohorte'] },
            tamano_cohorte: 1,
            clientes_activos: 1,
            pct_retencion: { $round: [{ $multiply: [{ $divide: ['$clientes_activos', '$tamano_cohorte'] }, 100] }, 2] }
        }
    },
    { $sort: { cohorte: 1, anio_compra: 1 } }
]);


// Consulta 35: Market Basket Analysis (Pares de productos comprados juntos)
// En órdenes con 2 o más ítems distintos, genera combinaciones de pares de id_producto
// comprados en la misma orden ($reduce o doble $unwind con prodA < prodB) para hallar los 10 pares más frecuentes.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $project: { productos: { $setUnion: ['$items.id_producto', []] } } },  // id_producto distintos
    { $match: { $expr: { $gte: [{ $size: '$productos' }, 2] } } },
    { $project: { prodA: '$productos', prodB: '$productos' } },
    { $unwind: '$prodA' },
    { $unwind: '$prodB' },
    { $match: { $expr: { $lt: ['$prodA', '$prodB'] } } },  // cada par una sola vez, sin (A,A)
    { $group: { _id: { prodA: '$prodA', prodB: '$prodB' }, veces_juntos: { $sum: 1 } } },
    { $sort: { veces_juntos: -1 } },
    { $limit: 10 },
    { $project: { _id: 0, prodA: '$_id.prodA', prodB: '$_id.prodB', veces_juntos: 1 } }
]);


// Consulta 36: Tiempo promedio entre compras sucesivas por cliente (Inter-purchase Time)
// Ordena las compras de cada cliente cronológicamente y usa $setWindowFields con $shift
// para obtener la fecha de la orden anterior, calculando el promedio de días entre compras.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $setWindowFields: {
            partitionBy: '$id_cliente',
            sortBy: { fecha_orden: 1 },
            output: { fecha_anterior: { $shift: { output: '$fecha_orden', by: -1 } } }
        }
    },
    { $match: { fecha_anterior: { $ne: null } } },  // la primera compra no tiene anterior
    {
        $addFields: {
            dias_entre_compras: { $dateDiff: { startDate: '$fecha_anterior', endDate: '$fecha_orden', unit: 'day' } }
        }
    },
    {
        $group: {
            _id: '$id_cliente',
            promedio_dias_entre_compras: { $avg: '$dias_entre_compras' },
            num_compras: { $sum: 1 }
        }
    },
    {
        $project: {
            _id: 1,
            num_compras: { $add: ['$num_compras', 1] },  // intervalos + 1 = compras
            promedio_dias_entre_compras: { $round: ['$promedio_dias_entre_compras', 1] }
        }
    },
    { $sort: { promedio_dias_entre_compras: 1 } }
]);


// Consulta 37: Detección de anomalías en órdenes (Z-Score por segmento)
// Calcula la media y desviación estándar de total_orden por segmento de cliente y etiqueta
// como 'Anomalía' aquellas órdenes cuyo total_orden supere en más de 2.5 desviaciones estándar la media.
use('ecommerce_taller');
db.ordenes.aggregate([
    { $lookup: { from: 'clientes', localField: 'id_cliente', foreignField: '_id', as: 'cliente' } },
    { $unwind: '$cliente' },
    {
        $setWindowFields: {
            partitionBy: '$cliente.segmento',
            output: {
                media_segmento: { $avg: '$total_orden' },
                desv_segmento: { $stdDevPop: '$total_orden' }
            }
        }
    },
    {
        $addFields: {
            z_score: {
                $cond: [
                    { $gt: ['$desv_segmento', 0] },
                    { $divide: [{ $subtract: ['$total_orden', '$media_segmento'] }, '$desv_segmento'] },
                    0
                ]
            }
        }
    },
    { $addFields: { etiqueta: { $cond: [{ $gt: ['$z_score', 2.5] }, 'Anomalía', 'Normal'] } } },
    { $match: { etiqueta: 'Anomalía' } },  // quita esta línea para ver todas las órdenes etiquetadas
    {
        $project: {
            _id: 1, id_cliente: 1, segmento: '$cliente.segmento', total_orden: 1, etiqueta: 1,
            media_segmento: { $round: ['$media_segmento', 2] },
            desv_segmento: { $round: ['$desv_segmento', 2] },
            z_score: { $round: ['$z_score', 2] }
        }
    },
    { $sort: { z_score: -1 } }
]);


// Consulta 38: Auditoría de integridad referencial y consistencia financiera
// Verifica en un solo pipeline si existen: (a) órdenes cuyo total_orden no coincida con la suma
// de cantidad * precio_unit de sus items (tolerancia > 0.01), y (b) órdenes cuyo id_cliente no exista en clientes.
use('ecommerce_taller');
db.ordenes.aggregate([
    {
        $facet: {
            // (a) total_orden distinto de la suma de cantidad * precio_unit
            inconsistencias_total: [
                {
                    $addFields: {
                        total_orden_num: {
                            $convert: {
                                input: {
                                    $trim: {
                                        input: {
                                            $replaceAll: {
                                                input: { $replaceAll: { input: { $toString: '$total_orden' }, find: { $literal: '$' }, replacement: '' } },
                                                find: ',', replacement: ''
                                            }
                                        }
                                    }
                                },
                                to: 'double', onError: null, onNull: null
                            }
                        },
                        suma_items: {
                            $sum: {
                                $map: {
                                    input: '$items', as: 'it',
                                    in: {
                                        $multiply: [
                                            {
                                                $convert: {
                                                    input: {
                                                        $trim: {
                                                            input: {
                                                                $replaceAll: {
                                                                    input: { $replaceAll: { input: { $toString: '$$it.cantidad' }, find: { $literal: '$' }, replacement: '' } },
                                                                    find: ',', replacement: ''
                                                                }
                                                            }
                                                        }
                                                    },
                                                    to: 'double', onError: null, onNull: null
                                                }
                                            },
                                            {
                                                $convert: {
                                                    input: {
                                                        $trim: {
                                                            input: {
                                                                $replaceAll: {
                                                                    input: { $replaceAll: { input: { $toString: '$$it.precio_unit' }, find: { $literal: '$' }, replacement: '' } },
                                                                    find: ',', replacement: ''
                                                                }
                                                            }
                                                        }
                                                    },
                                                    to: 'double', onError: null, onNull: null
                                                }
                                            }
                                        ]
                                    }
                                }
                            }
                        }
                    }
                },
                { $addFields: { diferencia: { $abs: { $subtract: ['$total_orden_num', '$suma_items'] } } } },
                { $match: { diferencia: { $gt: 0.01 } } },
                {
                    $project: {
                        _id: 1, total_orden: '$total_orden_num',
                        suma_items: { $round: ['$suma_items', 2] },
                        diferencia: { $round: ['$diferencia', 2] }
                    }
                },
                { $sort: { diferencia: -1 } }
            ],
            // (b) id_cliente que no existe en clientes
            clientes_inexistentes: [
                {
                    $lookup: {
                        from: 'clientes', localField: 'id_cliente', foreignField: '_id',
                        pipeline: [{ $project: { _id: 1 } }], as: 'cliente'
                    }
                },
                { $match: { cliente: { $size: 0 } } },
                { $project: { _id: 1, id_cliente: 1, total_orden: 1, estado: 1 } }
            ]
        }
    },
    {
        $addFields: {
            num_inconsistencias_total: { $size: '$inconsistencias_total' },
            num_clientes_inexistentes: { $size: '$clientes_inexistentes' }
        }
    }
]);

// Consulta 39: Análisis de elasticidad y descuento implícito
// Para cada producto, compara el precio_unit efectivo frente a su precio_base limpio,
// calculando el descuento promedio otorgado ((precio_base - precio_unit) / precio_base) y su correlación con unidades vendidas.
use('ecommerce_taller');
// Correlación de Pearson entre descuento promedio y unidades vendidas (a nivel de producto):
db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    // Limpieza de tipos: cantidad y precio_unit pueden venir como texto ("3", "$229")
    {
        $addFields: {
            'items.cantidad': {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$items.cantidad' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            },
            'items.precio_unit': {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$items.precio_unit' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            }
        }
    },
    { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'producto' } },
    { $unwind: '$producto' },
    {
        $addFields: {
            precio_base_num: {
                $convert: {
                    input: {
                        $trim: {
                            input: {
                                $replaceAll: {
                                    input: { $replaceAll: { input: { $toString: '$producto.precio_base' }, find: { $literal: '$' }, replacement: '' } },
                                    find: ',', replacement: ''
                                }
                            }
                        }
                    },
                    to: 'double', onError: null, onNull: null
                }
            }
        }
    },
    // Evita división por cero y descarta ítems cuyo precio no se pudo convertir
    { $match: { precio_base_num: { $gt: 0 }, 'items.precio_unit': { $ne: null } } },
    {
        $group: {
            _id: '$items.id_producto',
            sku: { $first: '$producto.sku' },
            nombre: { $first: '$producto.nombre' },
            precio_base: { $first: '$precio_base_num' },
            precio_unit_promedio: { $avg: '$items.precio_unit' },
            descuento_promedio: { $avg: { $divide: [{ $subtract: ['$precio_base_num', '$items.precio_unit'] }, '$precio_base_num'] } },
            unidades_vendidas: { $sum: '$items.cantidad' }
        }
    },
    {
        $facet: {
            por_producto: [
                {
                    $project: {
                        _id: 1, sku: 1, nombre: 1, precio_base: 1, unidades_vendidas: 1,
                        precio_unit_promedio: { $round: ['$precio_unit_promedio', 2] },
                        descuento_promedio_pct: { $round: [{ $multiply: ['$descuento_promedio', 100] }, 4] }
                    }
                },
                { $sort: { descuento_promedio_pct: -1 } }
            ],
            correlacion: [
                {
                    $group: {
                        _id: null,
                        n: { $sum: 1 },
                        sx: { $sum: '$descuento_promedio' },
                        sy: { $sum: '$unidades_vendidas' },
                        sxy: { $sum: { $multiply: ['$descuento_promedio', '$unidades_vendidas'] } },
                        sx2: { $sum: { $multiply: ['$descuento_promedio', '$descuento_promedio'] } },
                        sy2: { $sum: { $multiply: ['$unidades_vendidas', '$unidades_vendidas'] } }
                    }
                },
                {
                    $addFields: {
                        numerador: { $subtract: [{ $multiply: ['$n', '$sxy'] }, { $multiply: ['$sx', '$sy'] }] },
                        denominador: {
                            $sqrt: {
                                $max: [0, {
                                    $multiply: [
                                        { $subtract: [{ $multiply: ['$n', '$sx2'] }, { $multiply: ['$sx', '$sx'] }] },
                                        { $subtract: [{ $multiply: ['$n', '$sy2'] }, { $multiply: ['$sy', '$sy'] }] }
                                    ]
                                }]
                            }
                        }
                    }
                },
                {
                    $project: {
                        _id: 0, n_productos: '$n',
                        correlacion_descuento_unidades: {
                            $cond: [
                                { $gt: ['$denominador', 0] },
                                { $round: [{ $divide: ['$numerador', '$denominador'] }, 4] },
                                null
                            ]
                        }
                    }
                }
            ]
        }
    }
]);

// Consulta 40: Ingeniería de Características (ABT) para Modelo Predictivo
// Genera un dataset a nivel de cliente (_id) con variables demográficas (segmento, pais, antiguedad_dias),
// transaccionales (total_ordenes, tasa_cancelacion, gasto_total, ticket_promedio, tiempo_entrega_promedio),
// de diversidad (categorias_distintas_compradas, canal_preferido) y churn_flag (1 si >180 días sin comprar, 0 si no).
use('ecommerce_taller');
// Fecha de referencia = última orden del dataset; churn_flag = 1 si el cliente lleva
// más de 180 días sin comprar o nunca compró.
db.clientes.aggregate([
    {
        $lookup: {
            from: 'ordenes',
            localField: '_id',
            foreignField: 'id_cliente',
            pipeline: [
                {
                    $lookup: {
                        from: 'productos', localField: 'items.id_producto', foreignField: '_id',
                        pipeline: [{ $project: { _id: 0, categoria: 1 } }], as: 'prods'
                    }
                },
                {
                    $project: {
                        _id: 0, fecha_orden: 1, estado: 1, total_orden: 1, tiempo_entrega_dias: 1, canal_venta: 1,
                        categorias: '$prods.categoria'
                    }
                }
            ],
            as: 'ordenes'
        }
    },
    { $addFields: { validas: { $filter: { input: '$ordenes', cond: { $ne: ['$$this.estado', 'Cancelada'] } } } } },
    {
        $project: {
            segmento: 1,
            pais: '$direccion.pais',
            fecha_registro: { $toDate: '$fecha_registro' },
            total_ordenes: { $size: '$ordenes' },
            canceladas: { $size: { $filter: { input: '$ordenes', cond: { $eq: ['$$this.estado', 'Cancelada'] } } } },
            gasto_total: { $sum: '$validas.total_orden' },
            ticket_promedio: { $avg: '$validas.total_orden' },
            tiempo_entrega_promedio: { $avg: '$validas.tiempo_entrega_dias' },
            categorias_distintas_compradas: {
                $size: {
                    $reduce: {
                        input: '$validas.categorias', initialValue: [],
                        in: { $setUnion: ['$$value', '$$this'] }
                    }
                }
            },
            canales: '$validas.canal_venta',
            ultima_compra: { $max: '$validas.fecha_orden' }
        }
    },
    // Canal preferido = el canal con más órdenes válidas del cliente
    {
        $addFields: {
            canal_top: {
                $first: {
                    $sortArray: {
                        input: {
                            $map: {
                                input: { $setUnion: ['$canales', []] }, as: 'c',
                                in: { canal: '$$c', n: { $size: { $filter: { input: '$canales', cond: { $eq: ['$$this', '$$c'] } } } } }
                            }
                        },
                        sortBy: { n: -1 }
                    }
                }
            }
        }
    },
    { $setWindowFields: { output: { fecha_ref: { $max: '$ultima_compra' } } } },
    {
        $addFields: {
            antiguedad_dias: { $dateDiff: { startDate: '$fecha_registro', endDate: '$fecha_ref', unit: 'day' } },
            dias_sin_comprar: { $dateDiff: { startDate: '$ultima_compra', endDate: '$fecha_ref', unit: 'day' } }
        }
    },
    {
        $project: {
            _id: 1,
            segmento: 1,
            pais: 1,
            antiguedad_dias: 1,
            total_ordenes: 1,
            tasa_cancelacion: {
                $cond: [{ $gt: ['$total_ordenes', 0] },
                { $round: [{ $divide: ['$canceladas', '$total_ordenes'] }, 4] }, 0]
            },
            gasto_total: { $round: ['$gasto_total', 2] },
            ticket_promedio: { $round: [{ $ifNull: ['$ticket_promedio', 0] }, 2] },
            tiempo_entrega_promedio: { $round: ['$tiempo_entrega_promedio', 2] },
            categorias_distintas_compradas: 1,
            canal_preferido: { $ifNull: ['$canal_top.canal', null] },
            dias_sin_comprar: 1,
            churn_flag: {
                $cond: [
                    { $or: [{ $eq: [{ $ifNull: ['$ultima_compra', null] }, null] }, { $gt: ['$dias_sin_comprar', 180] }] },
                    1, 0
                ]
            }
        }
    }
]);
