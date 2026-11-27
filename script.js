/* =====================================================================
   script.js  ->  o COMPORTAMENTO do site (o que acontece quando clica)

   Organização do arquivo:
     1. Classes (vêm do Diagrama de Classes: Produto, Cardapio, Cliente, Banco)
     2. Dados e variáveis do sistema
     3. Funções auxiliares (salvar, formatar dinheiro, avisos, trocar de tela)
     4. Tela do CLIENTE      (cardápio, comanda, pagamento, comprovante)
     5. LOGIN                (funcionário e dono)
     6. Tela do FUNCIONÁRIO  (aprovar / cancelar pedidos)
     7. Tela do DONO         (estatísticas, estoque e preços)
     8. Atualização entre abas (o funcionário vê o pedido do cliente na hora)
     9. Início do sistema    (ligar os botões às funções)

   Funcionalidades simuladas (casos de uso):
     F1. Visualizar o cardápio, com filtro por categoria
     F2. Escolher / remover produtos da comanda (respeitando o estoque)
     F3. Pagamento com comprovante (o pedido só existe depois de pagar)
     F4. Login e cadastro de funcionários
     F5. Aprovar e cancelar pedidos
     F6. Login do dono (com bloqueio após 3 senhas erradas)
     F7. Estatísticas de compras, pedidos e estoque + alterar preço
     F8. Dono controla os logins da equipe (pode excluir um funcionário)
   ===================================================================== */


/* =====================================================================
   1. CLASSES  (iguais às do Diagrama de Classes)
   ===================================================================== */

// Classe Produto: um item do cardápio
class Produto {
  constructor(id, nome, descricao, preco, categoria, estoque, emoji) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = preco;
    this.categoria = categoria;
    this.estoque = estoque;   // quantidade disponível
    this.emoji = emoji;       // só para enfeitar o cardápio
  }

  // verificarDisponibilidade() : boolean  -> só está disponível se tiver estoque
  verificarDisponibilidade() {
    return this.estoque > 0;
  }

  // alterarPreco(valorAlterado) : void  -> usado pelo dono no painel
  alterarPreco(valorAlterado) {
    this.preco = valorAlterado;
  }
}

// Classe Cardapio: guarda a lista de produtos
class Cardapio {
  constructor(nome) {
    this.nome = nome;
    this.produtos = [];
  }

  // cadastrarProduto(produto) : void
  cadastrarProduto(produto) {
    this.produtos.push(produto);
  }

  // removerProduto(id) : void  -> mantém todos, menos o que tem esse id
  removerProduto(id) {
    this.produtos = this.produtos.filter(p => p.id !== id);
  }

  // listarProdutos() : list<Produto>  -> pode filtrar por categoria
  listarProdutos(categoria = 'Todas') {
    if (categoria === 'Todas') {
      return this.produtos;
    }
    return this.produtos.filter(p => p.categoria === categoria);
  }

  // Lista as categorias sem repetir (Set remove os repetidos)
  listarCategorias() {
    return [...new Set(this.produtos.map(p => p.categoria))];
  }

  // Procura um produto pelo id (função extra, útil para a comanda)
  buscarPorId(id) {
    return this.produtos.find(p => p.id === id);
  }
}

// Classe Cliente: quem está na mesa fazendo o pedido.
// O "carrinho" é a comanda: uma lista de { id, qtd }.
class Cliente {
  constructor() {
    this.nome = '';
    this.mesa = 0;
    this.carrinho = [];
  }

  // Quantas unidades deste produto já estão na comanda
  quantidadeDe(id) {
    const item = this.carrinho.find(i => i.id === id);
    return item ? item.qtd : 0;
  }

  // escolherProduto() : coloca 1 unidade na comanda.
  // Devolve true se deu certo, ou false se não tem estoque suficiente.
  escolherProduto(produto) {
    // Regra de negócio: não pode pedir mais do que existe no estoque
    if (this.quantidadeDe(produto.id) >= produto.estoque) {
      return false;
    }

    const item = this.carrinho.find(i => i.id === produto.id);
    if (item) {
      item.qtd++;                                   // já estava: aumenta
    } else {
      this.carrinho.push({ id: produto.id, qtd: 1 }); // não estava: adiciona
    }
    return true;
  }

  // removerProduto() : tira 1 unidade; se zerar, tira o item da lista
  removerProduto(id) {
    const item = this.carrinho.find(i => i.id === id);
    if (!item) return;
    item.qtd--;
    if (item.qtd === 0) {
      this.carrinho = this.carrinho.filter(i => i.id !== id);
    }
  }

  // Total de itens (soma das quantidades)
  totalDeItens() {
    return this.carrinho.reduce((soma, item) => soma + item.qtd, 0);
  }

  // Soma preço x quantidade de todos os itens
  calcularTotal() {
    return this.carrinho.reduce((soma, item) => {
      return soma + cardapio.buscarPorId(item.id).preco * item.qtd;
    }, 0);
  }

  // Esvazia a comanda depois que o pedido é pago
  limparComanda() {
    this.carrinho = [];
  }
}

// Objeto Banco: simula o banco que gera e confirma o pagamento
const banco = {
  nome: 'Banco Simulado',
  valor: 0,
  formaPagamento: '',
  codigo: '',

  // gerarPagamento(valor) : void
  gerarPagamento(valor, forma) {
    this.valor = valor;
    this.formaPagamento = forma;
    // Código aleatório só para parecer um pagamento de verdade
    this.codigo = Math.random().toString(36).slice(2, 10).toUpperCase();
  },

  // Código "copia e cola" do Pix (de mentira, para a demonstração)
  gerarCodigoPix() {
    return 'PIX-DEMO-' + this.codigo + '-' + this.valor.toFixed(2).replace('.', '');
  },

  // confirmarPagamento() : boolean  -> aqui sempre aprova (é uma simulação)
  confirmarPagamento() {
    return true;
  },

  // gerarComprovante() -> monta o texto do cupom, linha por linha
  gerarComprovante(pedido) {
    const largura = 32; // quantos caracteres cabem numa linha do cupom
    const tracos = '-'.repeat(largura);

    // Coloca o texto da esquerda e o da direita nas pontas da linha
    function linha(esquerda, direita) {
      const espacos = Math.max(1, largura - esquerda.length - direita.length);
      return esquerda + ' '.repeat(espacos) + direita;
    }

    let texto = '';
    texto += '      CARDÁPIO INTERATIVO\n';
    texto += '    comprovante de pagamento\n';
    texto += tracos + '\n';
    texto += linha('Pedido nº ' + pedido.numero, 'Mesa ' + pedido.mesa) + '\n';
    texto += 'Cliente: ' + pedido.cliente + '\n';
    texto += pedido.data + '\n';
    texto += tracos + '\n';
    pedido.itens.forEach(item => {
      const nome = (item.qtd + 'x ' + item.nome).slice(0, 21);
      texto += linha(nome, moeda(item.preco * item.qtd)) + '\n';
    });
    texto += tracos + '\n';
    texto += linha('TOTAL', moeda(pedido.total)) + '\n';
    texto += linha('Pagamento', nomeCurto(pedido.forma)) + '\n';
    texto += linha('Autorização', this.codigo) + '\n';
    texto += tracos + '\n';
    texto += '     Obrigado e bom apetite!\n';
    return texto;
  }
};


/* =====================================================================
   2. DADOS E VARIÁVEIS DO SISTEMA
   ===================================================================== */

const cardapio = new Cardapio('Cardápio Principal');
const cliente = new Cliente();

