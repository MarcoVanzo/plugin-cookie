<?php
/**
 * Cancella le registrazioni oltre `conservazione_mesi` (predefinito 24). L'endpoint lo fa già
 * da solo; questo script serve a chi ha un cron e vuole una pulizia certa: php pulizia.php
 * Non esporre via web: va fuori dalla cartella pubblica o protetto da .htaccess.
 * Esce con codice 1 (e lo scrive su stderr) se qualcosa va storto, così il cron se ne accorge.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
// Stesso ordine di consenso.php.
$percorsi = array_filter([getenv('CONSENSO_CONFIG') ?: null,
    __DIR__ . '/consenso.config.php', __DIR__ . '/config-consenso.php',
    dirname(__DIR__) . '/consenso.config.php', dirname(__DIR__) . '/config-consenso.php']);
$conf = null;
foreach ($percorsi as $p) {
    if (@is_file($p)) {
        $conf = require $p;
        break;
    }
}
if (!is_array($conf)) {
    fwrite(STDERR, "consenso: configurazione mancante\n");
    exit(1);
}
try {
    $pdo = new PDO($conf['dsn'], $conf['utente'] ?? null, $conf['password'] ?? null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 3]);
    $mesi = max(1, (int) ($conf['conservazione_mesi'] ?? 24));
    $st = $pdo->prepare('DELETE FROM consensi_cookie WHERE ts < ?');
    $st->execute([gmdate('Y-m-d H:i:s', strtotime("-$mesi months"))]);
    echo 'consensi_cookie: cancellate ' . $st->rowCount() . " righe oltre i $mesi mesi\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'consenso: ' . $e->getMessage() . "\n");
    exit(1);
}
