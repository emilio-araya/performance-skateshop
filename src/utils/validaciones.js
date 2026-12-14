// Validaciones del formulario de registro (IE1.2.1).
// Cada función devuelve '' si el valor es válido o el mensaje de error que se
// muestra junto al campo.

// Dominios de correo aceptados en el registro.
// SUPUESTO: se usan los dominios de la pauta del curso (duoc.cl, profesor.duoc.cl,
// gmail.com) más el dominio propio de la tienda (performance.cl). Ajustar aquí si
// el docente pide otros.
export const DOMINIOS_PERMITIDOS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com', 'performance.cl'];

// Deja el RUN sin puntos, guion ni espacios y con la K en mayúscula: "12.345.678-5" -> "123456785".
export const limpiarRun = (run = '') => run.replace(/[.\-\s]/g, '').toUpperCase();

// Calcula el dígito verificador con el algoritmo módulo 11.
export const calcularDv = (cuerpo) => {
    let suma = 0;
    let multiplicador = 2;
    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += Number(cuerpo[i]) * multiplicador;
        multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }
    const resto = 11 - (suma % 11);
    if (resto === 11) return '0';
    if (resto === 10) return 'K';
    return String(resto);
};

export const validarRun = (run) => {
    const limpio = limpiarRun(run);
    if (!limpio) return 'El RUN es obligatorio.';
    if (!/^\d{7,8}[0-9K]$/.test(limpio)) {
        return 'El RUN debe tener entre 8 y 9 caracteres, sin puntos ni guion (ej: 123456785).';
    }
    const cuerpo = limpio.slice(0, -1);
    const dv = limpio.slice(-1);
    if (calcularDv(cuerpo) !== dv) return 'El RUN no es válido: el dígito verificador no coincide.';
    return '';
};

export const validarNombre = (valor, campo = 'El nombre') => {
    const texto = (valor || '').trim();
    if (!texto) return `${campo} es obligatorio.`;
    if (texto.length > 50) return `${campo} no puede superar los 50 caracteres.`;
    return '';
};

export const validarCorreo = (correo) => {
    const texto = (correo || '').trim().toLowerCase();
    if (!texto) return 'El correo es obligatorio.';
    if (texto.length > 100) return 'El correo no puede superar los 100 caracteres.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) return 'El formato del correo no es válido.';
    const dominio = texto.split('@')[1];
    if (!DOMINIOS_PERMITIDOS.includes(dominio)) {
        return `Solo se aceptan correos @${DOMINIOS_PERMITIDOS.join(', @')}.`;
    }
    return '';
};

export const validarPassword = (password) => {
    if (!password) return 'La contraseña es obligatoria.';
    if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
    return '';
};

export const validarRegion = (region) => (region ? '' : 'Selecciona una región.');

export const validarComuna = (comuna, region, regiones = []) => {
    if (!comuna) return 'Selecciona una comuna.';
    const encontrada = regiones.find((r) => r.nombre === region);
    if (encontrada && !encontrada.comunas.includes(comuna)) return 'La comuna no pertenece a la región seleccionada.';
    return '';
};

// Valida todo el formulario de registro y devuelve { campo: mensaje } solo con los errores.
export const validarRegistro = (datos, regiones = []) => {
    const errores = {
        run: validarRun(datos.run),
        nombre: validarNombre(datos.nombre, 'El nombre'),
        apellidos: validarNombre(datos.apellidos, 'Los apellidos'),
        email: validarCorreo(datos.email),
        password: validarPassword(datos.password),
        region: validarRegion(datos.region),
        comuna: validarComuna(datos.comuna, datos.region, regiones)
    };
    return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje));
};