// localStorage guarda dados no navegador, então os pedidos "sobrevivem"
// quando a página é recarregada e a tela do funcionário enxerga os pedidos do cliente.
let pedidos = lerStorage('pedidos', []);
// Funcionário que já vem cadastrado (é o acesso de teste)
const FUNCIONARIO_PADRAO = { nome: 'Funcionário Padrão', usuario: 'func', senha: '1234' };
let funcionarios = lerStorage('funcionarios', [FUNCIONARIO_PADRAO]);

const DONO = { nome: 'Dono', usuario: 'dono', senha: 'admin' };

// sessionStorage: igual ao localStorage, mas apaga quando a aba é fechada.
// Assim o login continua valendo se a página for recarregada.
let usuarioLogado = lerSessao('usuarioLogado', null); // null = ninguém logado
let ultimoPedido = lerSessao('ultimoPedido', null);   // número do pedido do cliente

let categoriaAtual = 'Todas';      // filtro do cardápio
let filtroPedidos = 'Pendente';    // filtro da tela do funcionário
let telaAtual = 'cliente';

// Controle de segurança do login do dono
let tentativasDono = 0;
let bloqueadoAte = 0;      // horário (em milissegundos) em que o bloqueio acaba
let relogioBloqueio = null;


/* =====================================================================
   3. FUNÇÕES AUXILIARES
   ===================================================================== */

// Lê algo do localStorage (que só guarda texto) e transforma de volta em objeto/lista
function lerStorage(chave, padrao) {
  try {
    const texto = localStorage.getItem(chave);
    return texto ? JSON.parse(texto) : padrao;
  } catch (erro) {
    return padrao; // se o navegador bloquear o localStorage, usa o padrão
  }
}

// Transforma em texto (JSON) e guarda no localStorage
function salvarStorage(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch (erro) {
    console.warn('Não foi possível salvar', chave);
  }
}

// Mesma ideia, mas no sessionStorage (dura só enquanto a aba estiver aberta)
function lerSessao(chave, padrao) {
  try {
    const texto = sessionStorage.getItem(chave);
    return texto ? JSON.parse(texto) : padrao;
  } catch (erro) {
    return padrao;
  }
}

function salvarSessao(chave, valor) {
  try {
    if (valor === null) {
      sessionStorage.removeItem(chave);
    } else {
      sessionStorage.setItem(chave, JSON.stringify(valor));
    }
  } catch (erro) {
    console.warn('Não foi possível salvar a sessão');
  }
}

// Formata número como dinheiro: 12.5 -> "R$ 12,50"
function moeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Evita que alguém digite código HTML num campo e quebre a página
function escapar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// "Cartão de crédito" -> "Crédito" (para caber no cupom e no gráfico)
function nomeCurto(forma) {
  const nomes = { 'Pix': 'Pix', 'Cartão de crédito': 'Crédito', 'Cartão de débito': 'Débito' };
  return nomes[forma] || forma;
}

// "1 item" ou "3 itens"
function plural(qtd, singular, pluralTexto) {
  return qtd + ' ' + (qtd === 1 ? singular : pluralTexto);
}

// Mostra uma mensagem em um parágrafo (verde se sucesso, vermelho se erro)
function mostrarMensagem(idElemento, texto, sucesso = false) {
  const el = document.getElementById(idElemento);
  el.textContent = texto;
  el.classList.toggle('sucesso', sucesso);
}

// Marca (ou desmarca) um campo como errado, para o CSS pintar a borda
function marcarErro(idCampo, temErro) {
  const campo = document.getElementById(idCampo);
  if (temErro) {
    campo.setAttribute('aria-invalid', 'true');
  } else {
    campo.removeAttribute('aria-invalid');
  }
}

// Aviso rápido no rodapé da tela, que some sozinho depois de 3 segundos
function avisar(texto, tipo = '') {
  const area = document.getElementById('avisos');
  area.innerHTML = ''; // tira o aviso anterior, para não empilhar
  const aviso = document.createElement('div');
  aviso.className = 'aviso ' + tipo;
  aviso.textContent = texto;
  area.appendChild(aviso);
  setTimeout(() => aviso.remove(), 3000);
}

// Caixa de confirmação do próprio site (substitui o confirm() do navegador).
// Quando a pessoa clica no botão de confirmar, a função aoConfirmar é chamada.
function confirmar(titulo, texto, textoSim, textoNao, aoConfirmar) {
  const dialogo = document.getElementById('dialogo');
  document.getElementById('dialogo-titulo').textContent = titulo;
  document.getElementById('dialogo-texto').textContent = texto;
  document.getElementById('dialogo-sim').textContent = textoSim;
  document.getElementById('dialogo-nao').textContent = textoNao;

  dialogo.returnValue = '';
  // onclose roda quando a janela fecha; returnValue é o "value" do botão clicado
  dialogo.onclose = () => {
    if (dialogo.returnValue === 'sim') {
      aoConfirmar();
    }
  };
  dialogo.showModal();
  document.getElementById('dialogo-nao').focus(); // foco na opção segura
}

// Cria os produtos do cardápio (e aplica o estoque e o preço salvos, se existirem)
function carregarProdutos() {
  const salvos = lerStorage('produtos', {});

  const dados = [
    // id, nome, descrição, preço, categoria, estoque, emoji
    [1, 'X-Burger',             'Pão, hambúrguer e queijo',       18.0, 'Lanches',    10, '🍔'],
    [2, 'X-Salada',             'Hambúrguer, queijo e salada',    21.0, 'Lanches',     8, '🥪'],
    [3, 'Hot Dog',              'Salsicha, purê e batata palha',  14.0, 'Lanches',     6, '🌭'],
    [4, 'Filé à Parmegiana',    'Filé, molho e queijo com arroz', 38.0, 'Pratos',      5, '🍽️'],
    [5, 'Macarrão à Bolonhesa', 'Macarrão com molho de carne',    29.0, 'Pratos',      4, '🍝'],
    [6, 'Suco de Laranja',      'Copo de 400 ml',                  9.0, 'Bebidas',    12, '🍊'],
    [7, 'Refrigerante',         'Lata de 350 ml',                  7.0, 'Bebidas',    15, '🥤'],
    [8, 'Pudim',                'Fatia de pudim de leite',        12.0, 'Sobremesas',  3, '🍮'],
    [9, 'Sorvete',              'Duas bolas à escolha',           10.0, 'Sobremesas',  0, '🍨']  // sem estoque de propósito
  ];

  dados.forEach(d => {
    const produto = new Produto(d[0], d[1], d[2], d[3], d[4], d[5], d[6]);
    // Se já existe estoque/preço salvo para este produto, usa ele
    const salvo = salvos[produto.id];
    if (salvo) {
      produto.estoque = salvo.estoque;
      produto.alterarPreco(salvo.preco);
    }
    cardapio.cadastrarProduto(produto);
  });
}

// Guarda no navegador o estoque e o preço atuais de cada produto
function salvarProdutos() {
  const mapa = {};
  cardapio.produtos.forEach(p => {
    mapa[p.id] = { estoque: p.estoque, preco: p.preco };
  });
  salvarStorage('produtos', mapa);
}

// Relê estoque e preços salvos (usado quando outra aba muda os dados)
function recarregarProdutos() {
  const salvos = lerStorage('produtos', {});
  cardapio.produtos.forEach(p => {
    if (salvos[p.id]) {
      p.estoque = salvos[p.id].estoque;
      p.preco = salvos[p.id].preco;
    }
  });
}

