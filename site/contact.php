<?php
// Formulaire de contact de ton-io.com.
// 1) envoie la demande à Ton.io  2) envoie un mail de confirmation au visiteur.
// Rien n'est enregistré en base. Compatible PHP 5.6 et plus.

$DESTINATAIRE = 'hello@ton-io.com';     // boîte qui reçoit les demandes (et les réponses au mail de confirmation)
$EXPEDITEUR   = 'hello@ton-io.com';     // adresse du domaine utilisée comme expéditeur
$SIGNATURE    = 'Antoine';              // prénom en bas du mail de confirmation
$MAX_PAR_HEURE = 30;                    // garde-fou contre un envoi en masse
$WEBHOOK_AGENT = '';                    // V2 : adresse (n8n, etc.) à prévenir pour que l'agent rappelle le visiteur. Vide = désactivé.

date_default_timezone_set('Europe/Paris');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function repondre($code, $ok, $erreur = '') {
    http_response_code($code);
    echo json_encode(array('ok' => $ok, 'error' => $erreur));
    exit;
}
function champ($nom, $max, $une_ligne) {
    $v = isset($_POST[$nom]) && is_string($_POST[$nom]) ? $_POST[$nom] : '';
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $v);
    if ($une_ligne) { $v = preg_replace('/[\r\n]+/', ' ', $v); }
    $v = trim($v);
    return function_exists('mb_substr') ? mb_substr($v, 0, $max, 'UTF-8') : substr($v, 0, $max);
}
function sujet($texte) { return '=?UTF-8?B?' . base64_encode($texte) . '?='; }
function envoyer($a, $sujet, $corps, $entetes, $expediteur) {
    $ok = @mail($a, sujet($sujet), $corps, $entetes, '-f' . $expediteur);
    if (!$ok) { $ok = @mail($a, sujet($sujet), $corps, $entetes); }
    return $ok;
}

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') { repondre(405, false, 'methode'); }

// La demande doit venir du site lui-même
$origine = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
$hote = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '';
if ($origine !== '' && parse_url($origine, PHP_URL_HOST) !== preg_replace('/:\d+$/', '', $hote)) { repondre(403, false, 'origine'); }

// Pièges à robots : champ caché rempli, ou formulaire envoyé en moins de 3 secondes.
// On répond « ok » sans rien envoyer, pour ne pas renseigner le robot.
$piege = isset($_POST['site']) ? $_POST['site'] : '';
$duree = isset($_POST['t']) ? (int) $_POST['t'] : 0;
if ($piege !== '' || $duree < 3000) { repondre(200, true); }

$nom      = champ('nom', 120, true);
$activite = champ('activite', 120, true);
$tel      = champ('tel', 40, true);
$email    = champ('email', 160, true);
$message  = champ('msg', 3000, false);
if ($nom === '') { repondre(422, false, 'nom'); }
if (strlen(preg_replace('/\D/', '', $tel)) < 8 || !preg_match('/^[0-9+().\s-]+$/', $tel)) { repondre(422, false, 'tel'); }
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { repondre(422, false, 'email'); }

// Garde-fou : nombre d'envois par heure (aucune donnée personnelle dans ce fichier, seulement des horaires)
$journal = rtrim(sys_get_temp_dir(), '/\\') . '/tonio-contact-' . md5(__FILE__) . '.json';
$envois = array();
if (is_readable($journal)) {
    $lus = json_decode((string) @file_get_contents($journal), true);
    if (is_array($lus)) { foreach ($lus as $h) { if (is_int($h) && $h > time() - 3600) { $envois[] = $h; } } }
}
if (count($envois) >= $MAX_PAR_HEURE) { repondre(429, false, 'trop'); }

