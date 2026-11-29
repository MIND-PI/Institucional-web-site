var jiraModel = require("../models/jiraModel");
var jiraUrlLegado = process.env.JIRA_URL;
var jiraEmailLegado = process.env.JIRA_EMAIL;
var jiraTokenLegado = process.env.JIRA_API_TOKEN;
var projectKeyLegado = process.env.JIRA_PROJECT_KEY;

function validarConfiguracao(configuracao) {
    if (
        !configuracao.urlJira ||
        !configuracao.emailApi ||
        !configuracao.tokenApi ||
        !configuracao.chaveProjeto
    ) {
        throw new Error(
            `Configuração Jira incompleta para ${configuracao.nomeEmpresa || "uma empresa"}.`
        );
    }

    if (!/^[A-Za-z0-9_-]+$/.test(configuracao.chaveProjeto)) {
        throw new Error(
            `Chave de projeto Jira inválida para ${configuracao.nomeEmpresa || "uma empresa"}.`
        );
    }

    var url;

    try {
        url = new URL(configuracao.urlJira);
    } catch (erro) {
        throw new Error(
            `URL Jira inválida para ${configuracao.nomeEmpresa || "uma empresa"}.`
        );
    }

    if (url.protocol !== "https:" && url.protocol !== "http:") {
        throw new Error(
            `Protocolo da URL Jira inválido para ${configuracao.nomeEmpresa || "uma empresa"}.`
        );
    }

    return url.toString().replace(/\/+$/, "");
}

async function consultarChamadosDaConfiguracao(configuracao) {
    var jiraUrl = validarConfiguracao(configuracao);

    var autenticacao = Buffer
        .from(`${configuracao.emailApi}:${configuracao.tokenApi}`)
        .toString("base64");

    var chamados = [];
    var nextPageToken = null;

    do {
        var corpo = {
            jql: `project = ${configuracao.chaveProjeto} ORDER BY created DESC`,
            maxResults: 100,
            fields: [
                "summary",
                "status",
                "priority",
                "issuetype",
                "created",
                "updated",
                "resolutiondate"
            ]
        };

        if (nextPageToken) {
            corpo.nextPageToken = nextPageToken;
        }

        var resposta = await fetch(`${jiraUrl}/rest/api/3/search/jql`, {
            method: "POST",
            headers: {
                "Authorization": `Basic ${autenticacao}`,
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify(corpo)
        });

        if (!resposta.ok) {
            var erro = await resposta.text();

            throw new Error(
                `Erro Jira (${resposta.status}) para ${configuracao.nomeEmpresa}: ${erro}`
            );
        }

        var dados = await resposta.json();

        chamados = chamados.concat(dados.issues || []);
        nextPageToken = dados.nextPageToken || null;

    } while (nextPageToken);

    return chamados.map(function (chamado) {
        return {
            chave: chamado.key,
            resumo: chamado.fields.summary,
            status: chamado.fields.status?.name,
            prioridade: chamado.fields.priority?.name,
            tipo: chamado.fields.issuetype?.name,
            criadoEm: chamado.fields.created,
            atualizadoEm: chamado.fields.updated,
            resolvidoEm: chamado.fields.resolutiondate,

            empresaId: configuracao.idEmpresa,
            empresaNome: configuracao.nomeEmpresa,
            chaveProjeto: configuracao.chaveProjeto
        };
    });
}


async function consultarJira(idEmpresa) {
    var configuracoes = await jiraModel.listarConfiguracoesPorEmpresa(idEmpresa);

    if (!configuracoes || configuracoes.length === 0) {
        return [];
    }

    var resultados = await Promise.allSettled(
        configuracoes.map(function (configuracao) {
            return consultarChamadosDaConfiguracao(configuracao);
        })
    );

    var chamados = [];
    var quantidadeErros = 0;

    resultados.forEach(function (resultado, indice) {
        if (resultado.status === "fulfilled") {
            chamados = chamados.concat(resultado.value);
        } else {
            quantidadeErros++;

            var nomeEmpresa =
                configuracoes[indice].nomeEmpresa ||
                configuracoes[indice].idEmpresa;

            console.error(
                `Falha ao consultar Jira da empresa ${nomeEmpresa}:`,
                resultado.reason.message
            );
        }
    });

    if (chamados.length === 0 && quantidadeErros > 0) {
        throw new Error(
            "Não foi possível consultar nenhuma das configurações Jira vinculadas à empresa."
        );
    }

    return chamados;
}


async function consultarAlertasClp(periodo, clp, mac) {
    if (
        !jiraUrlLegado ||
        !jiraEmailLegado ||
        !jiraTokenLegado ||
        !projectKeyLegado
    ) {
        throw new Error(
            "As variáveis de ambiente do Jira não foram configuradas."
        );
    }

    if (
        periodo !== "24h" &&
        periodo !== "7d" &&
        periodo !== "30d"
    ) {
        throw new Error(
            'Período inválido. Use "24h", "7d" ou "30d".'
        );
    }

    var autenticacao = Buffer
        .from(`${jiraEmailLegado}:${jiraTokenLegado}`)
        .toString("base64");

    var url = `${jiraUrlLegado.replace(/\/+$/, "")}/rest/api/3/search/jql`;

    var jql = `project = ${projectKeyLegado} AND created >= -${periodo} ORDER BY created DESC`;

    var chamados = [];
    var nextPageToken = null;

    do {
        var corpo = {
            jql: jql,
            maxResults: 100,
            fields: [
                "summary",
                "status",
                "priority",
                "issuetype",
                "created",
                "updated",
                "resolutiondate"
            ]
        };

        if (nextPageToken) {
            corpo.nextPageToken = nextPageToken;
        }

        var resposta = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Basic ${autenticacao}`,
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify(corpo)
        });

        if (!resposta.ok) {
            var erro = await resposta.text();

            throw new Error(`Erro Jira (${resposta.status}): ${erro}`);
        }

        var dados = await resposta.json();

        chamados = chamados.concat(dados.issues || []);

        nextPageToken = dados.nextPageToken || null;

    } while (nextPageToken);

    var clpBusca = clp ? clp.trim().toLowerCase() : null;
    var macBusca = mac ? mac.trim().toLowerCase() : null;

    return chamados
        .filter(function (chamado) {
            var resumo = chamado.fields.summary?.toLowerCase();

            if (!resumo) return false;

            if (clpBusca && !resumo.includes(clpBusca)) {
                return false;
            }

            if (macBusca && !resumo.includes(macBusca)) {
                return false;
            }

            return true;
        })
        .map(function (chamado) {
            return {
                chave: chamado.key,
                resumo: chamado.fields.summary,
                status: chamado.fields.status?.name,
                prioridade: chamado.fields.priority?.name,
                tipo: chamado.fields.issuetype?.name,
                criadoEm: chamado.fields.created,
                atualizadoEm: chamado.fields.updated,
                resolvidoEm: chamado.fields.resolutiondate
            };
        });
}

module.exports = {
    consultarJira,
    consultarAlertasClp
};