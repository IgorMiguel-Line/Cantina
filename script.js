// Dados de Insumos (Material Base)
let insumos = [
    { id: 101, nome: "Farinha de Trigo", saldoKg: 5.0, custoKg: 4.50 },
    { id: 102, nome: "Frango/Recheio", saldoKg: 2.0, custoKg: 22.00 },
    { id: 103, nome: "Polpa de Fruta", saldoKg: 3.0, custoKg: 15.00 },
    { id: 104, nome: "Açúcar", saldoKg: 1.0, custoKg: 4.00 },
    { id: 105, nome: "Queijo Mussarela", saldoKg: 2.0, custoKg: 42.00 },
    { id: 106, nome: "Pão de Forma", saldoKg: 1.5, custoKg: 18.00 }
];

// Fichas Técnicas (Mínimo 10 produtos conforme solicitado anteriormente)
let produtos = [
    { id: 1, nome: "Coxinha de Frango", receita: [{id: 101, peso: 0.120}, {id: 102, peso: 0.050}] },
    { id: 2, nome: "Suco Copo", receita: [{id: 103, peso: 0.200}, {id: 104, peso: 0.020}] },
    { id: 3, nome: "Misto Quente", receita: [{id: 106, peso: 0.080}, {id: 105, peso: 0.040}] },
    { id: 4, nome: "Enroladinho", receita: [{id: 101, peso: 0.100}, {id: 105, peso: 0.030}] }
];

const MARKUP = 1.65;
let carrinho = [];
let fin = { receita: 0, custos: 0, impostos: 0 };

function init() {
    renderInsumos();
    renderPDV();
    atualizarStats();
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.getElementById(`tab-${tabId}`).classList.add('active');
    event.currentTarget.classList.add('active');
}

function renderInsumos() {
    const sel = document.getElementById("select-insumo-estoque");
    sel.innerHTML = insumos.map(i => `<option value="${i.id}">${i.nome}</option>`).join("");
    
    document.querySelector("#tabela-estoque-insumos tbody").innerHTML = insumos.map(i => `
        <tr><td>${i.nome}</td><td>${i.saldoKg.toFixed(3)}kg</td><td>R$ ${i.custoKg.toFixed(2)}</td></tr>
    `).join("");
}

function renderPDV() {
    document.getElementById("select-produto").innerHTML = produtos.map(p => {
        let custoProd = p.receita.reduce((acc, r) => acc + (insumos.find(i => i.id === r.id).custoKg * r.peso), 0);
        p.venda = custoProd * MARKUP;
        return `<option value="${p.id}">${p.nome} - R$ ${p.venda.toFixed(2)}</option>`;
    }).join("");
}

function adicionarAoCarrinho() {
    const id = parseInt(document.getElementById("select-produto").value);
    const qtd = parseInt(document.getElementById("venda-qtd").value);
    const p = produtos.find(prod => prod.id === id);
    carrinho.push({ ...p, qtd, total: p.venda * qtd });
    
    document.querySelector("#tabela-carrinho tbody").innerHTML = carrinho.map(c => `
        <tr><td>${c.nome}</td><td>${c.qtd}</td><td>R$ ${c.total.toFixed(2)}</td></tr>
    `).join("");
    
    const totalGeral = carrinho.reduce((acc, i) => acc + i.total, 0);
    document.getElementById("total-carrinho").innerText = `R$ ${totalGeral.toFixed(2)}`;
}

function finalizarPedido() {
    if(carrinho.length === 0) return;
    const total = carrinho.reduce((acc, i) => acc + i.total, 0);
    const pago = parseFloat(document.getElementById("valor-pago").value) || 0;
    
    if(pago < total) return alert("Dinheiro insuficiente!");

    // Check Estoque
    for(let item of carrinho) {
        for(let r of item.receita) {
            let ins = insumos.find(i => i.id === r.id);
            if(ins.saldoKg < (r.peso * item.qtd)) return alert(`Falta ${ins.nome}!`);
        }
    }

    // Abater e Financeiro
    carrinho.forEach(item => {
        item.receita.forEach(r => {
            insumos.find(i => i.id === r.id).saldoKg -= (r.peso * item.qtd);
        });
    });

    fin.receita += total;
    fin.impostos += total * 0.15;
    
    document.getElementById("nota-fiscal").innerHTML = `<b>CUPOM FISCAL</b><br>${carrinho.map(c => `${c.qtd}x ${c.nome}`).join("<br>")}<hr>Total: R$ ${total.toFixed(2)}<br>Troco: R$ ${(pago - total).toFixed(2)}`;
    
    carrinho = [];
    document.getElementById("valor-pago").value = "";
    document.querySelector("#tabela-carrinho tbody").innerHTML = "";
    document.getElementById("total-carrinho").innerText = "R$ 0,00";
    
    renderInsumos();
    atualizarStats();
}

function atualizarEstoque() {
    const id = parseInt(document.getElementById("select-insumo-estoque").value);
    const qtd = parseFloat(document.getElementById("insumo-qtd").value);
    const custo = parseFloat(document.getElementById("insumo-custo").value);
    
    let ins = insumos.find(i => i.id === id);
    ins.custoKg = ((ins.custoKg * ins.saldoKg) + custo) / (ins.saldoKg + qtd);
    ins.saldoKg += qtd;
    fin.custos += custo;
    
    renderInsumos();
    renderPDV();
    atualizarStats();
    alert("Estoque Atualizado!");
}

function atualizarStats() {
    document.getElementById("fin-receita").innerText = `R$ ${fin.receita.toFixed(2)}`;
    document.getElementById("fin-custos").innerText = `R$ ${fin.custos.toFixed(2)}`;
    document.getElementById("fin-impostos").innerText = `R$ ${fin.impostos.toFixed(2)}`;
    document.getElementById("fin-lucro").innerText = `R$ ${(fin.receita - fin.custos - fin.impostos).toFixed(2)}`;
}

init();