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
    const [caracteristicasArticulo, setCaracteristicasArticulo] = useState([]);
    const [verModalCaracteristica, setVerModalCaracteristica] = useState(false);

    const navigate = useNavigate();
    const { REACT_APP_API_URL } = process.env;

    const { setMessage, setStatus, setType } = useContext(NotificationContext);
    const { setLoading } = useContext(LoadingContext);

    const [state, dispatch] = useReducer(genericReducer, genericInitialState);
    const { db } = state;

    let api = helpHttp();
    let url = REACT_APP_API_URL+"articulo";

    useEffect(() => {
        fetchData();
        fetchDataCategorias();
    },[]);

    useEffect(() => {
        if(toUpdate && toUpdate != 0){
            fetchDataDetail();
        }
    },[toUpdate]);

    const fetchData = () => {
        setLoading(true);
         api.get(url).then((res) => {
            if(!res.err){
                dispatch({ type: TYPES.READ_ALL_DATA, payload: res.data });
            }else{
                dispatch({ type: TYPES.NO_DATA });
            }
            setLoading(false);
        });
    };

    const fetchDataDetail = () => {
        setLoading(true);
        url = url+"/"+toUpdate;
        api.get(url).then((res) => {
            res.data.categoria = res.data.categoria.id;
            setDetail(res.data);
            setLoading(false);
        });
    };

    const fetchDataCategorias = () => {
        let urlFetch = REACT_APP_API_URL+"categoria";
        api.get(urlFetch).then((res) => {
            var data = res.data.map(function (obj) {
                obj.text = obj.text || obj.descripcion;
                return obj;
            });
            setCategorias(data);
        });
    };

    const saveData = (data) => {
        setLoading(true);
        let endpoint = url;
        let categoria = {id: data.categoria}
        let newData = data;
        newData.categoria = categoria;
        delete newData.id;
        let options = {
            body: newData,
            headers: {"content-type":"application/json"}
        }
        api.post(endpoint, options).then((res) => {
            if(!res.err){
                dispatch({ type: TYPES.CREATE_DATA, payload: res.data });
                navigate('/admin/articulo/');
                setType("success");
                setMessage("The registry was updated correctly");
                setStatus(1);
            }else{

            }
            setLoading(false);
        })
    }

    const updateData = (data) => {
        setLoading(true);
        let endpoint = url+"/"+data.id;
        let categoria = {id: data.categoria}
        let newData = data;
        newData.categoria = categoria;
        delete newData.id;
        let options = {
            body: newData,
            headers: {"content-type":"application/json"}
        }
        api.put(endpoint, options).then((res) => {
            if(!res.err){
                setDetail(res.data);
                dispatch({ type: TYPES.UPDATE_DATA, payload: res.data });
                navigate('/admin/articulo');
                setType("success");
                setMessage("The registry was updated correctly");
                setStatus(1);
            }else{

            }
            setLoading(false);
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

    const addCaracteristicaArticulo = (caracteristica) => {
        console.log('Agregando caracteristica:', caracteristica);
        console.log('Caracteristicas actuales:', caracteristicasArticulo);
        setCaracteristicasArticulo([...caracteristicasArticulo, caracteristica]);
        console.log('Nuevas caracteristicas:', [...caracteristicasArticulo, caracteristica]);
    };

    const deleteCaracteristicaArticulo = (id) => {
        setCaracteristicasArticulo(caracteristicasArticulo.filter(item => item.id !== id));
    };

    const data = { 
        db, detail, setToDetail, setToUpdate, updateData, saveData, deleteData, module, 
        setModule, setDetail, categorias, caracteristicasArticulo, setCaracteristicasArticulo,
        verModalCaracteristica, setVerModalCaracteristica, addCaracteristicaArticulo, deleteCaracteristicaArticulo
    };

    return <ArticuloContext.Provider value={data}>{children}</ArticuloContext.Provider>;
}

export { ArticuloProvider };
export default ArticuloContext;