// Mostra uma tela e esconde as outras
function mostrarTela(nome) {
  telaAtual = nome;

  // 1) esconde todas as telas e mostra só a que foi pedida
  document.querySelectorAll('.tela').forEach(t => t.classList.add('oculto'));
  const tela = document.getElementById('tela-' + nome);
  tela.classList.remove('oculto');

  // 2) destaca o botão certo do menu
  let menu = nome;
  if (nome === 'pagamento' || nome === 'comprovante') menu = 'cliente';
  if (nome === 'login-funcionario') menu = 'funcionario';
  if (nome === 'login-dono') menu = 'dono';

  document.querySelectorAll('.perfil-btn').forEach(botao => {
    const ativo = botao.dataset.tela === menu;
    botao.classList.toggle('ativo', ativo);
    if (ativo) {
      botao.setAttribute('aria-current', 'page');
    } else {
      botao.removeAttribute('aria-current');
    }
    // tira o cadeado da área em que a pessoa já está logada
    botao.classList.toggle('liberado', usuarioLogado !== null && usuarioLogado.perfil === botao.dataset.tela);
  });

  // 3) mostra quem está logado e o botão "Sair"
  document.getElementById('sessao').classList.toggle('oculto', usuarioLogado === null);
  if (usuarioLogado) {
    document.getElementById('sessao-nome').textContent = 'Olá, ' + usuarioLogado.nome.split(' ')[0];
  }

  // 4) atualiza os dados da tela que abriu
  if (nome === 'cliente') exibirCardapio();
  if (nome === 'funcionario') renderPedidos();
  if (nome === 'dono') renderDono();
  if (nome === 'comprovante') renderStatusCliente();

  fecharComanda();

  // 5) volta ao topo e leva o foco ao título (ajuda quem usa leitor de tela)
  window.scrollTo(0, 0);
  const titulo = tela.querySelector('.titulo-tela');
  if (titulo) titulo.focus({ preventScroll: true });
}

// Abre a área do funcionário ou do dono (pede login se precisar)
function abrirArea(perfil) {
  // Regra de negócio: cada perfil só acessa a própria área
  if (usuarioLogado && usuarioLogado.perfil === perfil) {
    mostrarTela(perfil);
  } else {
    mostrarTela('login-' + perfil);
  }
}


/* =====================================================================
   4. TELA DO CLIENTE
   ===================================================================== */

// ---------- F1: visualizar o cardápio ----------

// Cria os botões de categoria (Todas, Lanches, Pratos...)
function preencherFiltro() {
  const categorias = ['Todas', ...cardapio.listarCategorias()];
  document.getElementById('filtro-categorias').innerHTML = categorias.map(cat => `
    <button type="button" class="chip" data-categoria="${cat}" aria-pressed="${cat === categoriaAtual}">${cat}</button>
  `).join('');
}

// Monta o botão de cada prato: "Adicionar", o controle [− 2 +] ou "Esgotado"
function controleDoPrato(p) {
  const qtd = cliente.quantidadeDe(p.id);

  if (!p.verificarDisponibilidade()) {
    return `<button type="button" class="btn-adicionar" disabled>Esgotado</button>`;
  }
  if (qtd === 0) {
    return `<button type="button" class="btn-adicionar" data-acao="adicionar" data-id="${p.id}"
              aria-label="Adicionar ${p.nome}">Adicionar</button>`;
  }
  return `
    <div class="quantidade" role="group" aria-label="Quantidade de ${p.nome}">
      <button type="button" data-acao="diminuir" data-id="${p.id}" aria-label="Tirar um ${p.nome}">−</button>
      <output aria-live="polite">${qtd}</output>
      <button type="button" data-acao="adicionar" data-id="${p.id}" aria-label="Pôr mais um ${p.nome}"
        ${qtd >= p.estoque ? 'disabled' : ''}>+</button>
    </div>`;
}

// Monta o HTML de um prato
function htmlDoPrato(p) {
  const disponivel = p.verificarDisponibilidade();

  // Avisos de estoque para o cliente
  let aviso = '';
  if (!disponivel) {
    aviso = '<span class="prato-aviso">Esgotado hoje</span>';
  } else if (p.estoque <= 3) {
    aviso = `<span class="prato-aviso">Últimas ${plural(p.estoque, 'unidade', 'unidades')}</span>`;
  }

  return `
    <li class="prato ${disponivel ? '' : 'esgotado'}">
      <span class="prato-emoji" aria-hidden="true">${p.emoji}</span>
      <div class="prato-info">
        <div class="prato-linha">
          <h3 class="prato-nome">${p.nome}</h3>
          <span class="pontilhado" aria-hidden="true"></span>
          <span class="prato-preco">${moeda(p.preco)}</span>
        </div>
        <p class="prato-desc">${p.descricao}</p>
        ${aviso}
      </div>
      <div class="prato-acao">${controleDoPrato(p)}</div>
    </li>`;
}

// exibirCardapio() : desenha o cardápio separado por categoria
function exibirCardapio() {
  const categorias = categoriaAtual === 'Todas' ? cardapio.listarCategorias() : [categoriaAtual];

  // Para cada categoria, um título + a lista de pratos dela
  const html = categorias.map(cat => `
    <section class="secao-cardapio" aria-label="${cat}">
      <h2>${cat}</h2>
      <ul class="pratos">
        ${cardapio.listarProdutos(cat).map(htmlDoPrato).join('')}
      </ul>
    </section>`).join('');

  document.getElementById('lista-produtos').innerHTML = html;
}

// Troca a categoria quando clica num chip
function escolherCategoria(categoria) {
  categoriaAtual = categoria;
  document.querySelectorAll('#filtro-categorias .chip').forEach(chip => {
    chip.setAttribute('aria-pressed', chip.dataset.categoria === categoria);
  });
  exibirCardapio();
}

// ---------- F2: comanda (carrinho) ----------

function adicionarAoCarrinho(id) {
  const produto = cardapio.buscarPorId(id);

  if (!cliente.escolherProduto(produto)) {
    avisar('Só temos ' + plural(produto.estoque, 'unidade', 'unidades') + ' de ' + produto.nome + '.', 'erro');
    return;
  }

  // Na primeira unidade, confirma com um aviso
  if (cliente.quantidadeDe(id) === 1) {
    avisar(produto.nome + ' entrou na comanda.');
  }
  mostrarMensagem('msg-cliente', '');
  atualizarCliente();
}

function removerDoCarrinho(id) {
  cliente.removerProduto(id);
  atualizarCliente();
}

// Redesenha o cardápio e a comanda juntos (os dois mostram as quantidades)
function atualizarCliente() {
  exibirCardapio();
  renderCarrinho();
}

// Desenha a comanda na tela
function renderCarrinho() {
  const ul = document.getElementById('lista-carrinho');

  if (cliente.carrinho.length === 0) {
    ul.innerHTML = `
      <li class="vazio">
        <strong>Sua comanda está vazia</strong>
        Toque em Adicionar em um prato do cardápio para começar o pedido.
      </li>`;
  } else {
    ul.innerHTML = cliente.carrinho.map(item => {
      const p = cardapio.buscarPorId(item.id);
      return `
        <li>
          <span class="item-nome">${item.qtd}x ${p.nome}</span>
          <span class="item-preco">${moeda(p.preco * item.qtd)}</span>
          <span class="item-unitario">${moeda(p.preco)} cada</span>
          <div class="quantidade quantidade-mini" role="group" aria-label="Quantidade de ${p.nome}">
            <button type="button" data-acao="diminuir" data-id="${p.id}" aria-label="Tirar um ${p.nome}">−</button>
            <output>${item.qtd}</output>
            <button type="button" data-acao="adicionar" data-id="${p.id}" aria-label="Pôr mais um ${p.nome}"
              ${item.qtd >= p.estoque ? 'disabled' : ''}>+</button>
          </div>
        </li>`;
    }).join('');
  }

  const total = moeda(cliente.calcularTotal());
  document.getElementById('total-carrinho').textContent = total;

  // Barra do celular
  document.getElementById('barra-qtd').textContent = cliente.totalDeItens();
  document.getElementById('barra-total').textContent = total;
}

