// El backend entrega la categoría como objeto { id, nombre, ... };
// algunos datos antiguos la traen como texto. Devuelve siempre el nombre.
export const nombreCategoria = (categoria) =>
    typeof categoria === 'string' ? categoria : (categoria?.nombre || '');
