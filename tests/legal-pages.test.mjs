import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const dist = new URL("../dist/", import.meta.url);

async function page(path) {
  return readFile(new URL(path, dist), "utf8");
}

test("the home page links to Matchzada documents and keeps Just a Hero as an external prototype", async () => {
  const html = await page("index.html");
  assert.match(html, /\/jogos\/matchzada\/termos\.html/);
  assert.match(html, /\/jogos\/matchzada\/privacidade\.html/);
  assert.match(html, /andreilarr\.itch\.io\/just-a-hero/);
  assert.doesNotMatch(html, /\/jogos\/just-a-hero\/termos\.html/);
});

test("legacy terms URL keeps a working path to Matchzada terms", async () => {
  const html = await page("termos.html");
  assert.match(html, /\/jogos\/matchzada\/termos\.html/);
  assert.doesNotMatch(html, /adsbygoogle\.js/);
});

test("Matchzada terms are a final product-specific document", async () => {
  const html = await page("jogos/matchzada/termos.html");
  assert.match(html, /Matchzada/);
  assert.match(html, /não exibe anúncios no aplicativo/i);
  assert.doesNotMatch(html, /poderá exibir publicidade comercial/i);
  assert.doesNotMatch(html, /RASCUNHO|NÃO PUBLICAR|\[inserir|aguardam confirmação/i);
  assert.match(html, /Versão 1\.0/);
  assert.match(html, /Política de Privacidade do Matchzada/);
});

test("Matchzada privacy policy is final, product-specific, and linked from the app flow", async () => {
  const html = await page("jogos/matchzada/privacidade.html");
  assert.match(html, /Política de Privacidade.*Matchzada/s);
  assert.doesNotMatch(html, /RASCUNHO|NÃO PUBLICAR|\[inserir|ainda precisa|serão confirmados/i);
  assert.match(html, /\/privacidade\.html/);
  assert.match(html, /progresso.*armazenamento privado do aplicativo/i);
  assert.match(html, /Play Age Signals/i);
  assert.match(html, /Play Games/i);
  assert.match(html, /não exibe anúncios.*não oferece compras/i);
  assert.match(html, /mailto:/);
  assert.doesNotMatch(html, /Av\. Manoel Antônio Peres|\+55 53 99179-4427/);
});

test("the site has a final privacy notice linked from its home page", async () => {
  const home = await page("index.html");
  const privacy = await page("privacidade.html");
  assert.match(home, /href="\/privacidade\.html"/);
  assert.match(privacy, /Política de Privacidade.*CloudyArc Games/s);
  assert.doesNotMatch(privacy, /RASCUNHO|NÃO PUBLICAR|\[inserir|serão confirmados/i);
  assert.match(privacy, /AdSense/);
  assert.match(privacy, /GitHub Pages/);
  assert.match(privacy, /mailto:/);
  assert.doesNotMatch(privacy, /Av\. Manoel Antônio Peres|\+55 53 99179-4427/);
});

test("Just a Hero draft terms are not included in the public build", async () => {
  await assert.rejects(page("jogos/just-a-hero/termos.html"), { code: "ENOENT" });
});

test("the site uses the AdSense verification meta tag without loading ad scripts", async () => {
  const layout = await readFile(new URL("../src/layouts/SiteLayout.astro", import.meta.url), "utf8");
  const html = await page("index.html");
  assert.match(layout, /google-adsense-account/);
  assert.doesNotMatch(layout, /adsbygoogle\.js/);
  assert.match(html, /google-adsense-account/);
  assert.doesNotMatch(html, /adsbygoogle\.js/);
  assert.doesNotMatch(html, /<ins[^>]+adsbygoogle/);
});
