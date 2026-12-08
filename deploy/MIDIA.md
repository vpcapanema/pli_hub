# Publicacao do acervo PLI

A pasta `midia/` versiona a edicao de dezembro de 2026 para a rota publica `/midia/`.
O deploy do container do Hub em `/pli-hub/` e independente.

Antes de publicar na VM, confirme o diretorio servido pelo Nginx e faca um backup.
Sobreponha o conteudo de `midia/` a raiz dessa rota sem excluir arquivos do
acervo anterior. ZIPs, galerias e videos historicos continuam referenciados
pelas paginas de outubro. Exclua `.gitattributes` da copia para o servidor.
Valide a entrada, o inventario e os downloads no endereco publico.
