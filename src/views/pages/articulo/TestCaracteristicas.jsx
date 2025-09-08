import React, { useContext, useState } from 'react';
import ArticuloContext from 'context/ArticuloContext';
import CaracteristicaContext from 'context/CaracteristicaContext';
import { Button, Card, CardBody, CardHeader, Container, Row, Col, Table } from 'reactstrap';

function TestCaracteristicas() {
    const { 
        caracteristicasArticulo, 
        addCaracteristicaArticulo, 
        deleteCaracteristicaArticulo 
    } = useContext(ArticuloContext);

    const { db: caracteristicas } = useContext(CaracteristicaContext);

    const [selectedCaracteristica, setSelectedCaracteristica] = useState('');

    const handleAdd = () => {
        if(selectedCaracteristica) {
            const caracteristicaSeleccionada = caracteristicas.find(c => c.id === selectedCaracteristica);
            if(caracteristicaSeleccionada) {
                const nuevaCaracteristica = {
                    caracteristica: selectedCaracteristica,
                    caracteristica_text: caracteristicaSeleccionada.text || caracteristicaSeleccionada.descripcion || 'Sin nombre',
                    id: Date.now()
                };
                addCaracteristicaArticulo(nuevaCaracteristica);
                setSelectedCaracteristica('');
            }
        }
    };

    return (
        <Container className="mt-4">
            <Row>
                <Col>
                    <Card>
                        <CardHeader>
                            <h3>Test de Características</h3>
                        </CardHeader>
                        <CardBody>
                            <Row className="mb-3">
                                <Col md="6">
                                    <select 
                                        className="form-control"
                                        value={selectedCaracteristica}
                                        onChange={(e) => setSelectedCaracteristica(e.target.value)}
                                    >
                                        <option value="">Seleccionar característica</option>
                                        {caracteristicas && caracteristicas.map(item => (
                                            <option key={item.id} value={item.id}>
                                                {item.text || item.descripcion || `Característica ${item.id}`}
                                            </option>
                                        ))}
                                    </select>
                                </Col>
                                <Col md="6">
                                    <Button color="primary" onClick={handleAdd}>
                                        Agregar Característica
                                    </Button>
                                </Col>
                            </Row>
                            
                            <Row>
                                <Col>
                                    <h5>Características Agregadas:</h5>
                                    <Table>
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Característica</th>
                                                <th>Texto</th>
                                                <th>Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {caracteristicasArticulo.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{item.id}</td>
                                                    <td>{item.caracteristica}</td>
                                                    <td>{item.caracteristica_text}</td>
                                                    <td>
                                                        <Button 
                                                            color="danger" 
                                                            size="sm"
                                                            onClick={() => deleteCaracteristicaArticulo(item.id)}
                                                        >
                                                            Eliminar
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                </Col>
                            </Row>
                            
                            <Row className="mt-3">
                                <Col>
                                    <h6>Debug Info:</h6>
                                    <p>Características disponibles: {caracteristicas ? caracteristicas.length : 0}</p>
                                    <p>Características agregadas: {caracteristicasArticulo.length}</p>
                                    <pre>{JSON.stringify(caracteristicas, null, 2)}</pre>
                                </Col>
                            </Row>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default TestCaracteristicas;

