export const validationsForm = (form) => {
    let errores = {};
    let regexName = /^[A-Za-zÑñÁáÉéÍíÓóÚúÜü\s]+$/;
    let regexComments = /^.{1,255}$/;
    let regexText40 = /^.{1,40}$/;

    if (!form.articulo) {
        errores.articulo = "Por favor el campo es requerido.";
    } else{
        errores.articulo = "";
    }

    if (!form.cantidad) {
        errores.cantidad = "Por favor el campo es requerido.";
    } else{
        errores.cantidad = "";
    }

    if (!form.valor_unitario) {
        errores.valor_unitario = "Por favor el campo es requerido.";
    } else{
        errores.valor_unitario = "";
    }

    if (!form.valor) {
        errores.valor = "Por favor el campo es requerido.";
    } else{
        errores.valor = "";
    }
        
    return errores;
};

const ArticuloVentaForm = {
    validationsForm,
  };
  
  export default ArticuloVentaForm;