// Depois de redesenhar, devolve o foco ao botão que foi clicado
// (sem isso, quem usa o teclado "perde" o lugar onde estava)
function devolverFoco(areaId, id, acao) {
  const area = document.getElementById(areaId);
  const botao = area.querySelector(`[data-acao="${acao}"][data-id="${id}"]:not(:disabled)`)
             || area.querySelector(`[data-id="${id}"]:not(:disabled)`);
  if (botao) botao.focus();
}

// Abre e fecha a comanda no celular
function abrirComanda() {
  document.body.classList.add('comanda-aberta');
  document.getElementById('barra-comanda').setAttribute('aria-expanded', 'true');
  document.getElementById('btn-fechar-comanda').focus();
}

function fecharComanda() {
  if (!document.body.classList.contains('comanda-aberta')) return;
  document.body.classList.remove('comanda-aberta');
  document.getElementById('barra-comanda').setAttribute('aria-expanded', 'false');
}

// ---------- F3: pagamento ----------

// Valida os dados e abre a tela de pagamento
function irParaPagamento(evento) {
  evento.preventDefault(); // impede o formulário de recarregar a página

  const nome = document.getElementById('nome-cliente').value.trim();
  const mesa = Number(document.getElementById('mesa-cliente').value);

  marcarErro('nome-cliente', false);
  marcarErro('mesa-cliente', false);

  if (cliente.carrinho.length === 0) {
    mostrarMensagem('msg-cliente', 'Adicione pelo menos um prato à comanda.');
    return;
  }
  if (nome === '') {
    mostrarMensagem('msg-cliente', 'Digite seu nome para a equipe saber de quem é o pedido.');
    marcarErro('nome-cliente', true);
    document.getElementById('nome-cliente').focus();
    return;
  }
  if (!Number.isInteger(mesa) || mesa < 1 || mesa > 50) {
    mostrarMensagem('msg-cliente', 'Digite o número da sua mesa (de 1 a 50).');
    marcarErro('mesa-cliente', true);
    document.getElementById('mesa-cliente').focus();
    return;
  }

  cliente.nome = nome;
  cliente.mesa = mesa;
  mostrarMensagem('msg-cliente', '');

  // Monta o resumo na tela de pagamento
  document.getElementById('resumo-cliente').textContent = cliente.nome + ', mesa ' + cliente.mesa;
  document.getElementById('resumo-pagamento').innerHTML = cliente.carrinho.map(item => {
    const p = cardapio.buscarPorId(item.id);
    return `<li><span>${item.qtd}x ${p.nome}</span><span>${moeda(p.preco * item.qtd)}</span></li>`;
  }).join('');
  document.getElementById('total-pagamento').textContent = moeda(cliente.calcularTotal());
  document.getElementById('mesa-maquininha').textContent = 'mesa ' + cliente.mesa;

  // Gera um pagamento novo (código do Pix, QR code) e deixa o botão pronto
  banco.gerarPagamento(cliente.calcularTotal(), formaEscolhida());
  document.getElementById('codigo-pix').textContent = banco.gerarCodigoPix();
  desenharQrCode();
  atualizarFormaPagamento();
  mostrarMensagem('msg-pagamento', '');

  mostrarTela('pagamento');
}

// Qual rádio de forma de pagamento está marcado
function formaEscolhida() {
  return document.querySelector('input[name="forma"]:checked').value;
}

// Mostra os detalhes do Pix ou da maquininha, conforme a escolha
function atualizarFormaPagamento() {
  const ehPix = formaEscolhida() === 'Pix';
  document.getElementById('detalhe-pix').classList.toggle('oculto', !ehPix);
  document.getElementById('detalhe-cartao').classList.toggle('oculto', ehPix);

  const botao = document.getElementById('btn-pagar');
  botao.disabled = false;
  botao.textContent = 'Confirmar pagamento de ' + moeda(cliente.calcularTotal());
}

// Desenha um QR code de mentira: quadradinhos sorteados + os 3 cantos de um QR real
function desenharQrCode() {
  const tamanho = 25;
  let html = '';

  // Diz se a casa (linha, coluna) faz parte de um dos 3 quadrados dos cantos
  function ehCanto(l, c) {
    const cantos = [[0, 0], [0, tamanho - 7], [tamanho - 7, 0]];
    for (const [cl, cc] of cantos) {
      const dl = l - cl;
      const dc = c - cc;
      if (dl >= 0 && dl < 7 && dc >= 0 && dc < 7) {
        // borda do quadrado OU miolo 3x3 = preto
        const borda = dl === 0 || dl === 6 || dc === 0 || dc === 6;
        const miolo = dl >= 2 && dl <= 4 && dc >= 2 && dc <= 4;
        return { dentro: true, preto: borda || miolo };
      }
    }
    return { dentro: false, preto: false };
  }

  for (let l = 0; l < tamanho; l++) {
    for (let c = 0; c < tamanho; c++) {
      const canto = ehCanto(l, c);
      const preto = canto.dentro ? canto.preto : Math.random() < 0.45;
      html += preto ? '<i class="on"></i>' : '<i></i>';
    }
  }
  document.getElementById('qr-pix').innerHTML = html;
}

// Copia o código do Pix para a área de transferência
function copiarCodigoPix() {
  const codigo = document.getElementById('codigo-pix').textContent;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(codigo)
      .then(() => avisar('Código Pix copiado.'))
      .catch(() => avisar('Não deu para copiar. Selecione o código e copie manualmente.', 'erro'));
  } else {
    avisar('Não deu para copiar. Selecione o código e copie manualmente.', 'erro');
  }
}

// Confere se ainda tem estoque (outra mesa pode ter comprado enquanto isso)
function conferirEstoque() {
  recarregarProdutos();
  for (const item of cliente.carrinho) {
    const p = cardapio.buscarPorId(item.id);
    if (item.qtd > p.estoque) {
      return p; // devolve o produto que faltou
    }
  }
  return null; // está tudo certo
}

// efetuarPagamento(): só DEPOIS de confirmado o pedido é criado (regra de negócio)
function pagar(evento) {
  evento.preventDefault();

  const faltou = conferirEstoque();
  if (faltou) {
    mostrarMensagem('msg-pagamento', 'Acabou o estoque de ' + faltou.nome + ' enquanto você pagava. Volte à comanda e ajuste o pedido.');
    return;
  }

  const forma = formaEscolhida();
  const total = cliente.calcularTotal();
  banco.gerarPagamento(total, forma);

  // Desativa o botão para não pagar duas vezes e mostra a bolinha girando
  const botao = document.getElementById('btn-pagar');
  botao.disabled = true;
  botao.innerHTML = '<span class="carregando" aria-hidden="true"></span> Processando pagamento…';
  mostrarMensagem('msg-pagamento', '');

  // setTimeout espera 1,5 segundo antes de rodar a função (simula o tempo do banco)
  setTimeout(() => {
    if (!banco.confirmarPagamento()) {
      mostrarMensagem('msg-pagamento', 'O banco recusou o pagamento. Tente outra forma de pagamento.');
      atualizarFormaPagamento();
      return;
    }

    const pedido = realizarPedido(forma, total);

    // Mostra o comprovante
    document.getElementById('comprovante').textContent = banco.gerarComprovante(pedido);
    ultimoPedido = pedido.numero;
    salvarSessao('ultimoPedido', ultimoPedido);

    // Limpa a comanda (o nome e a mesa continuam preenchidos para o próximo pedido)
    cliente.limparComanda();
    renderCarrinho();

    mostrarTela('comprovante');
  }, 1500);
}

