<?php
/**
 * Registro dei consensi cookie: riceve la scelta dal modulo (POST JSON) e la salva.
 * Risponde 204 senza corpo e senza cookie. Nessun IP salvato: per il limite anti-abuso
 * si usa un contatore temporaneo con l'hash dell'indirizzo, cancellato dopo un'ora.
 *
 * Configurazione: consenso.config.php (vedi consenso.config.example.php), cercato in
 * CONSENSO_CONFIG, nella cartella superiore o in questa.
 */
declare(strict_types=1);

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function fine(int $codice): never
{
    http_response_code($codice);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    fine(405);
}

$percorsi = array_filter([getenv('CONSENSO_CONFIG') ?: null, dirname(__DIR__) . '/consenso.config.php', __DIR__ . '/consenso.config.php']);
$conf = null;
foreach ($percorsi as $p) {
    if (is_file($p)) {
        $conf = require $p;
        break;
    }
}
if (!is_array($conf)) {
    error_log('[consenso] configurazione mancante');
    fine(500);
}

// Stessa origine: il modulo invia dallo stesso sito.
$origine = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origine !== '' && parse_url($origine, PHP_URL_HOST) !== ($_SERVER['HTTP_HOST'] ?? '')) {
    fine(403);
}

$grezzo = file_get_contents('php://input', false, null, 0, 2048);
$d = json_decode((string) $grezzo, true);
if (!is_array($d)) {
    fine(400);
}

$azioni = ['accetta', 'rifiuta', 'chiudi', 'personalizza', 'revoca'];
$valido = is_string($d['id'] ?? null) && preg_match('/^[0-9a-f]{32}$/', $d['id'])
    && is_string($d['sito'] ?? null) && in_array($d['sito'], (array) ($conf['siti'] ?? []), true)
    && is_string($d['versione'] ?? null) && preg_match('/^[A-Za-z0-9_-]{1,40}$/', $d['versione'])
    && is_string($d['informativa'] ?? null) && preg_match('/^[A-Za-z0-9._-]{1,40}$/', $d['informativa'])
    && is_bool($d['statistiche'] ?? null) && is_bool($d['marketing'] ?? null)
    && in_array($d['azione'] ?? null, $azioni, true);
if (!$valido) {
    fine(400);
}

// Limite anti-abuso senza salvare l'IP.
$limite = (int) ($conf['limite_ora'] ?? 300);
$chiave = sys_get_temp_dir() . '/consenso_' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . gmdate('YmdH') . '|' . __FILE__);
$n = (int) @file_get_contents($chiave);
if ($n >= $limite) {
    fine(429);
}
@file_put_contents($chiave, (string) ($n + 1), LOCK_EX);

try {
    $pdo = new PDO($conf['dsn'], $conf['utente'], $conf['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $st = $pdo->prepare('INSERT INTO consensi_cookie (id_casuale, ts, sito, versione_config, versione_informativa, statistiche, marketing, azione)
                         VALUES (?, UTC_TIMESTAMP(), ?, ?, ?, ?, ?, ?)');
    $st->execute([$d['id'], $d['sito'], $d['versione'], $d['informativa'], (int) $d['statistiche'], (int) $d['marketing'], $d['azione']]);
} catch (Throwable $e) {
    error_log('[consenso] ' . $e->getMessage());
    fine(500);
}
fine(204);
