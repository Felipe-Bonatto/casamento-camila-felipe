# Camila, Felipe e Lipi — Lista de presentes

Casamento: 22 de janeiro de 2027. Site estático em HTML, CSS e JavaScript, sem dependências remotas ou necessidade de backend.

A versão apresenta a nova imagem do trio, 17 presentes divididos em quatro categorias e a opção de valor livre. Os nomes e valores seguem a arte enviada. A identidade de recebimento e a lógica Pix da versão anterior foram preservadas.

## Como abrir e publicar

1. Extraia todo o ZIP, mantendo os arquivos e a pasta `assets` juntos.
2. Abra `index.html` no navegador para visualizar. Para testar por HTTP local, execute `python -m http.server 8000` na pasta e acesse `http://localhost:8000/`.
3. Publique o conteúdo da pasta em uma hospedagem estática com HTTPS (por exemplo, GitHub Pages, Netlify ou Vercel). HTTPS é recomendado também para o botão de cópia.
4. Após definir o endereço público, substitua os valores de `og:image` e `twitter:image` em `index.html` pela URL HTTPS absoluta de `assets/compartilhamento.jpg`. Exemplo ilustrativo: `https://SEU-DOMINIO/assets/compartilhamento.jpg` (inclua o caminho do projeto, se houver). Opcionalmente, adicione `og:url` com a URL final da página. A imagem de 1200 × 630 já está pronta. Teste a prévia compartilhando o link; aplicativos podem manter prévias antigas em cache.
5. O site conserva `noindex,nofollow` para desencorajar indexação por buscadores; isso não é controle de acesso. Quem tiver o link poderá visitar a página e ler os dados públicos do Pix.

## Pagamentos

- O arquivo `assets/qr-code.jpeg` é a imagem original enviada. Foi decodificado e seu checksum CRC16 conferido. Contém um Pix estático com chave aleatória, nome da recebedora Camila de Campos Persuhn e sem valor definido.
- Ao escolher um presente, o site gera um QR Pix com o valor em reais e recalcula o CRC16. O botão Copiar Pix copia o mesmo payload exibido no QR.
- O botão “Usar QR Code original (sem valor)” alterna para a imagem enviada e para o código correspondente, sem valor preenchido. Nesse caso, o convidado informa o valor no aplicativo bancário.
- O valor livre permite centavos e valida a entrada. As contribuições são simbólicas, em dinheiro, e não representam a compra de produtos físicos.
- Não existe API bancária, confirmação automática, armazenamento de dados dos convidados ou controle de presentes pagos. O botão de cópia não efetua transferência. O recebimento deve ser conferido no extrato bancário.
- Antes de distribuir o link, teste em seu aplicativo bancário os dois modos de QR Code e o Pix Copia e Cola. Confira o nome real do titular, a conta destinatária e o valor; faça uma transferência de pequeno valor se desejar. O teste técnico não confirma a titularidade nem se a chave continua ativa.
- Se mudar a chave ou a conta, substitua a imagem e atualize `ORIGINAL_PIX` em `presentes.js` com o payload correspondente. Atualize também o nome da recebedora em `index.html`. Não use dados bancários secretos no código.

## Arquivos

- `index.html`: estrutura, conteúdo e metadados de compartilhamento.
- `casal.css`: identidade visual original e ajustes de responsividade.
- `presentes.js`: catálogo, valores, geração Pix, cópia e mensagens.
- `assets/qr.js`: biblioteca de QR Code já incluída no projeto original.
- `assets/qr-code.jpeg`: QR original.
- `assets/compartilhamento.jpg`: imagem para prévia do link.
- Demais arquivos de `assets/`: ilustrações e tipografia do projeto original.

## Verificações técnicas

Esta revisão preserva a lógica Pix estático da versão anterior, com validação do valor e CRC16. Foram verificadas a estrutura dos 17 novos presentes, a geração de códigos Pix de todos os valores, a opção de valor livre, o código original e as referências dos arquivos locais. O layout inclui regras específicas para telas pequenas, celulares, tablets e monitores, mas a renderização em navegador não pôde ser repetida no ambiente atual. Antes de publicar, teste a aparência em seus aparelhos, confira o Pix no app do banco e atualize as URLs da imagem de compartilhamento.