// realizarPedido(): cria o pedido, tira os itens do estoque e salva tudo
function realizarPedido(forma, total) {
  const pedido = {
    numero: pedidos.length + 1,
    cliente: cliente.nome,
    mesa: cliente.mesa,
    itens: cliente.carrinho.map(item => {
      const p = cardapio.buscarPorId(item.id);
      return { id: p.id, nome: p.nome, preco: p.preco, qtd: item.qtd };
    }),
    total: total,
    forma: forma,
    status: 'Pendente',
    data: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
    criadoEm: Date.now()
  };

  // Tira do estoque o que foi comprado
  pedido.itens.forEach(item => {
    cardapio.buscarPorId(item.id).estoque -= item.qtd;
  });
  salvarProdutos();

  pedidos.push(pedido);
  salvarStorage('pedidos', pedidos);
  return pedido;
}

// Mostra o status do último pedido (muda quando o funcionário aprova ou cancela)
function renderStatusCliente() {
  const pedido = pedidos.find(p => p.numero === ultimoPedido);
  if (!pedido) return;

  const textos = {
    Pendente: 'Aguardando aprovação',
    Aprovado: 'Aprovado, em preparo',
    Cancelado: 'Cancelado pela equipe'
  };
  const el = document.getElementById('status-cliente');
  el.textContent = textos[pedido.status];
  el.className = 'status status-' + pedido.status.toLowerCase();
}


/* =====================================================================
   5. LOGIN DO FUNCIONÁRIO E DO DONO  (F4 e F6)
   ===================================================================== */

// Faz o login: guarda quem entrou e abre a área dele.
// O "usuario" é guardado para saber se o login ainda existe (o dono pode excluir).
function fazerLogin(perfil, nome, usuario) {
  usuarioLogado = { perfil: perfil, nome: nome, usuario: usuario };
  salvarSessao('usuarioLogado', usuarioLogado);
  mostrarTela(perfil);
  avisar('Bem-vindo, ' + nome.split(' ')[0] + '.');
}

function sair() {
  usuarioLogado = null;
  salvarSessao('usuarioLogado', null);
  mostrarTela('cliente');
  avisar('Você saiu da conta.');
}

// ---------- F4: funcionário ----------

function entrarFuncionario(evento) {
  evento.preventDefault();

  const usuario = document.getElementById('func-usuario').value.trim();
  const senha = document.getElementById('func-senha').value;

  if (usuario === '' || senha === '') {
    mostrarMensagem('msg-login-func', 'Preencha o usuário e a senha.');
    return;
  }

  // find() procura na lista o funcionário com esse usuário e senha
  const func = funcionarios.find(f => f.usuario === usuario && f.senha === senha);
  if (!func) {
    mostrarMensagem('msg-login-func', 'Usuário ou senha incorretos. Confira e tente de novo.');
    document.getElementById('func-senha').select();
    return;
  }

  mostrarMensagem('msg-login-func', '');
  document.getElementById('form-login-func').reset();
  fazerLogin('funcionario', func.nome, func.usuario);
}

function cadastrarFuncionario(evento) {
  evento.preventDefault();

  const nome = document.getElementById('cad-nome').value.trim();
  const usuario = document.getElementById('cad-usuario').value.trim().toLowerCase();
  const senha = document.getElementById('cad-senha').value;

  ['cad-nome', 'cad-usuario', 'cad-senha'].forEach(id => marcarErro(id, false));

  // Validações, uma de cada vez, com a mensagem dizendo como corrigir
  if (nome.length < 3) {
    mostrarMensagem('msg-cadastro', 'Digite o nome do funcionário (pelo menos 3 letras).');
    marcarErro('cad-nome', true);
    return;
  }
  if (usuario === '' || usuario.includes(' ')) {
    mostrarMensagem('msg-cadastro', 'Escolha um usuário sem espaços. Ex.: joao.silva');
    marcarErro('cad-usuario', true);
    return;
  }
  // Não permite dois funcionários com o mesmo usuário
  if (funcionarios.some(f => f.usuario === usuario) || usuario === DONO.usuario) {
    mostrarMensagem('msg-cadastro', 'O usuário "' + usuario + '" já existe. Escolha outro.');
    marcarErro('cad-usuario', true);
    return;
  }
  if (senha.length < 4) {
    mostrarMensagem('msg-cadastro', 'A senha precisa ter pelo menos 4 caracteres.');
    marcarErro('cad-senha', true);
    return;
  }

  funcionarios.push({ nome: nome, usuario: usuario, senha: senha });
  salvarStorage('funcionarios', funcionarios);

  // Volta para a aba "Entrar" já com o usuário preenchido
  document.getElementById('form-cadastro').reset();
  mostrarMensagem('msg-cadastro', '');
  trocarAba('entrar');
  document.getElementById('func-usuario').value = usuario;
  document.getElementById('func-senha').focus();
  mostrarMensagem('msg-login-func', 'Funcionário cadastrado. Agora digite a senha para entrar.', true);
}

// Troca entre as abas "Entrar" e "Cadastrar funcionário"
function trocarAba(qual) {
  const entrar = qual === 'entrar';
  const abaEntrar = document.getElementById('aba-entrar');
  const abaCadastrar = document.getElementById('aba-cadastrar');

  abaEntrar.setAttribute('aria-selected', entrar);
  abaCadastrar.setAttribute('aria-selected', !entrar);
  abaEntrar.tabIndex = entrar ? 0 : -1;
  abaCadastrar.tabIndex = entrar ? -1 : 0;

  document.getElementById('painel-entrar').hidden = !entrar;
  document.getElementById('painel-cadastrar').hidden = entrar;
}

// ---------- F6: dono / administrador ----------

function entrarDono(evento) {
  evento.preventDefault();

  // Se ainda está bloqueado, não deixa tentar
  if (Date.now() < bloqueadoAte) return;

  const usuario = document.getElementById('dono-usuario').value.trim();
  const senha = document.getElementById('dono-senha').value;

  if (usuario === '' || senha === '') {
    mostrarMensagem('msg-login-dono', 'Preencha o usuário e a senha.');
    return;
  }

  if (usuario === DONO.usuario && senha === DONO.senha) {
    tentativasDono = 0;
    mostrarMensagem('msg-login-dono', '');
    document.getElementById('form-login-dono').reset();
    fazerLogin('dono', DONO.nome, DONO.usuario);
    return;
  }

  // Senha errada: conta a tentativa
  tentativasDono++;
  const restantes = 3 - tentativasDono;

  if (restantes > 0) {
    mostrarMensagem('msg-login-dono', 'Usuário ou senha incorretos. Você tem mais ' + plural(restantes, 'tentativa', 'tentativas') + '.');
    document.getElementById('dono-senha').select();
  } else {
    bloquearLoginDono();
  }
}

// Bloqueia o login do dono por 30 segundos, com contagem regressiva
function bloquearLoginDono() {
  bloqueadoAte = Date.now() + 30000;
  const botao = document.getElementById('btn-entrar-dono');
  botao.disabled = true;

  // setInterval repete a função a cada 1 segundo (1000 ms)
  clearInterval(relogioBloqueio);
  relogioBloqueio = setInterval(() => {
    const segundos = Math.ceil((bloqueadoAte - Date.now()) / 1000);

    if (segundos <= 0) {
      clearInterval(relogioBloqueio); // para de repetir
      tentativasDono = 0;
      botao.disabled = false;
      mostrarMensagem('msg-login-dono', 'Você já pode tentar de novo.', true);
      return;
    }
    mostrarMensagem('msg-login-dono', '3 senhas erradas. Por segurança, aguarde ' + segundos + ' s para tentar de novo.');
  }, 1000);

  mostrarMensagem('msg-login-dono', '3 senhas erradas. Por segurança, aguarde 30 s para tentar de novo.');
}

