<?php
// Public page: site.html filled with the saved content.
require __DIR__ . '/lib.php';
$c = load_content();
$json = json_encode($c, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
$h = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8');
$html = file_get_contents(__DIR__ . '/site.html');
// Write the English text into the HTML so search engines and link previews see it.
$html = preg_replace_callback('/(data-i="(\w+)"[^>]*>)[^<]*/', fn($m) => $m[1] . $h($c['text'][$m[2]]['en'] ?? ''), $html);
$html = preg_replace_callback('/<title>.*?<\/title>/s', fn() => '<title>' . $h($c['settings']['title']) . '</title>', $html, 1);
$html = preg_replace_callback('/(<meta name="description" content=")[^"]*/', fn($m) => $m[1] . $h($c['settings']['description']), $html, 1);
$html = preg_replace_callback('/(<script type="application\/json" id="content">).*?(<\/script>)/s', fn($m) => $m[1] . $json . $m[2], $html, 1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src data:; img-src 'self' data:; frame-src https://www.instagram.com; frame-ancestors 'self'; base-uri 'none'; form-action 'self'");
echo $html;
