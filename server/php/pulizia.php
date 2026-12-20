<?php
/**
 * Cancella le registrazioni più vecchie di 24 mesi. Da lanciare una volta al mese
 * (cron dell'hosting o GitHub Actions): php pulizia.php
 * Non esporre via web: va fuori dalla cartella pubblica o protetto da .htaccess.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
$conf = require (getenv('CONSENSO_CONFIG') ?: dirname(__DIR__) . '/consenso.config.php');
$pdo = new PDO($conf['dsn'], $conf['utente'], $conf['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$n = $pdo->exec('DELETE FROM consensi_cookie WHERE ts < UTC_TIMESTAMP() - INTERVAL 24 MONTH');
echo "consensi_cookie: cancellate $n righe oltre i 24 mesi\n";
