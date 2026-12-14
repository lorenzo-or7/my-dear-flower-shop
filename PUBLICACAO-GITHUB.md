# Publicar My Dear Flower Shop

## GitHub Pages (protótipo)

1. Crie repositório público vazio `my-dear-flower-shop` na conta `lorenzo-or7`.
2. Extraia este ZIP, abra PowerShell na pasta e execute:

```powershell
git init
git branch -M main
git add .
git commit -m "Initial commit: My Dear Flower Shop prototype"
git remote add origin https://github.com/lorenzo-or7/my-dear-flower-shop.git
git push -u origin main
```

3. Em `Settings > Pages`, selecione **GitHub Actions** na fonte de publicação.
4. Confira em `Actions` o resultado do build e deploy.
5. Site: https://lorenzo-or7.github.io/my-dear-flower-shop/

**Importante:** protótipo não aprovado pela loja. `noindex` foi preservado. Não publicar como site oficial. O arquivo privado `.env` foi excluído; o workflow fornece a URL pública para compartilhamento. Fotos e depoimentos precisam de autorização antes de exposição pública. O código-fonte mantém as fotos e artes de referência usadas no protótipo.
