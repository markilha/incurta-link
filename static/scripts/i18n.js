(function() {
  const storageKey = "kutt-language";
  const translations = {
    "Welcome,": "Bem-vindo(a),",
    "Settings": "Configurações",
    "Log in": "Entrar",
    "Log out": "Sair",
    "Log in / Sign up": "Entrar / Criar conta",
    "Admin": "Administração",
    "Report": "Denunciar",
    "Report abuse": "Denunciar abuso",
    "Shorten": "Encurtar",
    "Shorten URL": "Encurtar URL",
    "Recent shortened links.": "Links encurtados recentemente.",
    "Original URL": "URL original",
    "Created at": "Criado em",
    "Short link": "Link curto",
    "Views": "Acessos",
    "Search...": "Buscar...",
    "Show advanced options": "Mostrar opções avançadas",
    "Domain:": "Domínio:",
    "Password:": "Senha:",
    "Expire in:": "Expira em:",
    "Description:": "Descrição:",
    "Custom address...": "Endereço personalizado...",
    "Description...": "Descrição...",
    "Password...": "Senha...",
    "Custom domain": "Domínio personalizado",
    "Add domain": "Adicionar domínio",
    "Address:": "Endereço:",
    "Homepage (Optional):": "Página inicial (opcional):",
    "Homepage URL": "URL da página inicial",
    "Cancel": "Cancelar",
    "API": "API",
    "Generate key": "Gerar chave",
    "Regenerate key": "Gerar nova chave",
    "Change password": "Alterar senha",
    "Enter your current password and a new password to change it to.": "Digite sua senha atual e a nova senha.",
    "Current password:": "Senha atual:",
    "Current password...": "Senha atual...",
    "New password:": "Nova senha:",
    "New password...": "Nova senha...",
    "Update": "Atualizar",
    "Delete account": "Excluir conta",
    "Delete": "Excluir",
    "Language": "Idioma",
    "Language:": "Idioma:",
    "Choose the language used by this browser.": "Escolha o idioma usado neste navegador.",
    "Link has been copied to clipboard.": "Link copiado.",
    "Copy": "Copiar",
    "Stats": "Estatísticas",
    "Edit": "Editar",
    "Delete link": "Excluir link",
    "Save": "Salvar",
    "Save changes": "Salvar alterações",
    "Loading...": "Carregando...",
    "No links found.": "Nenhum link encontrado.",
    "No results found.": "Nenhum resultado encontrado.",
    "Sign up": "Criar conta",
    "Email:": "E-mail:",
    "Email...": "E-mail...",
    "Forgot password?": "Esqueceu a senha?",
    "Remember me": "Manter conectado",
    "Cut your links": "Encurte seus links",
    "shorter": "ainda mais",
    "Paste your long URL": "Cole sua URL longa",
    "target": "destino",
    "2 minutes/hours/days": "2 minutos/horas/dias",
    "Change email": "Alterar e-mail",
    "Enter your password and a new email address to change your email address.": "Digite sua senha e o novo endereço de e-mail.",
    "New email address:": "Novo endereço de e-mail:",
    "Read API docs.": "Leia a documentação da API.",
    "In additional to this website, you can use the API to create, delete and": "Além deste site, você pode usar a API para criar, excluir e",
    "get shortened URLs. If you're not familiar with API, don't generate the key.": "obter URLs encurtadas. Se não conhece a API, não gere uma chave.",
    "DO NOT share this key on the client side of your website.": "NÃO compartilhe esta chave no lado público do seu site.",
    "You can set a custom domain for your short URLs, so instead of": "Você pode usar um domínio personalizado nos links curtos. Assim, em vez de",
    "you can have": "você pode usar",
    "Point your domain's A record to": "Aponte o registro A do seu domínio para",
    "our": "nosso",
    "IP address": "endereço IP",
    "or your subdomain's CNAME record to": "ou o registro CNAME do subdomínio para",
    "If you're using": "Se estiver usando",
    "make sure to use": "selecione o modo",
    "DNS only": "Somente DNS",
    "mode for your subdomain.": "para o subdomínio.",
    "Then, add the domain via the form below:": "Depois, adicione o domínio pelo formulário abaixo:",
    "then add the domain via the form below:": "e adicione o domínio pelo formulário abaixo:",
    "If you leave homepage empty,": "Se deixar a página inicial vazia,",
    "will be redirected to": "será redirecionado para",
    "Expires in": "Expira em",
    "Password": "Senha",
    "Passwod:": "Senha:",
    "Homepage": "Página inicial",
    "Links": "Links",
    "Domains": "Domínios",
    "Users": "Usuários",
  };

  function translateText(text) {
    const leading = text.match(/^\s*/)?.[0] || "";
    const trailing = text.match(/\s*$/)?.[0] || "";
    let translated = text.slice(leading.length, text.length - trailing.length);
    if (!translated) return text;

    Object.entries(translations)
      .sort(([a], [b]) => b.length - a.length)
      .forEach(([source, target]) => {
        const pattern = source
          .split(/\s+/)
          .map(part => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
          .join("\\s+");
        translated = translated.replace(new RegExp(pattern, "g"), target);
      });

    return leading + translated + trailing;
  }

  function applyLanguage(language, root) {
    const portuguese = language === "pt-BR";
    document.documentElement.lang = portuguese ? "pt-BR" : "en";
    document.title = translateText(document.title);
    const select = document.getElementById("language-select");
    if (select) select.value = language;
    if (!portuguese) return;

    const scope = root || document.body;
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach(node => {
      if (node.parentElement?.closest("[data-no-translate='true']")) return;
      node.nodeValue = translateText(node.nodeValue);
    });

    scope.querySelectorAll?.("[placeholder], [title], [aria-label]").forEach(element => {
      if (element.closest("[data-no-translate='true']")) return;
      ["placeholder", "title", "aria-label"].forEach(attribute => {
        const value = element.getAttribute(attribute);
        if (value) element.setAttribute(attribute, translateText(value));
      });
    });
  }

  const language = localStorage.getItem(storageKey) || "en";
  applyLanguage(language);

  document.addEventListener("change", event => {
    if (event.target.id !== "language-select") return;
    localStorage.setItem(storageKey, event.target.value);
    if (event.target.value === "en") {
      window.location.reload();
      return;
    }
    applyLanguage(event.target.value);
  });

  document.addEventListener("htmx:afterSwap", event => {
    if (localStorage.getItem(storageKey) === "pt-BR") {
      applyLanguage("pt-BR", event.detail.target);
    }
  });
})();
