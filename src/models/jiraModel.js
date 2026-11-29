
var database = require("../database/config");

function listarConfiguracoesPorEmpresa(idEmpresa) {
    var empresaId = Number(idEmpresa);

    if (!Number.isInteger(empresaId) || empresaId <= 0) {
        return Promise.reject(
            new Error("Identificador da empresa inválido.")
        );
    }

    var instrucaoSql = `
        SELECT DISTINCT
            cliente.idEmpresa AS idEmpresa,
            cliente.nome_fantasia AS nomeEmpresa,
            configuracao.url_jira AS urlJira,
            configuracao.email_api AS emailApi,
            configuracao.token_api AS tokenApi,
            COALESCE(
                ativacao.chave_projeto_cliente,
                configuracao.chave_projeto
            ) AS chaveProjeto
        FROM ativacao
        INNER JOIN empresa fornecedor
            ON fornecedor.idEmpresa = ativacao.idFornecedor
        INNER JOIN empresa cliente
            ON cliente.idEmpresa = ativacao.idCliente
        INNER JOIN jira_config configuracao
            ON configuracao.empresaId = cliente.idEmpresa
        WHERE
            (
                ativacao.idFornecedor = ${empresaId}
                OR ativacao.idCliente = ${empresaId}
            )
            AND fornecedor.status = 1
            AND cliente.status = 1
            AND ativacao.status = 1
            AND configuracao.status = 1
        ORDER BY cliente.nome_fantasia;
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    listarConfiguracoesPorEmpresa
};
