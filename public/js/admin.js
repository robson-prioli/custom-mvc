 /* ---------- demonstração para o cliente: troca de tema ao vivo ----------
  Remova estas linhas no sistema real (lá o tema vem do banco). 
  */
PUI.personalizar({
    inicial: 'inov',
    temas: {
            inov: {
                    cliente: 'Inov',
                    principal: '#26304F',
                    destaque: '#BF9152',
                    logo: true
                }, // true = logo original da página
                verdevale: {
                    cliente: 'Verdevale',
                    principal: '#14453D',
                    destaque: '#7CC49A'
                }, // sem logo = gera pelo nome
                aurora: {
                    cliente: 'Aurora Pay',
                    principal: '#F2EEF9',
                    destaque: '#6B3FD4'
        }
    }
});