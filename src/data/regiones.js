// Regiones de Chile y sus comunas para el registro.
// SUPUESTO: están las 16 regiones; en cada una se incluyen las comunas principales
// (no las 346 del país). Para agregar una comuna basta con sumarla a su lista.
export const REGIONES = [
    { nombre: 'Arica y Parinacota', comunas: ['Arica', 'Camarones', 'Putre', 'General Lagos'] },
    { nombre: 'Tarapacá', comunas: ['Iquique', 'Alto Hospicio', 'Pozo Almonte', 'Pica', 'Huara'] },
    { nombre: 'Antofagasta', comunas: ['Antofagasta', 'Mejillones', 'Taltal', 'Calama', 'San Pedro de Atacama', 'Tocopilla'] },
    { nombre: 'Atacama', comunas: ['Copiapó', 'Caldera', 'Chañaral', 'Diego de Almagro', 'Vallenar', 'Huasco'] },
    { nombre: 'Coquimbo', comunas: ['La Serena', 'Coquimbo', 'Ovalle', 'Illapel', 'Vicuña', 'Los Vilos'] },
    { nombre: 'Valparaíso', comunas: ['Valparaíso', 'Viña del Mar', 'Quilpué', 'Villa Alemana', 'Concón', 'San Antonio', 'Quillota', 'Los Andes', 'San Felipe'] },
    { nombre: 'Región Metropolitana de Santiago', comunas: [
        'Santiago', 'Cerrillos', 'Cerro Navia', 'Conchalí', 'El Bosque', 'Estación Central', 'Huechuraba',
        'Independencia', 'La Cisterna', 'La Florida', 'La Granja', 'La Pintana', 'La Reina', 'Las Condes',
        'Lo Barnechea', 'Lo Espejo', 'Lo Prado', 'Macul', 'Maipú', 'Ñuñoa', 'Pedro Aguirre Cerda', 'Peñalolén',
        'Providencia', 'Pudahuel', 'Quilicura', 'Quinta Normal', 'Recoleta', 'Renca', 'San Joaquín',
        'San Miguel', 'San Ramón', 'Vitacura', 'Puente Alto', 'San Bernardo', 'Colina', 'Melipilla', 'Talagante'
    ] },
    { nombre: "Libertador General Bernardo O'Higgins", comunas: ['Rancagua', 'Machalí', 'Rengo', 'San Fernando', 'Santa Cruz', 'Pichilemu'] },
    { nombre: 'Maule', comunas: ['Talca', 'Curicó', 'Linares', 'Constitución', 'Cauquenes', 'Molina'] },
    { nombre: 'Ñuble', comunas: ['Chillán', 'Chillán Viejo', 'San Carlos', 'Bulnes', 'Quirihue'] },
    { nombre: 'Biobío', comunas: ['Concepción', 'Talcahuano', 'San Pedro de la Paz', 'Chiguayante', 'Hualpén', 'Coronel', 'Los Ángeles', 'Lota'] },
    { nombre: 'La Araucanía', comunas: ['Temuco', 'Padre Las Casas', 'Villarrica', 'Pucón', 'Angol', 'Victoria'] },
    { nombre: 'Los Ríos', comunas: ['Valdivia', 'La Unión', 'Panguipulli', 'Río Bueno', 'Los Lagos'] },
    { nombre: 'Los Lagos', comunas: ['Puerto Montt', 'Puerto Varas', 'Osorno', 'Castro', 'Ancud', 'Calbuco'] },
    { nombre: 'Aysén del General Carlos Ibáñez del Campo', comunas: ['Coyhaique', 'Aysén', 'Chile Chico', 'Cochrane'] },
    { nombre: 'Magallanes y de la Antártica Chilena', comunas: ['Punta Arenas', 'Puerto Natales', 'Porvenir', 'Cabo de Hornos'] }
];

export const comunasDe = (region) => REGIONES.find((r) => r.nombre === region)?.comunas || [];