// Botão "Mostrar / Ocultar" senha
function alternarSenha(botao) {
  const campo = document.getElementById(botao.dataset.alvo);
  const mostrar = campo.type === 'password';
  campo.type = mostrar ? 'text' : 'password';
  botao.textContent = mostrar ? 'Ocultar' : 'Mostrar';
  botao.setAttribute('aria-pressed', mostrar);
}

// Botão "Preencher": coloca o acesso de teste nos campos (ajuda na apresentação)
function preencherTeste(perfil) {
  if (perfil === 'dono') {
    document.getElementById('dono-usuario').value = DONO.usuario;
    document.getElementById('dono-senha').value = DONO.senha;
    document.getElementById('btn-entrar-dono').focus();
  } else {
    document.getElementById('func-usuario').value = 'func';
    document.getElementById('func-senha').value = '1234';
    document.querySelector('#form-login-func button[type="submit"]').focus();
  }
}


/* =====================================================================
   6. TELA DO FUNCIONÁRIO  (F5)
   ===================================================================== */

// Diz há quanto tempo o pedido foi feito: "agora", "há 5 min", "há 2 h"
function tempoDesde(momento) {
  const minutos = Math.floor((Date.now() - momento) / 60000);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return 'há ' + minutos + ' min';
  return 'há ' + Math.floor(minutos / 60) + ' h';
}

// visualizarOrdemPedido() : mostra os pedidos do filtro escolhido, do mais novo para o mais antigo
function renderPedidos() {
  // Atualiza os números dos filtros
  document.querySelectorAll('[data-conta]').forEach(span => {
    const status = span.dataset.conta;
    span.textContent = status === 'Todos'
      ? pedidos.length
      : pedidos.filter(p => p.status === status).length;
  });

  const lista = filtroPedidos === 'Todos'
    ? pedidos
    : pedidos.filter(p => p.status === filtroPedidos);

  const area = document.getElementById('lista-pedidos');

  if (lista.length === 0) {
    const vazios = {
      Pendente: ['Nenhum pedido esperando', 'Assim que um cliente pagar, o pedido aparece aqui.'],
      Aprovado: ['Nenhum pedido aprovado ainda', 'Aprove um pedido pendente para ele aparecer aqui.'],
      Cancelado: ['Nenhum pedido cancelado', 'Pedidos cancelados aparecem aqui.'],
      Todos: ['Nenhum pedido hoje', 'Os pedidos aparecem aqui assim que os clientes pagam.']
    };
    const [titulo, texto] = vazios[filtroPedidos];
    area.innerHTML = `<p class="lista-vazia"><strong>${titulo}</strong>${texto}</p>`;
    return;
  }

  // [...lista] faz uma cópia, para o reverse() não bagunçar a lista original
  area.innerHTML = [...lista].reverse().map(p => {
    const itens = p.itens.map(i => `<li><b>${i.qtd}x</b> ${i.nome}</li>`).join('');

    // Só dá para aprovar/cancelar pedidos que ainda estão pendentes
    let botoes = '';
    if (p.status === 'Pendente') {
      botoes = `
        <div class="botoes">
          <button type="button" class="btn btn-ok" data-acao="aprovar" data-numero="${p.numero}">Aprovar</button>
          <button type="button" class="btn btn-perigo-contorno" data-acao="cancelar" data-numero="${p.numero}">Cancelar</button>
        </div>`;
    }

    return `
      <article class="ticket ${p.status.toLowerCase()}" aria-label="Pedido ${p.numero}, mesa ${p.mesa}">
        <div class="ticket-topo">
          <div class="ticket-mesa"><span>Mesa</span><strong>${p.mesa}</strong></div>
          <div>
            <h3>Pedido nº ${p.numero}</h3>
            <p class="ticket-quem">${escapar(p.cliente)}, ${tempoDesde(p.criadoEm)}</p>
          </div>
          <span class="status status-${p.status.toLowerCase()}">${p.status}</span>
        </div>
        <ul>${itens}</ul>
        <div class="ticket-total">
          <strong>${moeda(p.total)}</strong>
          <span>Pago com ${p.forma}</span>
        </div>
        ${botoes}
      </article>`;
  }).join('');
}

// Troca o filtro (Pendentes, Aprovados...)
function escolherFiltroPedidos(filtro) {
  filtroPedidos = filtro;
  document.querySelectorAll('#filtros-pedidos .chip').forEach(chip => {
    chip.setAttribute('aria-pressed', chip.dataset.filtro === filtro);
  });
  renderPedidos();
}

// aprovarPedido() : boolean
function aprovarPedido(numero) {
  const pedido = pedidos.find(p => p.numero === numero);
  if (!pedido || pedido.status !== 'Pendente') return false;

  pedido.status = 'Aprovado';
  salvarStorage('pedidos', pedidos);
  renderPedidos();
  avisar('Pedido nº ' + numero + ' aprovado. Pode preparar!');
  return true;
}

// cancelarPedido() : boolean  -> pergunta antes e devolve os itens ao estoque
function cancelarPedido(numero) {
  confirmar(
    'Cancelar o pedido nº ' + numero + '?',
    'Os itens voltam para o estoque e o cliente vê o pedido como cancelado. Isso não pode ser desfeito.',
    'Cancelar pedido',
    'Manter pedido',
    () => {
      const pedido = pedidos.find(p => p.numero === numero);
      if (!pedido || pedido.status !== 'Pendente') return;

      pedido.status = 'Cancelado';
      pedido.itens.forEach(item => {
        cardapio.buscarPorId(item.id).estoque += item.qtd;
      });

      salvarProdutos();
      salvarStorage('pedidos', pedidos);
      renderPedidos();
      avisar('Pedido nº ' + numero + ' cancelado. Os itens voltaram ao estoque.');
    }
  );
}


/* =====================================================================
   7. TELA DO DONO  (F7)
   ===================================================================== */

// Monta uma lista de barras horizontais: [{ rotulo, valor, texto }]
function htmlBarras(dados, classeExtra = '') {
  const maior = Math.max(...dados.map(d => d.valor), 1);
  return `<ul class="barras ${classeExtra}">` + dados.map(d => `
    <li class="barra">
      <span>${d.rotulo}</span>
      <span class="barra-trilho"><span class="barra-cheia" style="width: ${(d.valor / maior) * 100}%"></span></span>
      <span class="barra-valor">${d.texto}</span>
    </li>`).join('') + '</ul>';
}

// visualizarEstatisticaCompra() : faturamento e formas de pagamento
function visualizarEstatisticaCompra() {
  // Pedidos cancelados não contam como venda
  const validos = pedidos.filter(p => p.status !== 'Cancelado');

  // reduce() soma os totais de todos os pedidos válidos
  const faturamento = validos.reduce((soma, p) => soma + p.total, 0);
  const ticketMedio = validos.length > 0 ? faturamento / validos.length : 0;

  const formas = ['Pix', 'Cartão de crédito', 'Cartão de débito'].map(forma => {
    const valor = validos.filter(p => p.forma === forma).reduce((s, p) => s + p.total, 0);
    return { rotulo: nomeCurto(forma), valor: valor, texto: moeda(valor).replace(',00', '') };
  });

  document.getElementById('estat-compras').innerHTML = `
    <div class="numeros">
      <div class="numero"><span>Faturamento</span><strong>${moeda(faturamento)}</strong></div>
      <div class="numero"><span>Ticket médio</span><strong>${moeda(ticketMedio)}</strong></div>
    </div>
    <h3 class="subtitulo-bloco">Por forma de pagamento</h3>
    ${validos.length > 0 ? htmlBarras(formas) : '<p class="sem-dados">Ainda não há vendas.</p>'}`;
}

