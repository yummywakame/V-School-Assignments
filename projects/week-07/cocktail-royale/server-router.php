<?php
// Local testing only: php -S 127.0.0.1:8090 -t dist server-router.php
// Does what .htaccess does on the real server. Set APP_BASE when testing the subfolder build.
$base = rtrim(getenv('APP_BASE') ?: '', '/');
$path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
if ($base !== '' && strncmp($path, "$base/", strlen($base) + 1) !== 0) {
    http_response_code(404);
    exit('Not found');
}
$root = $_SERVER['DOCUMENT_ROOT'];
$file = realpath($root . substr($path, strlen($base)));
if ($file && is_dir($file)) {
    $file = realpath("$file/index.php") ?: realpath("$file/index.html");
}
if (!$file || strncmp($file, realpath($root), strlen(realpath($root))) !== 0) {
    $file = "$root/index.html";
}
if (substr($file, -4) === '.php') {
    require $file;
    return;
}
$types = ['html' => 'text/html; charset=utf-8', 'js' => 'text/javascript', 'css' => 'text/css', 'json' => 'application/json',
    'png' => 'image/png', 'svg' => 'image/svg+xml', 'gif' => 'image/gif', 'ico' => 'image/x-icon'];
header('Content-Type: ' . ($types[pathinfo($file, PATHINFO_EXTENSION)] ?? 'application/octet-stream'));
readfile($file);
