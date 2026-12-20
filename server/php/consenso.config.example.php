<?php
// Copia in consenso.config.php FUORI dalla cartella pubblica (o proteggilo da .htaccess)
// e non committarlo: contiene le credenziali del database.
return [
    'dsn'      => 'mysql:host=localhost;dbname=NOME_DB;charset=utf8mb4',
    'utente'   => 'UTENTE',
    'password' => 'PASSWORD',
    'siti'     => ['www.esempio.it'],   // valori ammessi per «sito» (dalla configurazione del modulo)
    'limite_ora' => 300,                 // scelte accettate per ora dallo stesso indirizzo (anti-abuso)
];
