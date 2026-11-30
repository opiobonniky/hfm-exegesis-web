<?php
declare(strict_types=1);

// The launch endpoint runs under SiteGround's PHP handler. Configuration and
// rate-limit state live one level above the domain's public_html.
const LAUNCH_MESSAGES = [
    'subscribed' => 'You’re on the list! We’ll send you an email when the Exegesis Project app is ready.',
    'pending' => 'Check your inbox to confirm your signup.',
    'received' => 'If this address can receive launch updates, you’ll hear from us.',
    'invalid' => 'Enter a valid email address.',
    'limited' => 'Too many attempts. Please wait a few minutes and try again.',
    'retry' => 'We couldn’t complete your signup. Please try again.',
];

function launchResponse(int $status, string $result): never
{
    http_response_code($status);
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    if (str_contains($accept, 'text/html') && !str_contains($accept, 'application/json')) {
        header('Content-Type: text/html; charset=utf-8');
        $message = htmlspecialchars(LAUNCH_MESSAGES[$result], ENT_QUOTES, 'UTF-8');
        echo '<!doctype html><html lang="en"><meta charset="utf-8">'
            . '<meta name="viewport" content="width=device-width, initial-scale=1">'
            . '<meta name="robots" content="noindex"><title>Launch signup | Exegesis Project</title>'
            . "<main><h1>Launch signup</h1><p>{$message}</p>"
            . '<p><a href="./#launch-updates">Back to the launch page</a></p></main></html>';
    } else {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['result' => $result]);
    }
    exit;
}

function launchRateLimit(string $path, string $address): void
{
    $file = @fopen($path, 'c+');
    if ($file === false) throw new RuntimeException('Rate-limit storage unavailable');
    try {
        if (!flock($file, LOCK_EX)) throw new RuntimeException('Rate-limit storage unavailable');
        $now = time();
        $bucket = json_decode(stream_get_contents($file), true);
        if (!is_array($bucket) || ($bucket['expires'] ?? 0) <= $now) {
            $bucket = ['expires' => $now + 900, 'attempts' => []];
        }
        $key = hash('sha256', $address);
        $count = $bucket['attempts'][$key] ?? 0;
        if ($count >= 10 || (!isset($bucket['attempts'][$key]) && count($bucket['attempts']) >= 1000)) {
            header('Retry-After: ' . max(1, $bucket['expires'] - $now));
            launchResponse(429, 'limited');
        }
        $bucket['attempts'][$key] = $count + 1;
        $data = json_encode($bucket, JSON_THROW_ON_ERROR);
        if (!rewind($file) || !ftruncate($file, 0) || fwrite($file, $data) !== strlen($data) || !fflush($file)) {
            throw new RuntimeException('Rate-limit storage unavailable');
        }
    } finally {
        fclose($file);
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    launchResponse(405, 'invalid');
}

$private = dirname(rtrim($_SERVER['DOCUMENT_ROOT'] ?? __DIR__, '/')) . '/launch-private';
$config = @parse_ini_file($private . '/.env', false, INI_SCANNER_RAW);
$origin = $config['LAUNCH_ORIGIN'] ?? 'https://exegesisproject.org';
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($requestOrigin !== $origin) launchResponse(403, 'invalid');

$type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '', 2)[0]));
if (!in_array($type, ['application/json', 'application/x-www-form-urlencoded'], true)) {
    launchResponse(415, 'invalid');
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 2048) launchResponse(413, 'invalid');
$raw = file_get_contents('php://input', false, null, 0, 2049);
if ($raw === false || strlen($raw) > 2048) launchResponse(413, 'invalid');
if ($type === 'application/json') {
    $fields = json_decode($raw, true);
} else {
    parse_str($raw, $fields);
}
$email = $fields['email'] ?? '';
$email = is_string($email) ? strtolower(trim($email)) : '';
if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) launchResponse(400, 'invalid');

$key = $config['LAUNCH_MAILCHIMP_API_KEY'] ?? '';
$audience = $config['LAUNCH_MAILCHIMP_AUDIENCE_ID'] ?? '';
$optIn = $config['LAUNCH_OPT_IN'] ?? 'single';
if (!preg_match('/-(us\d+)$/D', $key, $region)
    || !preg_match('/^[a-z0-9]+$/iD', $audience)
    || !in_array($optIn, ['single', 'double'], true)
    || !function_exists('curl_init')) {
    launchResponse(503, 'retry');
}

try {
    launchRateLimit($private . '/signup-rate-limit.json', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $status = $optIn === 'double' ? 'pending' : 'subscribed';
    $curl = curl_init("https://{$region[1]}.api.mailchimp.com/3.0/lists/{$audience}/members");
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_USERPWD => "launch:{$key}",
        CURLOPT_HTTPAUTH => CURLAUTH_BASIC,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode(['email_address' => $email, 'status' => $status], JSON_THROW_ON_ERROR),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 8,
    ]);
    $body = curl_exec($curl);
    $code = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    curl_close($curl);
    $answer = is_string($body) ? json_decode($body, true) : null;
    if ($code >= 200 && $code < 300 && ($answer['status'] ?? '') === $status) {
        launchResponse(201, $status);
    }
    if ($code === 400 && in_array($answer['title'] ?? '', ['Member Exists', 'Forgotten Email Not Subscribed'], true)) {
        launchResponse(200, 'received');
    }
} catch (Throwable) {
    // Provider responses, addresses and credentials never enter logs.
}
launchResponse(502, 'retry');
