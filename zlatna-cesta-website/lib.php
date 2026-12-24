<?php
// Shared helpers: storage and content validation. No database needed.
const DATA = __DIR__ . '/data';
const UPLOADS = __DIR__ . '/uploads';
const KEEP_VERSIONS = 30;

function default_content(): array {
    return json_decode(file_get_contents(__DIR__ . '/content.default.json'), true);
}

function load_content(): array {
    $d = default_content();
    $raw = is_file(DATA . '/content.json') ? file_get_contents(DATA . '/content.json') : false;
    $c = $raw ? json_decode($raw, true) : null;
    if (!is_array($c)) return $d;
    // A newer release may add keys: fall back to the defaults for those.
    foreach (['settings', 'sections', 'text'] as $k) $c[$k] = ($c[$k] ?? []) + $d[$k];
    return $c;
}

function write_atomic(string $file, string $body): void {
    if (!is_dir(dirname($file)) && !@mkdir(dirname($file), 0755, true)) throw new RuntimeException('Cannot create the ' . basename(dirname($file)) . ' folder. Make the data folder writable for PHP.');
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($tmp, $body, LOCK_EX) !== strlen($body) || !@rename($tmp, $file)) {
        throw new RuntimeException('Cannot write ' . basename($file) . '. Make the data folder writable for PHP.');
    }
}

function bad(string $m): never { throw new InvalidArgumentException($m); }

function str_in($v, int $max, string $name): string {
    if (!is_string($v)) bad("$name must be text.");
    $v = trim(str_replace("\0", '', $v));
    if (!preg_match('//u', $v)) bad("$name has invalid characters.");
    if (preg_match_all('/./us', $v) > $max) bad("$name is longer than $max characters.");
    return $v;
}

function both($v, int $max, string $name): array {
    if (!is_array($v)) bad("$name is missing.");
    $en = str_in($v['en'] ?? '', $max, "$name (English)");
    if ($en === '') bad("$name needs English text.");
    return ['en' => $en, 'sr' => str_in($v['sr'] ?? '', $max, "$name (Serbian)")];
}

function https_url($v, string $name): string {
    $v = str_in($v, 300, $name);
    if ($v !== '' && (!preg_match('~^https://[^\s"\'<>]+$~', $v) || !filter_var($v, FILTER_VALIDATE_URL))) bad("$name must start with https://");
    return $v;
}

function phone($v, string $name): string {
    $v = str_in($v, 30, $name);
    $n = strlen(preg_replace('/\D/', '', $v));
    if (!preg_match('/^\+[\d ()\/-]+$/', $v) || $n < 8 || $n > 15) bad("$name needs the country code, for example +381 60 301 1560.");
    return $v;
}

function image_path($v, string $name): string {
    $v = str_in($v, 80, $name);
    if ($v !== '' && (!preg_match('~^uploads/[a-f0-9]{24}\.(png|jpg|webp)$~', $v) || !is_file(__DIR__ . '/' . $v))) bad("$name: upload the image again.");
    return $v;
}

function rows($v, int $max, string $name): array {
    if (!is_array($v) || !array_is_list($v)) bad("$name list is missing.");
    if (count($v) > $max) bad("$name: at most $max entries.");
    foreach ($v as $x) if (!is_array($x)) bad("$name list is damaged.");
    return $v;
}

// Rebuilds the content from known fields only, so nothing unexpected is stored.
function clean_content($in): array {
    if (!is_array($in)) bad('No content received.');
    $d = default_content();
    $s = is_array($in['settings'] ?? null) ? $in['settings'] : [];
    $out = ['settings' => [
        'phone' => phone($s['phone'] ?? '', 'Phone'),
        'whatsapp' => phone($s['whatsapp'] ?? '', 'WhatsApp'),
        'instagram' => https_url($s['instagram'] ?? '', 'Instagram link'),
        'website' => https_url($s['website'] ?? '', 'Website link'),
        'logo' => image_path($s['logo'] ?? '', 'Logo'),
        'title' => str_in($s['title'] ?? '', 70, 'Browser title') ?: $d['settings']['title'],
        'description' => str_in($s['description'] ?? '', 200, 'Search description'),
    ], 'sections' => [], 'text' => [], 'jobs' => [], 'faq' => [], 'reels' => []];
    foreach ($d['sections'] as $k => $_) $out['sections'][$k] = (bool)($in['sections'][$k] ?? true);
    foreach ($d['text'] as $k => $_) {
        $t = $in['text'][$k] ?? null;
        // The footer note may be emptied; every other text is needed.
        $out['text'][$k] = $k === 'ft'
            ? ['en' => str_in($t['en'] ?? '', 600, 'Footer note'), 'sr' => str_in($t['sr'] ?? '', 600, 'Footer note')]
            : both($t, 600, 'Text "' . $d['text'][$k]['en'] . '"');
    }
    foreach (rows($in['jobs'] ?? null, 40, 'Jobs') as $i => $j) $out['jobs'][] = ['name' => both($j['name'] ?? null, 80, 'Job ' . ($i + 1)), 'show' => (bool)($j['show'] ?? true)];
    foreach (rows($in['faq'] ?? null, 40, 'Questions') as $i => $f) $out['faq'][] = ['q' => both($f['q'] ?? null, 200, 'Question ' . ($i + 1)), 'a' => both($f['a'] ?? null, 1500, 'Answer ' . ($i + 1))];
    foreach (rows($in['reels'] ?? null, 40, 'Reels') as $i => $r) {
        $n = 'Reel ' . ($i + 1);
        $url = str_in($r['url'] ?? '', 500, "$n link");
        if (!preg_match('~^https://(?:www\.)?instagram\.com/(?:[\w.]+/)?(?:reels?|p)/([\w-]+)~', $url, $m)) bad("$n needs an Instagram reel link.");
        $out['reels'][] = ['url' => "https://www.instagram.com/reel/{$m[1]}/", 'views' => str_in($r['views'] ?? '', 8, "$n views"), 'title' => both($r['title'] ?? null, 120, "$n title"), 'cover' => image_path($r['cover'] ?? '', "$n cover"), 'show' => (bool)($r['show'] ?? true)];
    }
    return $out;
}
