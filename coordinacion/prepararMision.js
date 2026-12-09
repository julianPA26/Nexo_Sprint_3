export function prepararMision(formulario) {
    return {
        nombre: formulario.nombre.trim(),
        lugarId: Number(formulario.lugarId),
        presupuesto: Number(formulario.presupuesto),
        objetivo: Number(formulario.objetivo),
        rolesRequeridos: [...new Set(formulario.rolesRequeridos)]
    };
}
console.log(prepararMision({
    nombre: "  Rescate  ",
    lugarId: "2",
    presupuesto: "100",
    objetivo: "180",
    rolesRequeridos: ["Control"]
}));