// ---------- 1) La demande, pour Ton.io ----------
$corps = "Nouvelle demande depuis le site ton-io.com\r\n\r\n"
       . "Nom : " . $nom . "\r\n"
       . "Activité : " . ($activite !== '' ? $activite : 'non précisée') . "\r\n"
       . "Téléphone : " . $tel . "\r\n"
       . "E-mail : " . $email . "\r\n\r\n"
       . "Appels à confier à l'agent :\r\n" . ($message !== '' ? preg_replace('/\r\n|\r|\n/', "\r\n", $message) : '(non précisé)') . "\r\n\r\n"
       . "-- \r\nEnvoyé le " . date('d/m/Y à H:i') . " depuis le formulaire du site.\r\n"
       . "Un mail de confirmation est parti vers " . $email . ".\r\n";
$entetes = "From: Site Ton.io <" . $EXPEDITEUR . ">\r\n"
         . "Reply-To: " . $email . "\r\n"
         . "MIME-Version: 1.0\r\n"
         . "Content-Type: text/plain; charset=UTF-8\r\n"
         . "Content-Transfer-Encoding: 8bit";
if (!envoyer($DESTINATAIRE, 'Demande de contact Ton.io Voice : ' . $nom, $corps, $entetes, $EXPEDITEUR)) { repondre(500, false, 'envoi'); }

$envois[] = time();
@file_put_contents($journal, json_encode($envois), LOCK_EX);

// ---------- V2 : prévenir l'agent pour qu'il rappelle le visiteur (désactivé tant que $WEBHOOK_AGENT est vide) ----------
if ($WEBHOOK_AGENT !== '') {
    $charge = json_encode(array('nom' => $nom, 'activite' => $activite, 'telephone' => $tel, 'email' => $email, 'message' => $message, 'source' => 'ton-io.com', 'date' => date('c')));
    $contexte = stream_context_create(array('http' => array('method' => 'POST', 'header' => "Content-Type: application/json\r\n", 'content' => $charge, 'timeout' => 4, 'ignore_errors' => true)));
    @file_get_contents($WEBHOOK_AGENT, false, $contexte);
}

// ---------- 2) La confirmation, pour le visiteur ----------
// Seul le prénom est repris (lettres uniquement) : le mail ne peut pas servir à relayer un texte saisi par un tiers.
$prenom = preg_match('/^\p{L}[\p{L}\'’-]{0,29}/u', $nom, $m) ? $m[0] : '';
$titre  = $prenom !== '' ? 'Bien reçu, ' . $prenom . ' !' : 'Votre demande est bien arrivée !';
$objet  = $prenom !== '' ? 'Bien reçu, ' . $prenom . ' : on vous recontacte très vite' : 'Votre demande est bien arrivée chez Ton.io';
$etapes = array(
    array('On lit votre demande', 'Pour arriver préparés à notre échange.'),
    array('On vous appelle', 'Au numéro que vous nous avez laissé, pour comprendre comment arrivent vos demandes et vos appels aujourd\'hui.'),
    array('On vous montre', 'Ce que l\'agent ferait, concrètement, pour votre activité.'),
);
$pied = 'Vous recevez ce message parce que vous avez rempli le formulaire de contact sur ton-io.com. '
      . 'Ton.io est le nom commercial d\'Antoine THOMAS, entrepreneur individuel (EI), SIREN 891 295 826, 3 rue de Pontchin, 62690 Agnières.';

$texte = ($prenom !== '' ? 'Bonjour ' . $prenom . ",\r\n\r\n" : "Bonjour,\r\n\r\n")
       . "Merci pour votre message : il est bien arrivé chez Ton.io, et c'est un humain qui le lit (promis).\r\n\r\n"
       . "La suite, en trois temps :\r\n";
foreach ($etapes as $i => $e) { $texte .= ($i + 1) . '. ' . $e[0] . '. ' . $e[1] . "\r\n"; }
$texte .= "\r\nUn autre numéro où vous joindre, une précision à ajouter ? Répondez simplement à ce mail.\r\n\r\n"
        . "À très vite,\r\n" . $SIGNATURE . "\r\nTon.io\r\nhttps://ton-io.com\r\n\r\n-- \r\n" . $pied . "\r\n";

