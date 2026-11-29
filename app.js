    // var ambiente_processo = 'producao';
    var ambiente_processo = 'desenvolvimento';

    var caminho_env = ambiente_processo === 'producao' ? '.env' : '.env.dev';
    // Acima, temos o uso do operador ternário para definir o caminho do arquivo .env
    // A sintaxe do operador ternário é: condição ? valor_se_verdadeiro : valor_se_falso

    require("dotenv").config({ path: caminho_env });

    var express = require("express");
    var cors = require("cors");
    var path = require("path");
    var PORTA_APP = process.env.APP_PORT;
    var HOST_APP = process.env.APP_HOST;

    var app = express();

var indexRouter = require("./src/routes/index");
var usuarioRouter = require("./src/routes/usuarios");
var emailRouter = require("./src/routes/email");
var equipeRouter = require("./src/routes/equipe");
var modeloRouter = require("./src/routes/modelo");
var clienteRouter = require("./src/routes/cliente");
var macroClp = require("./src/routes/macroClp");
var clpRouter = require("./src/routes/clp");
var jiraRouter = require("./src/routes/jira");
var jiraConfigRouter = require("./src/routes/jiraConfig");
var iaRouter = require("./src/routes/ia");
var jiraFornecedorRouter = require("./src/routes/jiraFornecedor");
var microModeloRouter = require("./src/routes/microModelo");
var comparativoModelosRouter = require("./src/routes/comparativoModelos");

    app.use(express.json());
    app.use(express.urlencoded({ extended: false }));
    app.use(express.static(path.join(__dirname, "public")));

    app.use(cors());

app.use("/", indexRouter);
app.use("/usuarios", usuarioRouter);
app.use("/email", emailRouter);
app.use("/equipe", equipeRouter);
app.use("/modelo", modeloRouter);
app.use("/cliente", clienteRouter);
app.use("/dashboard", macroClp);
app.use("/clp", clpRouter);
app.use("/jira/configuracao", jiraConfigRouter);
app.use("/jira", jiraRouter);
app.use("/jira/fornecedor", jiraFornecedorRouter);
app.use("/ia", iaRouter);

    app.use("/microModelo", microModeloRouter);
    app.use("/comparativo-modelos", comparativoModelosRouter);

    app.listen(PORTA_APP, function () {
        console.log(`
        ##   ##  ######   #####             ####       ##     ######     ##              ##  ##    ####    ######  
        ##   ##  ##       ##  ##            ## ##     ####      ##      ####             ##  ##     ##         ##  
        ##   ##  ##       ##  ##            ##  ##   ##  ##     ##     ##  ##            ##  ##     ##        ##   
        ## # ##  ####     #####    ######   ##  ##   ######     ##     ######   ######   ##  ##     ##       ##    
        #######  ##       ##  ##            ##  ##   ##  ##     ##     ##  ##            ##  ##     ##      ##     
        ### ###  ##       ##  ##            ## ##    ##  ##     ##     ##  ##             ####      ##     ##      
        ##   ##  ######   #####             ####     ##  ##     ##     ##  ##              ##      ####    ######  
        \n\n\n                                                                                                 
        Servidor do seu site já está rodando! Acesse o caminho a seguir para visualizar .: http://${HOST_APP}:${PORTA_APP} :. \n\n
        Você está rodando sua aplicação em ambiente de .:${process.env.AMBIENTE_PROCESSO}:. \n\n
        \tSe .:desenvolvimento:. você está se conectando ao banco local. \n
        \tSe .:producao:. você está se conectando ao banco remoto. \n\n
        \t\tPara alterar o ambiente, comente ou descomente as linhas 1 ou 2 no arquivo 'app.js'\n\n`);
    });
