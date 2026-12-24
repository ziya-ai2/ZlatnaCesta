<?php
// Admin API. Every action except status, setup and login needs a signed-in session and its CSRF token.
require __DIR__ . '/lib.php';
const CONFIG = DATA . '/config.php';
const MAX_TRIES = 5;
const LOCK_SECONDS = 900;
const IDLE_SECONDS = 7200;

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function out(array $a, int $code = 200): never { http_response_code($code); echo json_encode($a, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function fail(string $m, int $code = 400): never { out(['error' => $m], $code); }

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (int)($_SERVER['SERVER_PORT'] ?? 0) === 443;
ini_set('session.use_strict_mode', '1');
session_name('zcadmin');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
session_start();
if (!empty($_SESSION['ok']) && time() - ($_SESSION['at'] ?? 0) > IDLE_SECONDS) $_SESSION = [];

$config = is_file(CONFIG) ? require CONFIG : null;
// A password change signs out every other session.
if (!empty($_SESSION['ok']) && (!$config || !hash_equals($_SESSION['pw'] ?? '', hash('sha256', $config['hash'])))) $_SESSION = [];

function save_config(string $password): string {
    if (strlen($password) < 12) fail('Use at least 12 characters for the password.');
    if (strlen($password) > 200) fail('Use at most 200 characters for the password.');
    // Pre-hashed so bcrypt's 72-byte limit does not cut a long password.
    $hash = password_hash(base64_encode(hash('sha256', $password, true)), PASSWORD_DEFAULT);
    write_atomic(CONFIG, "<?php\nreturn " . var_export(['hash' => $hash], true) . ";\n");
    if (function_exists('opcache_invalidate')) @opcache_invalidate(CONFIG, true);
    return $hash;
}
function check(string $password, string $hash): bool { return password_verify(base64_encode(hash('sha256', $password, true)), $hash); }
function version(): string { return is_file(DATA . '/content.json') ? hash_file('sha256', DATA . '/content.json') : 'default'; }
function state(): array { return ['in' => true, 'csrf' => $_SESSION['csrf'], 'content' => load_content(), 'version' => version()]; }
function sign_in(string $hash): array {
    session_regenerate_id(true);
    $_SESSION = ['ok' => true, 'at' => time(), 'csrf' => bin2hex(random_bytes(24)), 'pw' => hash('sha256', $hash)];
    return state();
}

// Counts a try before the password is checked, under a lock, so parallel guesses are counted too.
function count_try(bool $clear = false): void {
    $guard = "<?php exit; ?>\n";
    if (!is_dir(DATA)) @mkdir(DATA, 0755, true);
    $f = @fopen(DATA . '/tries.php', 'c+');
    if (!$f) fail('Make the data folder writable for PHP.', 500);
    flock($f, LOCK_EX);
    $all = json_decode(substr((string)stream_get_contents($f), strlen($guard)), true) ?: [];
    $all = array_filter($all, fn($t) => $t[1] > time() - LOCK_SECONDS);
    $me = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
    $n = $all[$me][0] ?? 0;
    $locked = !$clear && $n >= MAX_TRIES;
    if ($clear) unset($all[$me]); elseif (!$locked) $all[$me] = [$n + 1, time()];
    ftruncate($f, 0); rewind($f);
    fwrite($f, $guard . json_encode($all));
    fclose($f);
    if ($locked) fail('Too many wrong tries. Wait 15 minutes and try again.', 429);
}

$a = $_GET['a'] ?? '';
if ($a === 'status') {
    if (!empty($_SESSION['ok'])) out(state());
    out(['in' => false, 'setup' => !$config]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Use POST.', 405);
$in = [];
if ($a !== 'upload') {
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) fail('Send JSON.', 415);
    $raw = file_get_contents('php://input', false, null, 0, 1000001);
    if (strlen($raw) > 1000000) fail('Too much content.', 413);
    $in = json_decode($raw, true);
    if (!is_array($in)) fail('The request was not valid JSON.');
}
$pw = is_string($in['password'] ?? null) ? $in['password'] : '';

try {
    if ($a === 'setup') {
        if ($config) fail('The panel is already set up. Sign in.', 409);
        count_try();
        $code = is_file(__DIR__ . '/setup-code.php') ? require __DIR__ . '/setup-code.php' : '';
        if (!is_string($code) || strlen($code) < 12 || !is_string($in['code'] ?? null) || !hash_equals($code, trim($in['code']))) fail('That setup code does not match the one in setup-code.php.', 403);
        $hash = save_config($pw);
        count_try(true);
        out(sign_in($hash));
    }
    if ($a === 'login') {
        if (!$config) fail('Set up the panel first.', 409);
        count_try();
        if (!check($pw, $config['hash'])) fail('Wrong password.', 403);
        count_try(true);
        out(sign_in($config['hash']));
    }

    if (empty($_SESSION['ok'])) fail('Your session ended. Sign in again to continue.', 401);
    if (!hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF'] ?? '')) fail('Reload the page and try again.', 403);
    $_SESSION['at'] = time();

    if ($a === 'logout') { $_SESSION = []; session_destroy(); out(['in' => false]); }

    if ($a === 'password') {
        count_try();
        if (!check(is_string($in['old'] ?? null) ? $in['old'] : '', $config['hash'])) fail('The current password is wrong.', 403);
        count_try(true);
        out(sign_in(save_config($pw)));
    }

    if ($a === 'save') {
        $clean = clean_content($in['content'] ?? null);
        $lock = @fopen(DATA . '/save.lock', 'c') ?: throw new RuntimeException('Make the data folder writable for PHP.');
        flock($lock, LOCK_EX);
        if (empty($in['force']) && ($in['version'] ?? '') !== version()) out(['error' => 'Someone else published changes while you were editing.', 'conflict' => true], 409);
        // Keep the version being replaced, so it can be restored.
        write_atomic(DATA . '/versions/' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.json', json_encode(load_content(), JSON_UNESCAPED_UNICODE));
        $old = glob(DATA . '/versions/*.json') ?: [];
        sort($old);
        foreach (array_slice($old, 0, max(0, count($old) - KEEP_VERSIONS)) as $f) unlink($f);
        write_atomic(DATA . '/content.json', json_encode($clean, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
        out(['content' => $clean, 'version' => version()]);
    }

    if ($a === 'versions') {
        $list = array_map(fn($f) => basename($f, '.json'), glob(DATA . '/versions/*.json') ?: []);
        rsort($list);
        out(['versions' => $list]);
    }
    if ($a === 'version') {
        $id = is_string($in['id'] ?? null) ? $in['id'] : '';
        if (!preg_match('/^\d{8}-\d{6}-[a-f0-9]{6}$/D', $id) || !is_file($f = DATA . "/versions/$id.json")) fail('That version no longer exists.', 404);
        out(['content' => json_decode(file_get_contents($f), true)]);
    }

    if ($a === 'upload') {
        $f = $_FILES['image'] ?? null;
        if (!$f || is_array($f['error']) || $f['error'] !== UPLOAD_ERR_OK) fail('The image did not arrive. It may be larger than the server allows.');
        if ($f['size'] > 4000000) fail('Use an image under 4 MB.');
        $type = @getimagesize($f['tmp_name'])[2] ?? 0;
        $ext = [IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_WEBP => 'webp'][$type] ?? fail('Use a PNG, JPG or WebP image.');
        if (!is_dir(UPLOADS)) @mkdir(UPLOADS, 0755, true);
        $name = bin2hex(random_bytes(12)) . '.' . $ext;
        if (!@move_uploaded_file($f['tmp_name'], UPLOADS . '/' . $name)) fail('Cannot store the image. Make the uploads folder writable for PHP.', 500);
        out(['path' => "uploads/$name"]);
    }
    fail('Unknown action.', 404);
} catch (InvalidArgumentException $e) {
    fail($e->getMessage(), 422);
} catch (Throwable $e) {
    error_log('Zlatna Cesta admin: ' . $e);
    fail($e instanceof RuntimeException ? $e->getMessage() : 'The server could not finish this. Details are in the PHP error log.', 500);
}