// visualizarEstatisticaPedido() : status dos pedidos e mais vendidos
function visualizarEstatisticaPedido() {
  const contar = status => pedidos.filter(p => p.status === status).length;

  // Conta quantas unidades de cada produto foram vendidas
  const contagem = {};
  pedidos.filter(p => p.status !== 'Cancelado').forEach(p => {
    p.itens.forEach(i => {
      contagem[i.nome] = (contagem[i.nome] || 0) + i.qtd;
    });
  });

  // Transforma em lista, ordena do maior para o menor e pega os 5 primeiros
  const ranking = Object.entries(contagem)
    .map(([nome, qtd]) => ({ rotulo: nome, valor: qtd, texto: qtd + ' un.' }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 5);

  document.getElementById('estat-pedidos').innerHTML = `
    <div class="numeros">
      <div class="numero"><span>Pendentes</span><strong>${contar('Pendente')}</strong></div>
      <div class="numero"><span>Aprovados</span><strong>${contar('Aprovado')}</strong></div>
      <div class="numero"><span>Cancelados</span><strong>${contar('Cancelado')}</strong></div>
    </div>
    <h3 class="subtitulo-bloco">Mais vendidos</h3>
    ${ranking.length > 0 ? htmlBarras(ranking, 'barras-escuras') : '<p class="sem-dados">Ainda não há vendas.</p>'}`;
}

// visualizarEstatisticaEstoque() : tabela com estoque, preço e situação
function visualizarEstatisticaEstoque() {
  document.getElementById('tabela-estoque').innerHTML = cardapio.produtos.map(p => {
    let situacao = '<span class="situacao situacao-normal">Normal</span>';
    if (p.estoque === 0) {
      situacao = '<span class="situacao situacao-zerado">Esgotado</span>';
    } else if (p.estoque <= 3) {
      situacao = '<span class="situacao situacao-baixo">Estoque baixo</span>';
    }

    return `<tr>
      <td>${p.emoji} ${p.nome}</td>
      <td>${p.categoria}</td>
      <td data-rotulo="Preço (R$)">
        <input type="number" class="input-preco" min="0.5" step="0.5" value="${p.preco.toFixed(2)}"
          data-preco="${p.id}" aria-label="Preço de ${p.nome}">
      </td>
      <td data-rotulo="Em estoque">
        <div class="quantidade quantidade-mini" role="group" aria-label="Estoque de ${p.nome}">
          <button type="button" data-estoque="-1" data-id="${p.id}" aria-label="Tirar 1 do estoque de ${p.nome}" ${p.estoque === 0 ? 'disabled' : ''}>−</button>
          <output>${p.estoque}</output>
          <button type="button" data-estoque="1" data-id="${p.id}" aria-label="Repor 1 no estoque de ${p.nome}">+</button>
        </div>
      </td>
      <td>${situacao}</td>
    </tr>`;
  }).join('');
}

// Desenha o painel inteiro do dono
function renderDono() {
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  document.getElementById('dono-saudacao').textContent =
    'Resumo do dia, atualizado às ' + hora + '. Pedidos cancelados não entram no faturamento.';

  visualizarEstatisticaCompra();
  visualizarEstatisticaPedido();
  visualizarEstatisticaEstoque();
  renderEquipe();
}

// ---------- F8: controle dos logins da equipe ----------

// Diz se ainda existe um funcionário com esse usuário
function funcionarioExiste(usuario) {
  return funcionarios.some(f => f.usuario === usuario);
}

// visualizarEquipe(): lista os funcionários, cada um com o botão "Excluir login"
function renderEquipe() {
  const lista = document.getElementById('lista-equipe');

  if (funcionarios.length === 0) {
    lista.innerHTML = `
      <li class="equipe-vazia">
        <strong>Nenhum funcionário cadastrado</strong>
        Novos funcionários se cadastram na Área do funcionário.
      </li>`;
    return;
  }

  lista.innerHTML = funcionarios.map(f => `
    <li>
      <div class="equipe-pessoa">
        <strong>${escapar(f.nome)}</strong>
        <span>usuário: ${escapar(f.usuario)}</span>
      </div>
      <button type="button" class="btn btn-perigo-contorno btn-pequeno"
        data-excluir="${escapar(f.usuario)}" aria-label="Excluir o login de ${escapar(f.nome)}">Excluir login</button>
    </li>`).join('');
}

// excluirFuncionario(): pergunta antes e tira o funcionário da lista de logins
function excluirFuncionario(usuario) {
  // Regra de negócio: só o dono pode excluir logins
  if (usuarioLogado === null || usuarioLogado.perfil !== 'dono') return;

  const func = funcionarios.find(f => f.usuario === usuario);
  if (!func) return;

  confirmar(
    'Excluir o login de ' + func.nome + '?',
    'O usuário "' + func.usuario + '" não vai mais conseguir entrar na área do funcionário. ' +
      'Se estiver usando o sistema agora, sai na hora. Os pedidos não são apagados.',
    'Excluir login',
    'Manter login',
    () => {
      // filter() cria uma lista nova sem esse funcionário
      funcionarios = funcionarios.filter(f => f.usuario !== usuario);
      salvarStorage('funcionarios', funcionarios);
      renderEquipe();
      document.getElementById('t-equipe').focus(); // o botão sumiu, então o foco vai para o título
      avisar('Login de ' + func.nome + ' excluído.');
    }
  );
}

// Se o funcionário logado nesta aba teve o login excluído, ele sai na hora
function conferirSessaoFuncionario() {
  if (usuarioLogado === null || usuarioLogado.perfil !== 'funcionario') return;
  if (funcionarioExiste(usuarioLogado.usuario)) return;

  usuarioLogado = null;
  salvarSessao('usuarioLogado', null);
  mostrarTela('login-funcionario');
  mostrarMensagem('msg-login-func', 'Seu login foi excluído pelo dono. Fale com ele para ter um novo acesso.');
}

// Botões + e − do estoque
function mudarEstoque(id, quanto) {
  const produto = cardapio.buscarPorId(id);
  produto.estoque = Math.max(0, produto.estoque + quanto);
  salvarProdutos();
  visualizarEstatisticaEstoque();
  // devolve o foco ao mesmo botão (+ ou −)
  const botao = document.querySelector(`#tabela-estoque [data-estoque="${quanto}"][data-id="${id}"]:not(:disabled)`);
  if (botao) botao.focus();
}

// alterarPreco(): o dono digita o novo preço e aperta Enter
function mudarPreco(campo) {
  const produto = cardapio.buscarPorId(Number(campo.dataset.preco));
  const novoPreco = Number(campo.value);

  if (!(novoPreco > 0)) {
    avisar('Digite um preço maior que zero.', 'erro');
    campo.value = produto.preco.toFixed(2);
    return;
  }
  if (novoPreco === produto.preco) return;

  produto.alterarPreco(Math.round(novoPreco * 100) / 100);
  salvarProdutos();
  campo.value = produto.preco.toFixed(2);
  avisar('Preço de ' + produto.nome + ' agora é ' + moeda(produto.preco) + '.');
}

// Apaga pedidos, estoque e preços salvos (bom para recomeçar a apresentação)
function resetarDados() {
  confirmar(
    'Reiniciar os dados de demonstração?',
    'Todos os pedidos serão apagados e o estoque e os preços voltam ao início. ' +
      'Os funcionários cadastrados continuam, e o acesso de teste (func) volta se tiver sido excluído.',
    'Reiniciar dados',
    'Voltar',
    () => {
      localStorage.removeItem('pedidos');
      localStorage.removeItem('produtos');
      pedidos = [];
      cardapio.produtos = [];
      carregarProdutos();
      // Devolve o acesso de teste, caso o dono tenha excluído durante a apresentação
      if (!funcionarioExiste(FUNCIONARIO_PADRAO.usuario)) {
        funcionarios.unshift({ ...FUNCIONARIO_PADRAO });
        salvarStorage('funcionarios', funcionarios);
      }
      cliente.limparComanda();
      renderCarrinho();
      renderDono();
      avisar('Dados reiniciados.');
    }
  );
}


/* =====================================================================
   8. ATUALIZAÇÃO ENTRE ABAS
   O evento "storage" avisa quando OUTRA aba do navegador mudou o localStorage.
   Assim, com o cliente numa aba e o funcionário em outra, tudo atualiza sozinho.
   ===================================================================== */

window.addEventListener('storage', evento => {
  if (evento.key === 'pedidos') {
    const antes = pedidos.length;
    pedidos = lerStorage('pedidos', []);
    if (telaAtual === 'funcionario') {
      renderPedidos();
      if (pedidos.length > antes) {
        const novo = pedidos[pedidos.length - 1];
        avisar('Novo pedido da mesa ' + novo.mesa + '!');
      }
    }
    if (telaAtual === 'dono') renderDono();
    if (telaAtual === 'comprovante') renderStatusCliente();
  }

  if (evento.key === 'produtos' || evento.key === null) {
    recarregarProdutos();
    if (telaAtual === 'cliente') atualizarCliente();
    if (telaAtual === 'dono') renderDono();
  }

  if (evento.key === 'funcionarios') {
    funcionarios = lerStorage('funcionarios', funcionarios);
    conferirSessaoFuncionario(); // o dono pode ter excluído quem está logado aqui
    if (telaAtual === 'dono') renderDono();
  }
});

// A cada 30 segundos, atualiza o "há X min" dos pedidos
setInterval(() => {
  if (telaAtual === 'funcionario') renderPedidos();
}, 30000);


/* =====================================================================
   9. INÍCIO DO SISTEMA: liga os botões às funções
   ===================================================================== */

carregarProdutos();
preencherFiltro();
exibirCardapio();
renderCarrinho();

// Se o login guardado for de um funcionário que já foi excluído, desfaz o login
if (usuarioLogado && usuarioLogado.perfil === 'funcionario' && !funcionarioExiste(usuarioLogado.usuario)) {
  usuarioLogado = null;
  salvarSessao('usuarioLogado', null);
}

mostrarTela('cliente');

// Menu de perfis (e a marca, que volta ao cardápio)
document.querySelectorAll('.perfil-btn, .marca').forEach(botao => {
  botao.addEventListener('click', () => {
    const tela = botao.dataset.tela;       // lê o data-tela do HTML
    if (tela === 'cliente') {
      mostrarTela('cliente');
    } else {
      abrirArea(tela);
    }
  });
});
document.getElementById('btn-sair').addEventListener('click', sair);

// Chips de categoria
document.getElementById('filtro-categorias').addEventListener('click', evento => {
  const chip = evento.target.closest('.chip');
  if (chip) escolherCategoria(chip.dataset.categoria);
});

// "Delegação de eventos": em vez de um listener para cada botão (que é criado
// pelo JavaScript), colocamos UM listener na área e descobrimos qual botão foi clicado.
function cliqueNaQuantidade(areaId) {
  document.getElementById(areaId).addEventListener('click', evento => {
    const botao = evento.target.closest('button[data-acao]');
    if (!botao) return;

    const id = Number(botao.dataset.id);
    if (botao.dataset.acao === 'adicionar') adicionarAoCarrinho(id);
    if (botao.dataset.acao === 'diminuir') removerDoCarrinho(id);
    devolverFoco(areaId, id, botao.dataset.acao);
  });
}
cliqueNaQuantidade('lista-produtos');
cliqueNaQuantidade('lista-carrinho');

// Comanda no celular
document.getElementById('barra-comanda').addEventListener('click', abrirComanda);
document.getElementById('btn-fechar-comanda').addEventListener('click', fecharComanda);
document.getElementById('fundo-comanda').addEventListener('click', fecharComanda);
document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape') fecharComanda();
});

