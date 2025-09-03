const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function pegarBanco(){
    const banco = fs.readFileSync('mode.json', 'utf8');
    return JSON.parse(banco);
}

function salvarBanco(banco){
    fs.writeFileSync('mode.json', JSON.stringify(banco, null, 2), 'utf8');
}

function menu(){
    console.log("Bem-vindo ao Conversor de Moedas!");
    console.log("1. Listar Moeda");
    console.log("2. Adicionar Moeda");
    console.log("3. Converter Moeda");
    console.log("4. Ver histórico de conversões");
    console.log("5. Sair");

    rl.question("Escolha uma opção: ", (opcao) => {
        switch(opcao) {
            case '1':
                listarMoedas();
                break;
            case '2':
                adicionarMoeda();
                break;
            case '3':
                converterMoeda();
                break;
            case '4':
                verHistorico();
                break;
            case '5':
                console.log("Saindo...");
                rl.close();
                break;
            default:
                console.log("Opção inválida. Tente novamente.");
                menu();
        }
    });
}

function listarMoedas() {
    const banco = pegarBanco();
    console.log("Moedas Disponíveis:");

    banco.moedas.forEach(m => {
        console.log(`${m.codigo} - ${m.nome} (${m.simbolo}) - ${m.valor}`);
    });

    menu();
}

function adicionarMoeda() {
    rl.question("Código da Moeda (ex: USD): ", (codigo) => {
        rl.question("Nome da Moeda (ex: Dólar Americano): ", (nome) => {
            rl.question("Símbolo da Moeda (ex: $): ", (simbolo) => {
                rl.question("Valor em relação ao Real (ex: 6.25): ", (valor) => {
                    const banco = pegarBanco();
                    const valorNum = parseFloat(valor);

                    if(banco.moedas.find(m => m.codigo === codigo)) {
                        console.log("Moeda já existe.");
                        return menu(); 
                    }
                    banco.moedas.push({ codigo, nome, simbolo, valor: valorNum });
                    salvarBanco(banco);
                    console.log("Moeda adicionada com sucesso!");
                    menu();
                });
            });
        });
    })
}

function converterMoeda(){
    rl.question("Qual moeda você deseja converter? (ex: USD): ", (codigo) => {
        rl.question('Para qual moeda (ex: EUR): ', (codigoDestino) => {
            rl.question('Qual valor você deseja converter? ', (valor) => {
                const valorNum = parseFloat(valor);
                const banco = pegarBanco();

                const moedaDe = banco.moedas.find(m => m.codigo === codigo);
                const moedaPara = banco.moedas.find(m => m.codigo === codigoDestino);
                if(!moedaDe || !moedaPara) {
                    console.log("Moeda não encontrada.");
                    return menu();
                }

                const valorConvertido = (valorNum * moedaDe.valor) / moedaPara.valor;
                console.log(`Valor convertido: ${moedaPara.simbolo}${valorConvertido.toFixed(2)} ${moedaPara.codigo}`);

                if (!banco.historico) banco.historico = [];
                banco.historico.push({
                    de: moedaDe.codigo,
                    para: moedaPara.codigo,
                    valorNum: valorNum,
                    convertido: valorConvertido.toFixed(2),
                    data: new Date().toISOString()
                });

                salvarBanco(banco);
                console.log(`Resultado: ${valorConvertido.toFixed(2)} ${moedaPara.simbolo} ${moedaPara.nome} (${moedaPara.codigo})`);
                menu();
            });
        });
    });
}

function verHistorico(){
    const banco = pegarBanco();

    if(!banco.historico || banco.historico.length === 0) {
        console.log("Nenhum histórico de conversão encontrado.");
    }else{
        banco.historico.forEach(h => {
            console.log(`[${h.data}] ${h.de} para ${h.para}: ${h.valorNum} convertido para ${h.convertido}`);
        });
    }
    menu();
}

menu();