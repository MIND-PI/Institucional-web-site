var express = require("express");
var router = express.Router();
var clpController = require("../controllers/clpController");

router.get("/listarClps/:idEmpresa", function (req, res){
    clpController.listarClps(req, res);
});

router.get("/micro-analise/:idClp/:idEmpresa/:period", function (req, res) {
    clpController.microAnalise(req, res)
})

router.get("/listarModelosDisponiveis/:idEmpresa", function (req,res){
    clpController.listarModelosDisponiveis(req, res);
});

router.post("/adicionarClp", function(req, res){
    clpController.adicionarClp(req,res);
})

router.put("/atualizarClp/:idClp", function(req, res){
    clpController.atualizarClp(req,res);
})

router.get("/listarMedicoes/:idClp/:idEmpresa", function (req, res){
    clpController.listarMedicoes(req, res);
});

router.put("/salvarMedicoes/:idClp", function (req, res){
    clpController.salvarMedicoes(req, res);
});

router.get("/listarTiposMedicao", function (req, res) {
    clpController.listarTiposMedicao(req, res);
});

router.delete("/deletarClp/:idClp/:idEmpresa", function (req, res){
    clpController.deletarClp(req, res);
});

router.get("/listarLocalizacoes/:idEmpresa", function (req, res){
    clpController.listarLocalizacoes(req, res);
});

router.post("/adicionarLocalizacao/:idEmpresa", function (req, res){
    clpController.adicionarLocalizacao(req, res);
});

router.get("/performance-analise/:idClp/:idEmpresa/:period", function (req, res) {
    clpController.performanceAnalise(req, res)
})

router.get("/predicao-analise/:idClp/:idEmpresa", function (req, res) {
    clpController.predicaoAnalise(req, res)
})

router.get("/predicao-metrica/:idClp/:idEmpresa", function (req, res) {
    clpController.predicaoMetrica(req, res)
})

router.get("/baixarScript/:idClp/:idEmpresa", function (req, res) {
    clpController.baixarScript(req, res);
});

router.get("/baixarRelatorio/:idClp/:idEmpresa", function (req, res) {
    clpController.baixarRelatorio(req, res);
});


router.get("/:idClp", function (req, res) {
    clpController.listarClpPorId(req, res)
})

module.exports = router;
