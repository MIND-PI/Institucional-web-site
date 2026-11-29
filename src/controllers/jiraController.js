var jiraService = require("../services/jiraService");

async function listarChamados(req, res) {
    var idEmpresa = Number(req.params.idEmpresa);

    if (!Number.isInteger(idEmpresa) || idEmpresa <= 0) {
        return res.status(400).json({
            erro: "Identificador da empresa inválido."
        });
    }

    try {
        var chamados = await jiraService.consultarJira(idEmpresa);

        return res.status(200).json(chamados);

    } catch (erro) {
        console.error("Erro ao consultar Jira:", erro.message);

        return res.status(500).json({
            erro: "Não foi possível consultar os chamados do Jira."
        });
    }
}

async function listasAlertasClp(req, res) {
    var nomeClp = req.params.nomeClp;
    var mac = req.params.mac;
    var periodo = req.params.periodo;

    try {
        var chamados = await jiraService.consultarAlertasClp(
            periodo,
            nomeClp,
            mac
        );

        return res.status(200).json(chamados);

    } catch (erro) {
        console.error("Erro ao consultar alertas Jira:", erro.message);

        return res.status(500).json({
            erro: "Não foi possível consultar os chamados do Jira."
        });
    }
}

module.exports = {
    listarChamados,
    listasAlertasClp
};
