var usuarioModel = require("../models/usuarioModel");
var uploadS3 = require("../services/uploadS3")
const getS3 = require("../services/getS3");

function mensagemErro(erro) {
    if (!erro) return "Erro ao processar a requisição.";
    if (typeof erro === 'string') return erro;
    if (erro.sqlMessage) return erro.sqlMessage;
    if (erro.message) return erro.message;
    return JSON.stringify(erro);
}

async function autenticar(req, res) {

    // Pegando email e senha do server
    var email = req.body.emailServer;
    var senha = req.body.senhaServer;

    // Verificação de undefined
    if (email == undefined) {
        return res.status(400).send("Seu email está undefined!");
    }

    if (senha == undefined) {
        return res.status(400).send("Sua senha está undefined!");
    }

    try {
        // Fazendo autenticação com select pelo banco
        var resultado = await usuarioModel.autenticar(email, senha);

        if (resultado.length == 1) {

            let url_img = null;
            // Verificando se url_img existe, se exister chama função para pegar url do bucket
            if (resultado[0].url_img) {
                url_img = await getS3.getUrlS3(resultado[0].url_img);
            }

            return res.json({
                id: resultado[0].idUsuario,
                nome: resultado[0].nome,
                email: resultado[0].email,
                cargo: resultado[0].cargo,
                imgUrl: url_img,
                codigoativacao: resultado[0].codigoativacao,
                idEmpresa: resultado[0].empresaId,
                tipoEmpresa: resultado[0].tipo
            });

        } else if (resultado.length == 0) {

            return res.status(403).send("Email e/ou senha inválido(s)");

        } else {

            return res.status(403).send(
                "Mais de um usuário com o mesmo login e senha!"
            );
        }

    } catch (erro) {

        console.log(erro);

        return res.status(500).json({
            message: mensagemErro(erro)
        });
    }
}



function cadastrar(req, res) {

    var nome = req.body.nomeServer;
    var email = req.body.emailServer;
    var senha = req.body.senhaServer;
    var codigoAtivacao = req.body.codigoServer;
    var idFornecedor = req.body.idFornecedorServer;

    if (codigoAtivacao == undefined) {
        res.status(400).send("O código de ativação está indefinido!");
    } 
    
    if (idFornecedor !== undefined && !Number.isInteger(idFornecedor)) {
        return res.status(400).send("O id do fornecedor é inválido!");
    }

          usuarioModel.cadastrar(nome, email, senha, codigoAtivacao, idFornecedor)
        .then(function (resultado) {
            if (resultado.affectedRows == 0) {
                return res.status(404).json("Código de ativação inválido!");
            }

            res.json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
    
}

async function atualizarPerfil(req, res) {
    let id = req.params.id;
    let nome = req.body.nomeServer;
    let senha = req.body.senhaServer;
    let imgFile = req.file;
    let imgName = null

    // Verifica se a imagem foi enviada, se foi, chama a função uploadS3 do arquivo /services/uploadS3
    if (imgFile) {
        imgName = await uploadS3(imgFile)
    }


    usuarioModel.atualizarPerfil(id, nome, senha, imgName)
        .then(function (resultadoUpdate) {
            res.status(200).json("Perfil atualizado com sucesso!");
        }).catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });

}

async function buscarUsuarioPeloId(req, res) {
    try {
        let resultado = await usuarioModel.buscarUsuarioPeloId(req.params.id)

        let usuario = resultado[0]

        let imgUrl = null

        // Verifica se a imagem existe, se existe chama função getUrlS3 do arquivo /services/getS3
        if (usuario.url_img) {
            imgUrl = await getS3.getUrlS3(usuario.url_img)
        }

        res.json([{
            idUsuario: usuario.idUsuario,
            nome: usuario.nome,
            email: usuario.email,
            empresaId: usuario.empresaId,
            cargo: usuario.cargo,
            responsavel: usuario.responsavel,
            imgUrl: imgUrl
        }]);

    } catch (err) {

        console.log(err);
        res.status(500).send(err);

    }

    
}

function cadastrarEmpresa(req, res) {

    var nomeFantasia = req.body.nomeFantasiaServer;
    var razaoSocial = req.body.razaoSocialServer;
    var cnpj = req.body.cnpjServer;
    var nome = req.body.nomeServer;
    var email = req.body.emailServer;
    var senha = req.body.senhaServer;

    if (!nomeFantasia || !razaoSocial || !nome || !email || !senha) {
        return res.status(400).send("Preencha todos os campos!");
    }

    if (typeof cnpj !== "string" || cnpj.length !== 14) {
        return res.status(400).send("O CNPJ precisa ter 14 números!");
    }

    usuarioModel.cadastrarEmpresa(nomeFantasia, razaoSocial, cnpj, nome, email, senha)
        .then(function (resultado) {
            res.json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);

            if (erro.code == "ER_DUP_ENTRY") {
                return res.status(409).json("CNPJ ou email já cadastrado");
            }

            res.status(500).json(erro.sqlMessage);
        });
}


async function buscarEmpresaPeloId(req, res) {
    try {
        let resultado = await usuarioModel.buscarEmpresaPeloId(Number(req.params.idEmpresa || req.body.idEmpresa))

        let empresa = resultado[0];
        res.json([{
            idEmpresa: empresa.idEmpresa,
            nomeFantasia: empresa.nome_fantasia
        }]);

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Não foi possível buscar a empresa." });
    }
}

module.exports = {
    autenticar,
    cadastrar,
    atualizarPerfil,
    buscarUsuarioPeloId,
    cadastrarEmpresa,
    buscarEmpresaPeloId
};