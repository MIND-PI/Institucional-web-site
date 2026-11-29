var express = require("express");
var router = express.Router();
var microModeloController = require("../controllers/microModeloController");

// Opções do filtro de modelo (idUsuario = fornecedor logado)
router.get("/filtros/:idUsuario", function (req, res) {
    microModeloController.filtros(req, res);
});

// Dashboard do modelo (idUsuario = fornecedor logado)
router.get("/:idUsuario/:idModelo/:periodo", function (req, res) {
    microModeloController.buscarMicroModelo(req, res);
});

module.exports = router;
