<?php
// Copia in consenso.config.php (o config-consenso.php) FUORI dalla cartella pubblica,
// oppure in una cartella protetta, e non committarlo: contiene le credenziali del database.
return [
    'dsn'      => 'mysql:host=localhost;dbname=NOME_DB;charset=utf8mb4',
    'utente'   => 'UTENTE',
    'password' => 'PASSWORD',
    // Valori ammessi per «sito» (dalla configurazione del modulo).
    'siti'     => ['www.esempio.it'],
    // Origini da cui il modulo può inviare (schema://host[:porta]). Per un registro su un
    // altro dominio basta aggiungerlo qui: l'endpoint risponde al preflight CORS.
    'origini'  => ['https://www.esempio.it'],
    // Scelte accettate per ora dallo stesso indirizzo (anti-abuso).
    'limite_ora' => 300,
    // Scelte accettate per ora in tutto (anti-abuso con indirizzi a rotazione).
    'limite_globale_ora' => 5000,
    // Segreto casuale per l'hash dell'indirizzo nel contatore anti-abuso (es. bin2hex(random_bytes(16))).
    'sale' => 'CAMBIAMI',
    // Dietro un proxy che mette il proprio indirizzo in REMOTE_ADDR: header con l'indirizzo reale
    // (es. 'HTTP_X_FORWARDED_FOR'). Lasciare vuoto se REMOTE_ADDR è già quello del visitatore.
    'intestazione_ip' => '',
    // Mesi di conservazione; la pulizia gira da sola una volta al giorno.
    'conservazione_mesi' => 24,
];
