// PROJETO CAIXAVERSO - JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Seleciona todos os links que começam com #
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault(); // Impede o comportamento padrão
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                // Scroll suave até a seção
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
 
    
    // Configurações do observer
    const observerOptions = {
        threshold: 0.2, // 20% do elemento precisa estar visível
        rootMargin: '0px 0px -100px 0px' // Trigger mais tarde para efeito mais gradual
    };
    
    // Contador para criar delay entre cards
    let cardCounter = 0;
    
    // Criar o observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Delay crescente para cada card (150ms entre cada um)
                const delay = cardCounter * 150;
                
                setTimeout(() => {
                    entry.target.classList.add('reveal');
                }, delay);
                
                cardCounter++;
                
                // Parar de observar depois da primeira animação
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observar todos os cards
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        observer.observe(card);
    });

    
    // Função para atualizar link ativo
    function updateActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-list a');
        
        // Calcular o centro da tela
        const centerY = window.innerHeight / 2;
        
        let currentSection = '';
        let closestDistance = Infinity;
        
        // Encontrar a seção mais próxima do centro da tela
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            
            // Centro da seção
            const sectionCenterY = rect.top + (rect.height / 2);
            
            // Distância do centro da seção ao centro da tela
            const distance = Math.abs(sectionCenterY - centerY);
            
            // Se a seção está visível E é a mais próxima do centro
            if (rect.top < window.innerHeight && rect.bottom > 0 && distance < closestDistance) {
                closestDistance = distance;
                currentSection = section.getAttribute('id');
            }
        });
        
        // Atualizar links do menu
        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    }
    
    // Atualizar ao fazer scroll
    window.addEventListener('scroll', updateActiveLink);
    
    // Atualizar imediatamente ao carregar a página
    updateActiveLink();
    

    // Função para calcular empréstimo
    function calcularEmprestimo(valor, meses, taxaMensal) {
        // Fórmula do Sistema de Amortização Francês (SAF) - Tabela Price
        const taxaDecimal = taxaMensal / 100;

        const parcela = valor * (taxaDecimal * Math.pow(1 + taxaDecimal, meses)) /
                       (Math.pow(1 + taxaDecimal, meses) - 1);
        
        const valorTotal = parcela * meses;
        
        const totalJuros = valorTotal - valor;
        
        return {
            parcela: parcela,
            valorTotal: valorTotal,
            totalJuros: totalJuros,
            tipo: 'emprestimo'
        };
    }
    
    // Função para calcular cheque especial
    function calcularChequeEspecial(valor, dias, taxaMensal) {
        let valorComJuros, totalJuros;
        
        // Se for exatamente 30 dias (1 mês), usar a taxa mensal diretamente
        if (dias === 30) {
            const taxaDecimalMensal = taxaMensal / 100;
            totalJuros = valor * taxaDecimalMensal;
            valorComJuros = valor + totalJuros;
        } else {
            // Para outros períodos, usar juros simples proporcional
            const taxaDiaria = taxaMensal / 30;
            const taxaDecimalDiaria = taxaDiaria / 100;
            totalJuros = valor * taxaDecimalDiaria * dias;
            valorComJuros = valor + totalJuros;
        }
        
        return {
            valorTotal: valorComJuros,
            totalJuros: totalJuros,
            valorDiario: totalJuros / dias,
            tipo: 'cheque-especial'
        };
    }
    
    // Função para formatar valor em moeda brasileira
    function formatarMoeda(valor) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor);
    }
    
    // Controle automático baseado na taxa selecionada
    const taxaJuros = document.getElementById('taxa-juros');
    const prazoGroup = document.getElementById('prazo-group');
    const diasGroup = document.getElementById('dias-group');
    
    if (taxaJuros) {
        taxaJuros.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            const tipo = selectedOption.dataset.tipo;
            
            // Reset dos campos
            document.getElementById('prazo-meses').value = '';
            document.getElementById('dias-utilizacao').value = '';
            
            if (tipo === 'emprestimo') {
                // Mostrar campo de prazo em meses
                prazoGroup.style.display = 'flex';
                diasGroup.style.display = 'none';
            } else if (tipo === 'cheque-especial') {
                // Mostrar campo de dias
                prazoGroup.style.display = 'none';
                diasGroup.style.display = 'flex';
            } else {
                // Se não selecionou nada válido, mostrar campo padrão (prazo)
                prazoGroup.style.display = 'flex';
                diasGroup.style.display = 'none';
            }
        });
    }
    
    // Event listener para o botão calcular
    const btnCalcular = document.getElementById('calcular-emprestimo');
    
    if (btnCalcular) {
        btnCalcular.addEventListener('click', function() {
            const valor = parseFloat(document.getElementById('valor-emprestimo').value);
            const taxaSelect = document.getElementById('taxa-juros');
            const taxa = parseFloat(taxaSelect.value);
            const selectedOption = taxaSelect.options[taxaSelect.selectedIndex];
            const tipo = selectedOption.dataset ? selectedOption.dataset.tipo : null;
            
            // Validações básicas
            if (!valor || valor < 100) {
                alert('Por favor, insira um valor válido (mínimo R$ 100,00)');
                return;
            }
            
            if (!taxa || !tipo) {
                alert('Por favor, selecione uma taxa de juros');
                return;
            }
            
            let resultado;
            
            if (tipo === 'emprestimo') {
                const meses = parseInt(document.getElementById('prazo-meses').value);
                
                if (!meses || meses < 1 || meses > 60) {
                    alert('Por favor, insira um prazo válido (1 a 60 meses)');
                    return;
                }
                
                resultado = calcularEmprestimo(valor, meses, taxa);
                
                // Atualizar labels e exibir resultado
                document.getElementById('titulo-resultado').textContent = 'Resultado - Empréstimo Pessoal:';
                document.getElementById('label-total').textContent = 'Valor Total a Pagar:';
                document.getElementById('label-parcela').textContent = 'Valor da Parcela:';
                document.getElementById('valor-total').textContent = formatarMoeda(resultado.valorTotal);
                document.getElementById('valor-parcela').textContent = formatarMoeda(resultado.parcela);
                document.getElementById('item-parcela').style.display = 'flex';
                
            } else if (tipo === 'cheque-especial') {
                const dias = parseInt(document.getElementById('dias-utilizacao').value);
                
                if (!dias || dias < 1 || dias > 365) {
                    alert('Por favor, insira um período válido (1 a 365 dias)');
                    return;
                }
                
                resultado = calcularChequeEspecial(valor, dias, taxa);
                
                // Atualizar labels e exibir resultado
                document.getElementById('titulo-resultado').textContent = 'Resultado - Cheque Especial:';
                document.getElementById('label-total').textContent = 'Valor Total a Pagar:';
                document.getElementById('valor-total').textContent = formatarMoeda(resultado.valorTotal);
                document.getElementById('item-parcela').style.display = 'none'; // Não tem parcela no cheque especial
            } else {
                alert('Tipo de cálculo não reconhecido. Por favor, selecione uma taxa válida.');
                return;
            }
            
            // Exibir total de juros (comum aos dois)
            document.getElementById('total-juros').textContent = formatarMoeda(resultado.totalJuros);
            
            // Mostrar container de resultado
            document.getElementById('resultado-emprestimo').style.display = 'block';
            
            // Scroll suave até o resultado
            document.getElementById('resultado-emprestimo').scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        });
    }
    
    
    // Referências dos elementos do formulário
    const form = document.getElementById('form-contato');
    const nomeInput = document.getElementById('nome');
    const emailInput = document.getElementById('email');
    const mensagemTextarea = document.getElementById('mensagem');
    const btnEnviar = document.getElementById('btn-enviar');
    
    // Funções de validação
    function validarNome(nome) {
        if (!nome || nome.length < 2) {
            return { valid: false, message: 'Nome deve ter pelo menos 2 caracteres' };
        }
        if (nome.length > 50) {
            return { valid: false, message: 'Nome deve ter no máximo 50 caracteres' };
        }
        if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(nome)) {
            return { valid: false, message: 'Nome deve conter apenas letras e espaços' };
        }
        return { valid: true, message: 'Nome válido' };
    }
    
    function validarEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            return { valid: false, message: 'E-mail é obrigatório' };
        }
        if (!emailRegex.test(email)) {
            return { valid: false, message: 'Formato de e-mail inválido' };
        }
        return { valid: true, message: 'E-mail válido' };
    }
    
    function validarMensagem(mensagem) {
        if (!mensagem || mensagem.length < 10) {
            return { valid: false, message: 'Mensagem deve ter pelo menos 10 caracteres' };
        }
        if (mensagem.length > 500) {
            return { valid: false, message: 'Mensagem deve ter no máximo 500 caracteres' };
        }
        return { valid: true, message: 'Mensagem válida' };
    }
    
    // Função para mostrar feedback visual
    function mostrarFeedback(inputId, validation) {
        const input = document.getElementById(inputId);
        const icon = document.getElementById(`${inputId}-icon`);
        const feedback = document.getElementById(`${inputId}-feedback`);
        
        // Remover classes anteriores
        input.classList.remove('valid', 'invalid');
        if (icon) {
            icon.classList.remove('valid', 'invalid');
            icon.textContent = '';
        }
        feedback.classList.remove('success', 'error');
        
        // Adicionar novas classes e conteúdo
        if (validation.valid) {
            input.classList.add('valid');
            if (icon) {
                icon.classList.add('valid');
                icon.textContent = '✓';
            }
            feedback.classList.add('success');
            feedback.textContent = validation.message;
        } else {
            input.classList.add('invalid');
            if (icon) {
                icon.classList.add('invalid');
                icon.textContent = '✗';
            }
            feedback.classList.add('error');
            feedback.textContent = validation.message;
        }
    }
    
    // Contador de caracteres para mensagem
    function atualizarContador() {
        const contador = document.getElementById('mensagem-counter');
        const length = mensagemTextarea.value.length;
        const maxLength = 500;
        
        contador.textContent = `${length}/${maxLength} caracteres`;
        
        // Mudar cor baseado na proximidade do limite
        contador.classList.remove('warning', 'danger');
        if (length > maxLength * 0.8) {
            contador.classList.add('warning');
        }
        if (length > maxLength * 0.95) {
            contador.classList.add('danger');
        }
    }
    
    // Event listeners para validação em tempo real
    if (nomeInput) {
        nomeInput.addEventListener('input', function() {
            const validation = validarNome(this.value.trim());
            mostrarFeedback('nome', validation);
        });
        
        nomeInput.addEventListener('blur', function() {
            const validation = validarNome(this.value.trim());
            mostrarFeedback('nome', validation);
        });
    }
    
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            const validation = validarEmail(this.value.trim());
            mostrarFeedback('email', validation);
        });
        
        emailInput.addEventListener('blur', function() {
            const validation = validarEmail(this.value.trim());
            mostrarFeedback('email', validation);
        });
    }
    
    if (mensagemTextarea) {
        mensagemTextarea.addEventListener('input', function() {
            const validation = validarMensagem(this.value.trim());
            mostrarFeedback('mensagem', validation);
            atualizarContador();
        });
        
        mensagemTextarea.addEventListener('blur', function() {
            const validation = validarMensagem(this.value.trim());
            mostrarFeedback('mensagem', validation);
        });
        
        atualizarContador();
    }
    
    // Validação no envio do formulário
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nomeValidation = validarNome(nomeInput.value.trim());
            const emailValidation = validarEmail(emailInput.value.trim());
            const mensagemValidation = validarMensagem(mensagemTextarea.value.trim());
            
            mostrarFeedback('nome', nomeValidation);
            mostrarFeedback('email', emailValidation);
            mostrarFeedback('mensagem', mensagemValidation);
            
            if (nomeValidation.valid && emailValidation.valid && mensagemValidation.valid) {

                btnEnviar.classList.add('loading');
                btnEnviar.textContent = 'Enviando...';
                btnEnviar.disabled = true;
                
                setTimeout(() => {
                    alert('Mensagem enviada com sucesso! 🎉');
                    form.reset();
                    
                    document.querySelectorAll('.formulario-contato input, .formulario-contato textarea').forEach(input => {
                        input.classList.remove('valid', 'invalid');
                    });
                    document.querySelectorAll('.validation-icon').forEach(icon => {
                        icon.classList.remove('valid', 'invalid');
                        icon.textContent = '';
                    });
                    document.querySelectorAll('.feedback-message').forEach(feedback => {
                        feedback.classList.remove('success', 'error');
                    });
                    
                    btnEnviar.classList.remove('loading');
                    btnEnviar.textContent = 'Enviar Mensagem';
                    btnEnviar.disabled = false;
                    
                    atualizarContador();
                }, 2000);
            } else {
                alert('Por favor, corrija os erros no formulário antes de enviar.');
            }
        });
    }
    

    
    // Base de dados dos produtos
    const produtosDetalhes = {
        conta: {
            titulo: "Abertura de Conta",
            icone: "🏦",
            descricao: "A conta corrente da Caixa oferece praticidade e segurança para suas movimentações financeiras diárias, com acesso a uma ampla rede de atendimento e canais digitais.",
            caracteristicas: [
                "Movimentação sem limite de valor",
                "Cartão de débito incluso",
                "Acesso ao aplicativo CAIXA Tem",
                "Transferências gratuitas entre contas Caixa",
                "Rede de atendimento em todo o Brasil",
                "Internet Banking completo"
            ],
            documentos: [
                "RG ou CNH original",
                "CPF original ou documento que contenha o CPF",
                "Comprovante de residência atualizado",
                "Comprovante de renda (se aplicável)"
            ]
        },
        emprestimos: {
            titulo: "Empréstimos e Financiamentos",
            icone: "💰",
            descricao: "Soluções de crédito para realizar seus projetos pessoais, com taxas competitivas e condições especiais para clientes Caixa.",
            caracteristicas: [
                "Taxas a partir de 6,29% ao mês",
                "Prazo de até 60 meses",
                "Valores de até R$ 100.000",
                "Aprovação rápida",
                "Débito automático disponível",
                "Simulação online gratuita"
            ],
            documentos: [
                "RG e CPF",
                "Comprovante de residência",
                "Comprovante de renda dos últimos 3 meses",
                "Extratos bancários",
                "Declaração de Imposto de Renda (se aplicável)"
            ]
        },
        cartoes: {
            titulo: "Cartões de Débito e Crédito",
            icone: "💳",
            descricao: "Cartões com tecnologia de segurança avançada, aceitos em todo o mundo, com programa de pontos e benefícios exclusivos.",
            caracteristicas: [
                "Função débito e crédito no mesmo cartão",
                "Tecnologia contactless",
                "Programa de pontos CAIXA",
                "Anuidade diferenciada para clientes",
                "Parcelamento em até 12x sem juros",
                "Controle pelo app"
            ],
            documentos: [
                "Conta corrente na Caixa",
                "RG e CPF",
                "Comprovante de renda",
                "Comprovante de residência"
            ]
        },
        investimentos: {
            titulo: "Investimentos",
            icone: "📈",
            descricao: "Opções de investimento para todos os perfis, desde a tradicional poupança até fundos mais sofisticados, com assessoria especializada.",
            caracteristicas: [
                "Poupança com rendimento garantido",
                "CDB com liquidez diária",
                "LCI e LCA isentas de Imposto de Renda",
                "Fundos de investimento diversificados",
                "Assessoria de investimentos gratuita",
                "Aplicação a partir de R$ 1,00"
            ],
            documentos: [
                "Conta corrente na Caixa",
                "Perfil de investidor atualizado",
                "Termo de adesão assinado",
                "Comprovante de renda"
            ]
        },
        seguros: {
            titulo: "Seguros",
            icone: "🛡️",
            descricao: "Proteção completa para você e sua família, com coberturas abrangentes e atendimento 24 horas em todo o território nacional.",
            caracteristicas: [
                "Seguro de vida com cobertura ampla",
                "Seguro residencial contra diversos riscos",
                "Seguro auto com desconto por bom motorista",
                "Seguro prestamista para financiamentos",
                "Atendimento 24h em sinistros",
                "Rede credenciada em todo o Brasil"
            ],
            documentos: [
                "RG e CPF",
                "Comprovante de residência",
                "Questionário de perfil de risco",
                "Documentos específicos por tipo de seguro"
            ]
        },
        previdencia: {
            titulo: "Previdência Privada",
            icone: "🏦",
            descricao: "Planos de previdência complementar para garantir seu futuro, com benefícios fiscais e flexibilidade de contribuição.",
            caracteristicas: [
                "Benefício fiscal no Imposto de Renda",
                "Flexibilidade nas contribuições",
                "Portabilidade entre planos",
                "Resgate programado ou vitalício",
                "Gestão profissional dos recursos",
                "Simulação de aposentadoria"
            ],
            documentos: [
                "RG e CPF",
                "Comprovante de renda",
                "Declaração de Imposto de Renda",
                "Proposta de adesão preenchida"
            ]
        },
        pagamentos: {
            titulo: "Pagamentos e Recebimentos",
            icone: "💸",
            descricao: "Facilidade para pagamento de contas, boletos e recebimento de salários, com diversos canais de atendimento disponíveis.",
            caracteristicas: [
                "Pagamento de contas sem tarifa adicional",
                "Débito automático programável",
                "Recarga de celular",
                "Pagamento de tributos federais",
                "PIX gratuito para pessoas físicas",
                "Agendamento de pagamentos"
            ],
            documentos: [
                "Conta corrente na Caixa",
                "Documento de identificação",
                "Boletos ou faturas para pagamento"
            ]
        },
        beneficios: {
            titulo: "Benefícios Sociais",
            icone: "🤝",
            descricao: "Atendimento especializado para benefícios sociais do governo federal, com canais exclusivos e atendimento preferencial.",
            caracteristicas: [
                "Saque do FGTS",
                "Pagamento do Bolsa Família",
                "Seguro-Desemprego",
                "PIS/PASEP",
                "Auxílio Gás",
                "Atendimento preferencial"
            ],
            documentos: [
                "Documento de identidade oficial",
                "CPF",
                "Carteira de trabalho (quando aplicável)",
                "Número do benefício (NIS/PIS)"
            ]
        }
    };
    
    // Elementos do modal
    const modal = document.getElementById('modal-produto');
    const modalTitulo = document.getElementById('modal-titulo');
    const modalIcone = document.getElementById('modal-icone');
    const modalDescricao = document.getElementById('modal-descricao');
    const modalCaracteristicas = document.getElementById('modal-caracteristicas');
    const modalDocumentos = document.getElementById('modal-documentos');
    const modalClose = document.getElementById('modal-close');
    const btnModalFechar = document.getElementById('btn-modal-fechar');
    const btnModalContato = document.querySelector('.btn-modal-contato');
    
    // Função para abrir modal
    function abrirModal(produtoId) {
        const produto = produtosDetalhes[produtoId];
        if (!produto) return;
        
        // Preencher conteúdo do modal
        modalTitulo.textContent = produto.titulo;
        modalIcone.textContent = produto.icone;
        modalDescricao.textContent = produto.descricao;
        
        // Preencher características
        modalCaracteristicas.innerHTML = '';
        produto.caracteristicas.forEach(caracteristica => {
            const li = document.createElement('li');
            li.textContent = caracteristica;
            modalCaracteristicas.appendChild(li);
        });
        
        // Preencher documentos
        modalDocumentos.innerHTML = '';
        produto.documentos.forEach(documento => {
            const li = document.createElement('li');
            li.textContent = documento;
            modalDocumentos.appendChild(li);
        });
        
        // Mostrar modal
        modal.classList.add('show');
        document.body.style.overflow = 'hidden'; // Prevenir scroll da página
    }
    
    // Função para fechar modal
    function fecharModal() {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto'; // Restaurar scroll da página
    }
    
    // Event listeners para os cards
    const productCards = document.querySelectorAll('.card[data-produto]');
    productCards.forEach(card => {
        card.addEventListener('click', function() {
            const produtoId = this.dataset.produto;
            abrirModal(produtoId);
        });
        
        // Adicionar cursor pointer para indicar que é clicável
        card.style.cursor = 'pointer';
    });
    
    // Event listeners para fechar modal
    if (modalClose) {
        modalClose.addEventListener('click', fecharModal);
    }
    
    if (btnModalFechar) {
        btnModalFechar.addEventListener('click', fecharModal);
    }
    
    // Fechar modal clicando fora dele
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                fecharModal();
            }
        });
    }
    
    // Fechar modal com tecla ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('show')) {
            fecharModal();
        }
    });
    
    // Botão "Solicitar Informações" redireciona para seção de contato
    if (btnModalContato) {
        btnModalContato.addEventListener('click', function() {
            fecharModal();
            document.getElementById('contato').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
    }
});
