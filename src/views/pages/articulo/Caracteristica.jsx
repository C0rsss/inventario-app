import React, { useContext, useEffect, useState } from 'react';
import ArticuloContext from 'context/ArticuloContext';
import CaracteristicaContext from 'context/CaracteristicaContext';
import { Button, Col, Form, FormGroup, Input, Modal, Row, Table, UncontrolledTooltip } from "reactstrap";

const initialForm = {
    caracteristica: "",
    valor: "",
};

function CaracteristicaModal() {

    const { 
        verModalCaracteristica, setVerModalCaracteristica, 
        caracteristicasArticulo, addCaracteristicaArticulo, deleteCaracteristicaArticulo
    } = useContext(ArticuloContext);

    const { db: caracteristicas } = useContext(CaracteristicaContext);

    const [form, setForm] = useState(initialForm);

    useEffect(() => {
        setForm(initialForm);
    },[]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({
            ...form,
            [name]: value,
        });
    };

    const handleSave = (e) => {
        e.preventDefault();
        console.log('=== DEBUG MODAL ===');
        console.log('Form caracteristica:', form.caracteristica);
        console.log('Caracteristicas disponibles:', caracteristicas);
        console.log('Caracteristicas articulo actuales:', caracteristicasArticulo);
        
        if(form.caracteristica && form.caracteristica !== "" && form.valor && form.valor !== ""){
            // Verificar si la característica ya está agregada
            const yaExiste = caracteristicasArticulo.some(item => 
                String(item.caracteristica) === String(form.caracteristica)
            );
            
            console.log('¿Ya existe?', yaExiste);
            
            if(!yaExiste){
                const caracteristicaSeleccionada = caracteristicas.find(c => 
                    String(c.id) === String(form.caracteristica)
                );
                console.log('Caracteristica seleccionada:', caracteristicaSeleccionada);
                
                if(caracteristicaSeleccionada){
                    const nuevaCaracteristica = {
                        caracteristica: form.caracteristica,
                        caracteristica_text: caracteristicaSeleccionada.text || caracteristicaSeleccionada.descripcion || 'Sin nombre',
                        valor: form.valor,
                        id: Date.now() // ID temporal para la lista
                    };
                    console.log('Nueva caracteristica a agregar:', nuevaCaracteristica);
                    
                    // Llamar directamente a la función del contexto
                    addCaracteristicaArticulo(nuevaCaracteristica);
                    
                    // Limpiar el formulario
                    setForm(initialForm);
                    
                    console.log('Característica agregada exitosamente');
                } else {
                    console.error('No se encontró la característica seleccionada');
                    alert('No se encontró la característica seleccionada');
                }
            } else {
                console.log('La característica ya existe');
                alert('Esta característica ya ha sido agregada');
            }
        } else {
            console.log('Faltan datos');
            alert('Seleccione una característica y diligencie el valor');
        }
    }

    const closeModal = (e) => {
        e.preventDefault();
        setVerModalCaracteristica(false);
        setForm(initialForm);
    }

    const confirmDelete = (id) => {
        if(window.confirm('¿Estás seguro de que quieres eliminar esta característica?')){
            deleteCaracteristicaArticulo(id);
        }
    }
    
    return(
        <>
        <Modal
            className="modal-dialog-centered"
            size="lg"
            isOpen={verModalCaracteristica}
            toggle={closeModal}
        >
            <div className="modal-header bg-gradient-hensall">
                <h6 className="modal-title text-white" id="modal-title-default">
                    Características
                </h6>
            </div>
            <div className="modal-body">
                <Form>
                    <div className="pl-lg-4">
                        <Row>
                            <Col lg="12">
                                <FormGroup>
                                    <label
                                    className="form-control-label"
                                    htmlFor="input-caracteristica"
                                    >
                                    Característica <span className="text-danger">*</span>
                                    </label>
                                    <Input 
                                        className="form-control"
                                        id="input-caracteristica"
                                        type="select"
                                        name="caracteristica"
                                        value={form.caracteristica}
                                        onChange={handleChange}
                                        >
                                        <option value="" hidden>Seleccione una característica</option>
                                        {caracteristicas && caracteristicas.length > 0 ? (
                                            caracteristicas.map(item => (
                                                <option key={item.id} value={item.id}>
                                                    {item.text || item.descripcion || `Característica ${item.id}`}
                                                </option>
                                            ))
                                        ) : (
                                            <option disabled>No hay características disponibles</option>
                                        )}
                                    </Input>
                                    <small className="text-muted">
                                        Características disponibles: {caracteristicas ? caracteristicas.length : 0}
                                    </small>
                                </FormGroup>
                            </Col>
                        </Row>
                        <Row>
                            <Col lg="12">
                                <FormGroup>
                                    <label
                                    className="form-control-label"
                                    htmlFor="input-valor"
                                    >
                                    Valor <span className="text-danger">*</span>
                                    </label>
                                    <Input 
                                        className="form-control"
                                        id="input-valor"
                                        type="text"
                                        name="valor"
                                        value={form.valor}
                                        onChange={handleChange}
                                        placeholder="Ingrese el valor de la característica"
                                    />
                                </FormGroup>
                            </Col>
                        </Row>
                        
                        {/* Tabla de características seleccionadas */}
                        <Row>
                            <Col lg="12">
                                <h6>Características Seleccionadas:</h6>
                                <Table className="align-items-center table-flush" responsive>
                                    <thead className="thead-light">
                                        <tr>
                                            <th>Característica</th>
                                            <th>Valor</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {caracteristicasArticulo.length > 0 ? (
                                            caracteristicasArticulo.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{item.caracteristica_text}</td>
                                                    <td>{item.valor}</td>
                                                    <td className="table-actions">
                                                        <a 
                                                            className="btn-round btn-icon btn btn-danger btn-sm"
                                                            onClick={() => confirmDelete(item.id)}
                                                            id={`tooltip-${index}`}
                                                        >
                                                            <span>Eliminar</span>
                                                        </a>
                                                        <UncontrolledTooltip delay={0} target={`tooltip-${index}`}>
                                                            Eliminar Característica
                                                        </UncontrolledTooltip>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="3" className="text-center text-muted">
                                                    No hay características seleccionadas
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </Col>
                        </Row>
                    </div>
                </Form>
            </div>
            <div className="modal-footer">
                <Row className="col justify-content-end">
                    <Button
                        color="primary"
                        href=""
                        onClick={handleSave}
                        disabled={!form.caracteristica}
                    >
                        Agregar
                    </Button>
                    <Button
                        className="btn btn-danger"
                        color="danger"
                        onClick={closeModal}
                    >
                        Cerrar
                    </Button>
                </Row>
            </div>
        </Modal>
        </>
    );

}

export default CaracteristicaModal;