// Pagamento
document.getElementById('form-cliente').addEventListener('submit', irParaPagamento);
document.getElementById('form-pagamento').addEventListener('submit', pagar);
document.querySelectorAll('input[name="forma"]').forEach(radio => {
  radio.addEventListener('change', atualizarFormaPagamento);
});
document.getElementById('btn-copiar').addEventListener('click', copiarCodigoPix);
document.getElementById('btn-voltar').addEventListener('click', () => mostrarTela('cliente'));
document.getElementById('btn-novo-pedido').addEventListener('click', () => mostrarTela('cliente'));
document.getElementById('btn-imprimir').addEventListener('click', () => window.print());

// Login e cadastro
document.getElementById('form-login-func').addEventListener('submit', entrarFuncionario);
document.getElementById('form-cadastro').addEventListener('submit', cadastrarFuncionario);
document.getElementById('form-login-dono').addEventListener('submit', entrarDono);
document.getElementById('aba-entrar').addEventListener('click', () => trocarAba('entrar'));
document.getElementById('aba-cadastrar').addEventListener('click', () => trocarAba('cadastrar'));
document.querySelectorAll('.btn-olho').forEach(botao => {
  botao.addEventListener('click', () => alternarSenha(botao));
});
document.querySelectorAll('[data-preencher]').forEach(botao => {
  botao.addEventListener('click', () => preencherTeste(botao.dataset.preencher));
});

// Setas do teclado trocam de aba (padrão de acessibilidade para abas)
document.querySelector('.abas').addEventListener('keydown', evento => {
  if (evento.key === 'ArrowRight' || evento.key === 'ArrowLeft') {
    const indoParaCadastro = document.getElementById('aba-entrar').getAttribute('aria-selected') === 'true';
    trocarAba(indoParaCadastro ? 'cadastrar' : 'entrar');
    document.getElementById(indoParaCadastro ? 'aba-cadastrar' : 'aba-entrar').focus();
  }
});

// Tela do funcionário
document.getElementById('filtros-pedidos').addEventListener('click', evento => {
  const chip = evento.target.closest('.chip');
  if (chip) escolherFiltroPedidos(chip.dataset.filtro);
});
document.getElementById('lista-pedidos').addEventListener('click', evento => {
  const botao = evento.target.closest('button[data-acao]');
  if (!botao) return;
  const numero = Number(botao.dataset.numero);
  if (botao.dataset.acao === 'aprovar') aprovarPedido(numero);
  if (botao.dataset.acao === 'cancelar') cancelarPedido(numero);
});

// Painel do dono
document.getElementById('tabela-estoque').addEventListener('click', evento => {
  const botao = evento.target.closest('button[data-estoque]');
  if (botao) mudarEstoque(Number(botao.dataset.id), Number(botao.dataset.estoque));
});
// "change" acontece quando a pessoa aperta Enter ou sai do campo de preço
document.getElementById('tabela-estoque').addEventListener('change', evento => {
  if (evento.target.matches('[data-preco]')) mudarPreco(evento.target);
});
document.getElementById('btn-resetar').addEventListener('click', resetarDados);
document.getElementById('lista-equipe').addEventListener('click', evento => {
  const botao = evento.target.closest('button[data-excluir]');
  if (botao) excluirFuncionario(botao.dataset.excluir);
});
