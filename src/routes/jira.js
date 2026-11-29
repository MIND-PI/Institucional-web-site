var express = require("express");
var router = express.Router();

var jiraController = require("../controllers/jiraController");

router.get("/listar-alertas-clp/:nomeClp/:mac/:periodo",jiraController.listasAlertasClp);
router.get("/:idEmpresa",jiraController.listarChamados);

module.exports = router;