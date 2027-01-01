/**
 * Política de Privacidade e Termos de Uso, nos dois idiomas. Fora do catálogo de `$lib/i18n` porque só as páginas
 * legais usam: o texto chega a elas pelos dados da página e não pesa no JavaScript das outras.
 */
export const legal = {
  'pt-BR': {
    privacy: {
      title: 'Política de Privacidade',
      description: 'Como o whoisclebs.com trata dados: hospedagem na Cloudflare, registros técnicos, comentários só por clique e contato por e-mail.',
      updated: 'Última atualização: 31 de dezembro de 2026',
      sections: [
        { title: 'Resumo', paragraphs: ['O whoisclebs.com é um site pessoal e editorial mantido por Clebson Augusto Fonseca. Você lê tudo sem cadastro. O site não define cookies próprios e não usa ferramenta de análise de audiência nem publicidade. No armazenamento do seu navegador ficam só três itens, que nunca saem do seu aparelho: o recorde do jogo da página Sobre, o tema escolhido (claro ou escuro) e um aviso de que a saudação da home já apareceu nesta visita. Dados pessoais só chegam a mim se você escrever por e-mail, e só chegam a terceiros se você escolher usar um serviço deles (comentários, newsletter ou links externos).'] },
        { title: 'Dados que podem ser tratados', paragraphs: ['Dependendo de como você usa o site, podem ser tratados:'], bullets: ['registros técnicos de cada requisição (endereço IP, user agent, página pedida, data e hora), tratados pela Cloudflare, que hospeda e entrega o site, para operar e proteger o serviço;', 'o endereço e o conteúdo das mensagens que você me enviar por e-mail;', 'o e-mail que você informar ao assinar a newsletter pelo formulário dos artigos, enviado diretamente ao Substack;', 'dados da sua conta do GitHub, se você carregar os comentários e comentar pelo Giscus;', 'dados técnicos recebidos pela Amazon quando a página Livros exibe capas hospedadas por ela.'] },
        { title: 'Finalidades', paragraphs: ['Os dados são usados para operar e proteger o site, responder contatos e publicar os comentários que você fizer. Não vendo dados pessoais e não crio perfil de visitantes.'] },
        { title: 'Cookies e armazenamento local', paragraphs: ['O site não define cookies próprios e não usa IndexedDB. O localStorage guarda só dois itens, e só depois de um gesto seu: o recorde do jogo da serpente (whoisclebs.snake.hi) e o tema escolhido (whoisclebs.theme). O sessionStorage guarda um item, whoisclebs.hello, para a saudação da home aparecer uma vez só; ele some quando você fecha a aba. Nenhum deles é enviado a lugar nenhum, e todos somem se você limpar os dados do site. O idioma vem só do endereço da página (/en/ para inglês), sem preferência salva no navegador. Os comentários do Giscus só carregam quando você clica em "Carregar comentários": antes disso, nenhuma requisição vai para o Giscus ou o GitHub. Depois do clique, e no formulário do Substack, esses serviços podem usar cookies e armazenamento próprios, conforme as políticas deles. A Cloudflare pode usar cookies técnicos de segurança.'] },
        { title: 'Atividade pública do GitHub', paragraphs: ['O site não busca mais a atividade pública do GitHub e não mostra eventos da conta whoisclebs. A rota /api/activity continua publicada, mas sem dados novos: nenhum processo lê o GitHub e nenhuma página chama essa rota. Ela não recebe nem guarda dados sobre quem visita, além dos registros técnicos da hospedagem descritos acima.'] },
        { title: 'Serviços de terceiros', paragraphs: ['Cloudflare (hospedagem em Cloudflare Workers e proteção); Giscus e GitHub (comentários, só depois do clique); Substack (newsletter, se você assinar); Amazon (capas na página Livros). Os links externos, como GitHub, LinkedIn, YouTube e links afiliados de livros, só enviam dados a esses serviços se você clicar. Cada serviço trata dados conforme a própria política.'] },
        { title: 'Base legal e direitos', paragraphs: ['Quando aplicável (Lei nº 13.709/2018, LGPD), o tratamento se apoia em consentimento, na execução de uma solicitação feita por você, no legítimo interesse de segurança e operação e no cumprimento de obrigações legais. Você pode pedir acesso, correção ou exclusão de dados relacionados ao seu contato com este site pelo e-mail hello@whoisclebs.com.'] },
        { title: 'Segurança', paragraphs: ['As páginas são geradas no build e servidas como arquivos estáticos; a única rota dinâmica pública é /api/activity, somente leitura. As dependências são auditadas e há um canal público de reporte em /.well-known/security.txt. O objetivo é expor o mínimo possível e manter um caminho claro para reportes.'] },
        { title: 'Contato', paragraphs: ['Para dúvidas de privacidade, envie e-mail para hello@whoisclebs.com.'] },
      ],
    },
    terms: {
      title: 'Termos de Uso',
      description: 'Regras de uso do whoisclebs.com: conteúdo editorial, código de exemplo, comentários, links externos e contato.',
      updated: 'Última atualização: 1º de outubro de 2026',
      sections: [
        { title: 'Aceitação', paragraphs: ['Ao acessar o whoisclebs.com, você concorda com estes termos. Se não concordar, não utilize o site. Estes termos podem ser atualizados; a data acima indica a versão em vigor.'] },
        { title: 'Natureza do conteúdo', paragraphs: ['O conteúdo publicado é editorial, educacional e opinativo. Ele não constitui consultoria jurídica, financeira, de segurança, de investimento ou recomendação profissional específica para o seu contexto. Use as informações com critério.'] },
        { title: 'Propriedade intelectual', paragraphs: ['Textos, imagens autorais, código e demais materiais publicados pertencem ao autor, salvo indicação em contrário. Você pode compartilhar links para o conteúdo. Reprodução integral ou redistribuição comercial exige autorização. Código de repositórios públicos segue a licença de cada repositório.'] },
        { title: 'Código e exemplos', paragraphs: ['Exemplos de código são referência educacional, sem garantia de funcionamento, adequação, segurança ou compatibilidade com ambientes específicos. Revise, teste e adapte qualquer trecho antes de usar em produção.'] },
        { title: 'Comentários e comunidade', paragraphs: ['Os comentários são feitos pelo Giscus, com conta do GitHub, e só carregam quando você clica. Ao comentar, mantenha respeito, evite spam, não publique dados sensíveis e não viole direitos de terceiros. Comentários abusivos podem ser ocultados ou removidos.'] },
        { title: 'Links externos e afiliados', paragraphs: ['O site contém links externos e links afiliados. Não sou responsável pelo conteúdo, disponibilidade, segurança ou políticas desses serviços. Links afiliados podem gerar comissão sem custo adicional para você.'] },
        { title: 'Contato e newsletter', paragraphs: ['Ao escrever por e-mail, você autoriza o uso dos dados da mensagem para responder. A newsletter é do Substack: o formulário dos artigos envia seu e-mail diretamente para lá, e o cancelamento segue o mecanismo do Substack. Este site não tem formulário de contato próprio.'] },
        { title: 'Limitação de responsabilidade', paragraphs: ['O site é fornecido no estado em que se encontra. Na máxima extensão permitida pela lei, não há garantia de disponibilidade contínua, ausência de erros ou adequação do conteúdo a uma finalidade específica.'] },
        { title: 'Contato', paragraphs: ['Para dúvidas sobre estes termos, envie e-mail para hello@whoisclebs.com.'] },
      ],
    },
  },
  en: {
    privacy: {
      title: 'Privacy Policy',
      description: 'How whoisclebs.com handles data: Cloudflare hosting, technical logs, click-to-load comments, and email contact.',
      updated: 'Last updated: December 31, 2026',
      sections: [
        { title: 'Summary', paragraphs: ['whoisclebs.com is a personal and editorial website maintained by Clebson Augusto Fonseca. You can read everything without an account. The site sets no cookies of its own and uses no audience analytics or advertising. Your browser storage holds only three items, which never leave your device: the high score of the game on the About page, the theme you chose (light or dark) and a note that the home page greeting has already played in this visit. Personal data only reaches me if you email me, and only reaches third parties if you choose to use one of their services (comments, newsletter, or external links).'] },
        { title: 'Data that may be processed', paragraphs: ['Depending on how you use the site, the following may be processed:'], bullets: ['technical request logs (IP address, user agent, requested page, date, and time), processed by Cloudflare, which hosts and delivers the site, to operate and protect the service;', 'the address and content of the messages you email me;', 'the email you enter when subscribing to the newsletter through the form on articles, sent directly to Substack;', 'your GitHub account data, if you load the comments and comment through Giscus;', 'technical data received by Amazon when the Books page shows covers hosted by it.'] },
        { title: 'Purposes', paragraphs: ['Data is used to operate and protect the site, reply to messages, and publish the comments you make. I do not sell personal data and I do not profile visitors.'] },
        { title: 'Cookies and local storage', paragraphs: ['The site sets no cookies of its own and does not use IndexedDB. localStorage holds only two items, and only after a gesture of yours: the snake game high score (whoisclebs.snake.hi) and the theme you chose (whoisclebs.theme). sessionStorage holds one item, whoisclebs.hello, so the home page greeting plays only once; it goes away when you close the tab. None of them is sent anywhere, and all of them go away if you clear the site data. The language comes only from the page address (/en/ for English), with no preference saved in your browser. Giscus comments only load when you click "Load comments": before that, no request goes to Giscus or GitHub. After the click, and in the Substack form, those services may use their own cookies and storage under their own policies. Cloudflare may use technical security cookies.'] },
        { title: 'Public GitHub activity', paragraphs: ['The site no longer fetches public GitHub activity and does not show events from the whoisclebs account. The /api/activity route is still published but gets no new data: nothing reads GitHub and no page calls that route. It receives and stores no data about visitors beyond the hosting technical logs described above.'] },
        { title: 'Third-party services', paragraphs: ['Cloudflare (hosting on Cloudflare Workers and protection); Giscus and GitHub (comments, only after the click); Substack (newsletter, if you subscribe); Amazon (covers on the Books page). External links, such as GitHub, LinkedIn, YouTube, and affiliate book links, only send data to those services if you click them. Each service processes data under its own policy.'] },
        { title: 'Legal basis and rights', paragraphs: ['Where applicable (Brazilian Law 13,709/2018, LGPD), processing is based on consent, fulfillment of a request made by you, legitimate interest in security and operations, and compliance with legal obligations. You may request access, correction, or deletion of data related to your contact with this site by emailing hello@whoisclebs.com.'] },
        { title: 'Security', paragraphs: ['Pages are generated at build time and served as static files; the only public dynamic route is /api/activity, which is read-only. Dependencies are audited and there is a public reporting channel at /.well-known/security.txt. The goal is to expose as little as possible and keep a clear reporting path.'] },
        { title: 'Contact', paragraphs: ['For privacy questions, email hello@whoisclebs.com.'] },
      ],
    },
    terms: {
      title: 'Terms of Use',
      description: 'Rules for using whoisclebs.com: editorial content, example code, comments, external links, and contact.',
      updated: 'Last updated: October 1, 2026',
      sections: [
        { title: 'Acceptance', paragraphs: ['By accessing whoisclebs.com, you agree to these terms. If you do not agree, do not use the site. These terms may be updated; the date above shows the version in force.'] },
        { title: 'Nature of the content', paragraphs: ['Published content is editorial, educational, and opinionated. It is not legal, financial, security, investment, or professional advice tailored to your specific context. Use the information with judgment.'] },
        { title: 'Intellectual property', paragraphs: ['Texts, authored images, code, and other published materials belong to the author unless otherwise stated. You may share links to the content. Full reproduction or commercial redistribution requires authorization. Code in public repositories follows each repository license.'] },
        { title: 'Code and examples', paragraphs: ['Code examples are an educational reference, without warranty of operation, suitability, security, or compatibility with specific environments. Review, test, and adapt any snippet before production use.'] },
        { title: 'Comments and community', paragraphs: ['Comments are made through Giscus, with a GitHub account, and only load when you click. When commenting, be respectful, avoid spam, do not publish sensitive data, and do not violate third-party rights. Abusive comments may be hidden or removed.'] },
        { title: 'External and affiliate links', paragraphs: ['The site contains external links and affiliate links. I am not responsible for the content, availability, security, or policies of those services. Affiliate links may generate commission at no additional cost to you.'] },
        { title: 'Contact and newsletter', paragraphs: ['By emailing me, you authorize the use of the message data to reply. The newsletter belongs to Substack: the form on articles sends your email directly there, and unsubscribing follows the Substack mechanism. This site has no contact form of its own.'] },
        { title: 'Limitation of liability', paragraphs: ['The site is provided as is. To the maximum extent permitted by law, there is no guarantee of continuous availability, absence of errors, or suitability of the content for a particular purpose.'] },
        { title: 'Contact', paragraphs: ['For questions about these terms, email hello@whoisclebs.com.'] },
      ],
    },
  },
}
