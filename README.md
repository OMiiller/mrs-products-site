# MR’s Products — placas NFC e QR Code

## Executar
Na pasta do projeto, execute `node server.mjs` e abra http://localhost:8000. Também funciona com Live Server. Não há instalação ou build do site.

## Organização
- `index.html`: editor no início, preços, apresentação, FAQ e contatos. A oferta de criação de sites saiu da página conforme a revisão do áudio.
- `js/main.js`: contatos e navegação.
- `js/customizer.js`: opções fechadas de cores, renderização, movimentação dos elementos, preços-base e compartilhamento.
- `css/customizer.css`: layout e controles do editor; `style.css` e `expressive.css` preservam a identidade visual.

## Regras da placa
O modelo começa preto com impressão branca e Pix. Permite NFC, QR Code ou ambos. O QR da prévia é ilustrativo. Textos superior/inferior, símbolos e QR podem ser reposicionados por arraste, teclado, posições rápidas e controles horizontal/vertical. Não há desenho livre.

Preto e branco mantêm a base de R$ 49,90 para 1 unidade e R$ 39,97 cada a partir de 2. Reposicionamento não tem adicional. Azul, vermelho, amarelo e verde têm adicional a combinar; disponibilidade e tonalidade são confirmadas no atendimento. O total exibido é a base, sem apresentar adicional ou frete desconhecido como zero.

## Compartilhamento
O botão gera um PNG com frente, lateral e costas, acompanhado do resumo do pedido. Em dispositivos com compartilhamento de arquivos, `navigator.share` abre o menu nativo: o visitante escolhe WhatsApp e o contato e confirma. O site não escolhe silenciosamente o destinatário nem envia mensagens sozinho.

Sem suporte a arquivos, o site baixa o PNG e abre o link wa.me do contato configurado. O visitante anexa o arquivo na conversa. O link “Abrir conversa no WhatsApp” está sempre disponível. Cancelar o compartilhamento não inicia outro envio.

Não há backend, upload ou armazenamento do projeto. A imagem é gerada no navegador. O contato é preservado em `CONTACT`, em `js/main.js`.

## Publicação
As alterações desta revisão ficam locais até aprovação do usuário. Domínio, robots.txt, sitemap.xml e metadados de compartilhamento devem ser completados antes da hospedagem.

## Validação da revisão do áudio
Verificado em Edge: ausência da oferta de sites e de paleta livre, movimento por arraste e teclado, preços-base por quantidade, adicional de cor sem valor inventado, troca entre vistas, exportação de PNG com as três vistas, restauração do modelo e ausência de overflow em 390px. Fluxos de compartilhamento nativo, cancelamento e fallback foram testados com simulação/interceptação, sem envio de mensagens. Desktop, celular e PNG exportado foram inspecionados visualmente. Envio real de arquivos pelo app WhatsApp depende do dispositivo e da confirmação do visitante.
