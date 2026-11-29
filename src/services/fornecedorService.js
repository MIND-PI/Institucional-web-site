var comparativoModelosModel = require("../models/comparativoModelosModel");

// Descobre a empresa pelo usuário logado (nunca confia em um id de empresa vindo do front)
// e confere se ela é fornecedora. Devolve { idEmpresa } ou { erro: { status, message } }.
// Usado pelas telas do fluxo do fornecedor (comparativo de modelos e micro modelo).
async function buscarEmpresaFornecedor(idUsuario) {
    var usuario = await comparativoModelosModel.buscarUsuarioEmpresa(idUsuario);

    if (usuario.length == 0) {
        return { erro: { status: 404, message: "Usuário não encontrado." } };
    }

    if (String(usuario[0].tipo).toLowerCase() != "fornecedor") {
        return { erro: { status: 403, message: "Apenas fornecedores podem acessar os dashboards de modelo." } };
    }

    return { idEmpresa: usuario[0].empresaId };
}

module.exports = {
    buscarEmpresaFornecedor
};
