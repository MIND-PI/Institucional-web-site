var microModeloModel = require("../models/microModeloModel");
var fornecedorService = require("../services/fornecedorService");
var getS3 = require("../services/getS3");

var PERIODOS = ["24h", "7d", "30d"];

function mensagemErro(erro) {
    if (!erro) return "Erro ao processar a requisição.";
    if (typeof erro === "string") return erro;
    return erro.sqlMessage || erro.message || JSON.stringify(erro);
}

function nomeDaEmpresa(empresa) {
    if (!empresa) return "—";
    return empresa.nome_fantasia || empresa.razao_social || "—";
}

function setorDaEmpresa(empresa) {
    if (!empresa) return "—";
    return empresa.setor || "—";
}

// Opções do filtro "Modelo": vêm do banco e só dos modelos da empresa do usuário logado
async function filtros(req, res) {
    var idUsuario = Number(req.params.idUsuario);

    if (!Number.isInteger(idUsuario)) {
        return res.status(400).json({ message: "O id do usuário é inválido!" });
    }

    try {
        var empresa = await fornecedorService.buscarEmpresaFornecedor(idUsuario);

        if (empresa.erro) {
            return res.status(empresa.erro.status).json({ message: empresa.erro.message });
        }

        var modelos = await microModeloModel.listarModelos(empresa.idEmpresa);

        return res.json({ modelos: modelos });
    } catch (erro) {
        console.log(erro);
        return res.status(500).json({ message: mensagemErro(erro) });
    }
}

async function buscarMicroModelo(req, res) {
    var idUsuario = req.params.idUsuario;
    var idModelo = req.params.idModelo;
    var periodo = req.params.periodo;

    // valida antes de montar a chave do S3 e o SQL
    if (!/^\d+$/.test(idUsuario) || !/^\d+$/.test(idModelo) || !PERIODOS.includes(periodo)) {
        return res.status(400).json({ message: "Parâmetros inválidos" });
    }

    try {
        // a empresa vem do usuário logado, nunca de um id que o front mande
        var empresa = await fornecedorService.buscarEmpresaFornecedor(Number(idUsuario));

        if (empresa.erro) {
            return res.status(empresa.erro.status).json({ message: empresa.erro.message });
        }

        // e o modelo precisa ser dessa empresa (senão é outro fornecedor ou não existe)
        var modelo = await microModeloModel.buscarModelo(idModelo, empresa.idEmpresa);

        if (modelo.length == 0) {
            return res.status(404).json({ message: "Modelo não encontrado para esta empresa." });
        }

        var total = await microModeloModel.contarClps(idModelo);
        var chave = `gold/id-empresa-${empresa.idEmpresa}/id-modelo-${idModelo}/dashboard-modelo/${periodo}/ultimo-resultado.json`;
        var dados = await getS3.getObject(chave);

        if (!dados) {
            // modelo existe, mas a ETL ainda não gerou nada para ele
            return res.status(404).json({
                semDados: true,
                modeloNome: modelo[0].nome,
                totalClps: total[0].total
            });
        }

        var ranking = dados.ranking || [];
        var idsClp = ranking.map(function (r) { return r.id_clp; });
        var clps = await microModeloModel.buscarClps(idsClp, idModelo);

        var idsEmpresa = [];
        clps.forEach(function (c) {
            if (idsEmpresa.indexOf(c.empresaId) == -1) idsEmpresa.push(c.empresaId);
        });
        var empresas = await microModeloModel.buscarEmpresas(idsEmpresa);

        dados.ranking = ranking.map(function (r) {
            var clp = clps.find(function (c) { return c.idClp == r.id_clp; });
            var empresaClp = clp ? empresas.find(function (e) { return e.idEmpresa == clp.empresaId; }) : null;
            return Object.assign({}, r, {
                apelido: clp ? clp.nome : "CLP " + r.id_clp,
                cliente: nomeDaEmpresa(empresaClp),
                setor: setorDaEmpresa(empresaClp),
                localizacao: clp ? clp.localizacao : null
            });
        });

        dados.idModelo = modelo[0].idModelo;
        dados.modeloNome = modelo[0].nome;
        dados.totalClps = total[0].total;

        res.json(dados);
    } catch (erro) {
        console.log(erro);
        res.status(500).json({ message: mensagemErro(erro) });
    }
}

module.exports = {
    filtros,
    buscarMicroModelo
};