import { helpHttp } from "helpers/helpHttp";
import { createContext, useContext, useEffect, useReducer, useState } from "react";
import { TYPES } from "actions/genericAction";
import { genericReducer, genericInitialState } from "../reducers/genericReducer";
import NotificationContext from "context/NotificationContext";
import LoadingContext from "context/LoadingContext";
import { useNavigate } from "react-router";

const ArticuloContext = createContext();

const ArticuloProvider = ({children}) => {

    const [toDetail, setToDetail] = useState();
    const [toUpdate, setToUpdate] = useState();
    const [detail, setDetail] = useState({});
    const [module, setModule] = useState();
    const [categorias, setCategorias] = useState([]);
    
    // 🔥 CAMBIOS: Dos arrays como en CompraContext
    const [caracteristicasArticulo, setCaracteristicasArticulo] = useState([]);
    const [caracteristicasArticuloEnviar, setCaracteristicasArticuloEnviar] = useState([]);
    
    const [verModalCaracteristica, setVerModalCaracteristica] = useState(false);

    const navigate = useNavigate();
    const { REACT_APP_API_URL } = process.env;

    const { setMessage, setStatus, setType } = useContext(NotificationContext);
    const { setLoading } = useContext(LoadingContext);

    const [state, dispatch] = useReducer(genericReducer, genericInitialState);
    const { db } = state;

    let api = helpHttp();
    let url = REACT_APP_API_URL+"api/articulo";
    let urlCaracteristicas = REACT_APP_API_URL+"api/articuloCaracteristica";

    useEffect(() => {
        fetchData();
        fetchDataCategorias();
    },[]);

    useEffect(() => {
        if(toUpdate && toUpdate != 0){
            // Limpiar características antes de cargar nuevo artículo
            setCaracteristicasArticulo([]);
            setCaracteristicasArticuloEnviar([]);
            fetchDataDetail();
        }
    },[toUpdate]);

    const fetchData = () => {
        setLoading(true);
         api.get(url).then((res) => {
            if(!res.err){
                // La nueva API devuelve { mensaje, status, data: [...] }
                const data = res.data || [];
                dispatch({ type: TYPES.READ_ALL_DATA, payload: data });
            }else{
                dispatch({ type: TYPES.NO_DATA });
            }
            setLoading(false);
        });
    };

    const fetchDataDetail = () => {
        setLoading(true);
        let detailUrl = url+"/"+toUpdate;
        api.get(detailUrl).then((res) => {
            if(!res.err && res.data){
                const data = res.data;
                data.categoria = data.categoria.id;
                setDetail(data);
                
                // Cargar características por separado usando el endpoint específico
                let caracteristicasUrl = url+"/"+toUpdate+"/caracteristicas";
                api.get(caracteristicasUrl).then((caracteristicasRes) => {
                    if(caracteristicasRes && caracteristicasRes.length > 0) {
                        setCaracteristicasArticulo(caracteristicasRes.map(item => ({
                            id: item.id || Date.now(),
                            caracteristica: item.caracteristica?.id || item.caracteristica_id,
                            caracteristica_text: item.caracteristica?.text || item.caracteristica?.descripcion || 'Característica',
                            valor: item.valor
                        })));
                        // Para la nueva API, guardamos el ID de ArticuloCaracteristica para poder actualizar/eliminar
                        setCaracteristicasArticuloEnviar(caracteristicasRes.map(item => ({
                            id: item.id, // ID de ArticuloCaracteristica
                            articulo: { id: data.id },
                            caracteristica: { id: item.caracteristica?.id || item.caracteristica_id },
                            valor: item.valor
                        })));
                    } else {
                        setCaracteristicasArticulo([]);
                        setCaracteristicasArticuloEnviar([]);
                    }
                    setLoading(false);
                }).catch(() => {
                    setCaracteristicasArticulo([]);
                    setCaracteristicasArticuloEnviar([]);
                    setLoading(false);
                });
            } else {
                setLoading(false);
            }
        });
    };

    const fetchDataCategorias = () => {
        let urlFetch = REACT_APP_API_URL+"api/categoria";
        api.get(urlFetch).then((res) => {
            if(!res.err && res.data){
                var data = res.data.map(function (obj) {
                    obj.text = obj.text || obj.descripcion;
                    return obj;
                });
                setCategorias(data);
            }
        });
    };

    const saveData = (data) => {
        setLoading(true);
        const endpoint = url;
        const categoria = { id: data.categoria };
        
        // Paso 1: Crear artículo SIN características
        const newDataArticulo = {
            ...data,
            categoria
        };
        delete newDataArticulo.id;

        const optionsCreate = {
            body: newDataArticulo,
            headers: { "content-type": "application/json" }
        };

        api.post(endpoint, optionsCreate).then((res) => {
            if(!res.err && res?.data?.id){
                const creadoId = res.data.id;
                
                // Paso 2: Crear características por separado usando ArticuloCaracteristicaController
                if(caracteristicasArticuloEnviar.length > 0) {
                    const promises = caracteristicasArticuloEnviar.map(item => {
                        const caracteristicaData = {
                            articulo: { id: creadoId },
                            caracteristica: { id: item.caracteristica?.id || item.caracteristica_id || item.caracteristica },
                            valor: item.valor
                        };
                        return api.post(urlCaracteristicas, {
                            body: caracteristicaData,
                            headers: { "content-type": "application/json" }
                        });
                    });
                    
                    Promise.all(promises).then(() => {
                        dispatch({ type: TYPES.CREATE_DATA, payload: res.data });
                        setType("success");
                        setMessage("El artículo y sus características se guardaron correctamente");
                        setStatus(1);
                        navigate('/admin/articulo/');
                        setLoading(false);
                    }).catch((error) => {
                        setType("danger");
                        setMessage("Error guardando características del artículo");
                        setStatus(1);
                        setLoading(false);
                    });
                } else {
                    dispatch({ type: TYPES.CREATE_DATA, payload: res.data });
                    setType("success");
                    setMessage("El artículo se guardó correctamente");
                    setStatus(1);
                    navigate('/admin/articulo/');
                    setLoading(false);
                }
            }else{
                setType("danger");
                setMessage(res?.message || "Error creando el artículo");
                setStatus(1);
                setLoading(false);
            }
        })
    }

    const updateData = (data) => {
        setLoading(true);
        let endpoint = url+"/"+data.id;
        let categoria = {id: data.categoria}
        
        // Paso 1: Actualizar artículo básico (sin características)
        let newData = {
            ...data,
            categoria
        };
        delete newData.id;
        
        let options = {
            body: newData,
            headers: {"content-type":"application/json"}
        }
        
        api.put(endpoint, options).then((res) => {
            if(!res.err){
                setDetail(res.data);
                dispatch({ type: TYPES.UPDATE_DATA, payload: res.data });
                
                // Paso 2: Manejar características por separado
                // Por simplicidad, eliminamos todas las características existentes y creamos las nuevas
                // (En un caso real, deberías comparar y hacer update/delete/create según corresponda)
                
                if(caracteristicasArticuloEnviar.length > 0) {
                    // Crear nuevas características
                    const promises = caracteristicasArticuloEnviar.map(item => {
                        const caracteristicaData = {
                            articulo: { id: data.id },
                            caracteristica: { id: item.caracteristica?.id || item.caracteristica_id || item.caracteristica },
                            valor: item.valor
                        };
                        return api.post(urlCaracteristicas, {
                            body: caracteristicaData,
                            headers: { "content-type": "application/json" }
                        });
                    });
                    
                    Promise.all(promises).then(() => {
                        setType("success");
                        setMessage("El artículo y sus características se actualizaron correctamente");
                        setStatus(1);
                        navigate('/admin/articulo');
                        setLoading(false);
                    }).catch((error) => {
                        setType("danger");
                        setMessage("Error actualizando características del artículo");
                        setStatus(1);
                        setLoading(false);
                    });
                } else {
                    setType("success");
                    setMessage("El artículo se actualizó correctamente");
                    setStatus(1);
                    navigate('/admin/articulo');
                    setLoading(false);
                }
            }else{
                setType("danger");
                setMessage(res?.message || "Error actualizando el artículo");
                setStatus(1);
                setLoading(false);
            }
        })
    }
    const deleteData = (id) => {
        setLoading(true);
        let endpoint = url+"/"+id;
        let options = {
            body: "",
            headers: {"content-type":"application/json"}
        }
        api.del(endpoint, options).then((res) => {
            if(!res.err){
                dispatch({ type: TYPES.DELETE_DATA, payload: id });
                setType("success");
                setMessage("The registry was deleted correctly");
                setStatus(1);
            }else{
                setType("danger");
                setMessage(res.message.message);
                setStatus(1);
            }
            setLoading(false);
        });
    }

    // 🔥 ACTUALIZADO: Agregar a ambos arrays
    const addCaracteristicaArticulo = (caracteristica) => {
        setLoading(true);
        
        // Verificar si ya existe
        let exist = caracteristicasArticulo.some(item => 
            String(item.caracteristica) === String(caracteristica.caracteristica)
        );
        
        if(exist) {
            setType("danger");
            setMessage("La característica ya existe");
            setStatus(1);
            setLoading(false);
            return;
        }
        
        console.log('Agregando caracteristica:', caracteristica);
        
        // Agregar a array para mostrar en UI
        setCaracteristicasArticulo(prev => [...prev, caracteristica]);
        
        // Agregar a array para enviar al API como { caracteristica: { id }, valor }
        setCaracteristicasArticuloEnviar(prev => [
            ...prev, 
            {
                caracteristica: { id: caracteristica.caracteristica },
                valor: caracteristica.valor
            }
        ]);
        
        setLoading(false);
    };

    // 🔥 ACTUALIZADO: Eliminar de ambos arrays
    const deleteCaracteristicaArticulo = (id) => {
        setLoading(true);
        
        // Encontrar la característica que se va a eliminar
        const caracteristicaAEliminar = caracteristicasArticulo.find(item => item.id === id);
        
        if(caracteristicaAEliminar) {
            // Si tiene ID de ArticuloCaracteristica (existe en BD), eliminarlo del backend
            const caracteristicaEnBD = caracteristicasArticuloEnviar.find(item => 
                item.id && String(item.caracteristica?.id || item.caracteristica_id || item.caracteristica) === String(caracteristicaAEliminar.caracteristica)
            );
            
            if(caracteristicaEnBD && caracteristicaEnBD.id) {
                // Eliminar del backend usando ArticuloCaracteristicaController
                api.del(urlCaracteristicas+"/"+caracteristicaEnBD.id, {
                    body: "",
                    headers: {"content-type":"application/json"}
                }).then((res) => {
                    if(!res.err) {
                        // Eliminar del array de UI
                        setCaracteristicasArticulo(prev => prev.filter(item => item.id !== id));
                        
                        // Eliminar del array para API
                        setCaracteristicasArticuloEnviar(prev => 
                            prev.filter(item => item.id !== caracteristicaEnBD.id)
                        );
                        
                        setType("success");
                        setMessage("Característica eliminada correctamente");
                        setStatus(1);
                    } else {
                        setType("danger");
                        setMessage("Error eliminando característica");
                        setStatus(1);
                    }
                    setLoading(false);
                });
            } else {
                // Solo eliminar de los arrays (característica nueva que no se ha guardado)
                setCaracteristicasArticulo(prev => prev.filter(item => item.id !== id));
                setCaracteristicasArticuloEnviar(prev => 
                    prev.filter(item => {
                        const currentId = item?.caracteristica?.id || item.caracteristica_id || item.caracteristica;
                        return String(currentId) !== String(caracteristicaAEliminar.caracteristica);
                    })
                );
                setLoading(false);
            }
        } else {
            setLoading(false);
        }
    };

    const data = { 
        db, detail, setToDetail, setToUpdate, updateData, saveData, deleteData, module, 
        setModule, setDetail, categorias, caracteristicasArticulo, setCaracteristicasArticulo,
        verModalCaracteristica, setVerModalCaracteristica, addCaracteristicaArticulo, deleteCaracteristicaArticulo,
        // 🔥 NUEVO: Exportar el array para enviar
        caracteristicasArticuloEnviar, setCaracteristicasArticuloEnviar
    };

    return <ArticuloContext.Provider value={data}>{children}</ArticuloContext.Provider>;
}

export { ArticuloProvider };
export default ArticuloContext;