import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import List from "./List";
import Form from "./Form";
import TestCaracteristicas from "./TestCaracteristicas";

import { ArticuloProvider } from "context/ArticuloContext";
import { CaracteristicaProvider } from "context/CaracteristicaContext";

const Index = () => {

    return(
        <>
        <CaracteristicaProvider>
        <ArticuloProvider>
        <Routes>
            <Route exact path="/" element={<List />} />
            <Route exact path="/detail/:id" element={<Form />} />
            <Route exact path="/add" element={<Form />} />
            <Route exact path="/test" element={<TestCaracteristicas />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </ArticuloProvider>
        </CaracteristicaProvider>
        </>
    );
}

export default Index;