$lignes = '';
foreach ($etapes as $i => $e) {
    $lignes .= '<tr><td width="40" valign="top" style="padding:0 14px 18px 0;"><div style="width:36px;height:36px;line-height:36px;border-radius:18px;background:#2BB287;color:#07263D;font-weight:bold;font-size:16px;text-align:center;">' . ($i + 1) . '</div></td>'
             . '<td valign="top" style="padding:0 0 18px;font-size:16px;line-height:1.5;color:#4B6272;"><b style="color:#0C2A3F;">' . htmlspecialchars($e[0], ENT_QUOTES, 'UTF-8') . '</b><br>' . htmlspecialchars($e[1], ENT_QUOTES, 'UTF-8') . '</td></tr>';
}
$html = '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ton.io</title></head>'
      . '<body style="margin:0;padding:0;background:#F5F8F6;">'
      . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F5F8F6;"><tr><td align="center" style="padding:24px 12px;">'
      . '<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;font-family:Helvetica,Arial,sans-serif;color:#0C2A3F;">'
      . '<tr><td style="background:#07263D;padding:22px 32px;font-size:26px;font-weight:bold;color:#ffffff;letter-spacing:-0.5px;">Ton<span style="color:#2BB287;">.</span>io <span style="font-size:15px;font-weight:normal;color:#a9c2cc;letter-spacing:0;">Voice</span></td></tr>'
      . '<tr><td style="height:5px;line-height:5px;font-size:0;background:#2BB287;">&nbsp;</td></tr>'
      . '<tr><td style="padding:34px 32px 6px;">'
      . '<p style="margin:0 0 14px;font-size:28px;line-height:1.2;font-weight:bold;color:#0C2A3F;">' . htmlspecialchars($titre, ENT_QUOTES, 'UTF-8') . '</p>'
      . '<p style="margin:0 0 26px;font-size:17px;line-height:1.55;color:#4B6272;">Merci pour votre message&nbsp;: il est bien arrivé chez Ton.io, et c\'est un humain qui le lit (promis).</p>'
      . '<p style="margin:0 0 16px;font-size:17px;line-height:1.4;font-weight:bold;color:#0C2A3F;">La suite, en trois temps</p>'
      . '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">' . $lignes . '</table>'
      . '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td style="padding:16px 18px;border-radius:12px;background:#D6EBE1;font-size:16px;line-height:1.5;color:#0C2A3F;">Un autre numéro où vous joindre, une précision à ajouter&nbsp;? Répondez simplement à ce mail.</td></tr></table>'
      . '<p style="margin:26px 0 28px;font-size:17px;line-height:1.55;color:#0C2A3F;">À très vite,<br><b>' . htmlspecialchars($SIGNATURE, ENT_QUOTES, 'UTF-8') . '</b><br><a href="https://ton-io.com" style="color:#127456;">Ton.io</a></p>'
      . '</td></tr>'
      . '<tr><td style="padding:18px 32px;background:#F5F8F6;border-top:1px solid #D3DED9;font-size:12px;line-height:1.5;color:#4B6272;">' . htmlspecialchars($pied, ENT_QUOTES, 'UTF-8') . '</td></tr>'
      . '</table></td></tr></table></body></html>';

$borne = 'tonio-' . md5(uniqid('', true));
$corps2 = "--" . $borne . "\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($texte))
        . "--" . $borne . "\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html))
        . "--" . $borne . "--\r\n";
$entetes2 = "From: Ton.io <" . $EXPEDITEUR . ">\r\n"
          . "Reply-To: " . $DESTINATAIRE . "\r\n"
          . "MIME-Version: 1.0\r\n"
          . "Content-Type: multipart/alternative; boundary=\"" . $borne . "\"";
envoyer($email, $objet, $corps2, $entetes2, $EXPEDITEUR);   // si ce mail échoue, la demande est quand même partie

repondre(200, true);
