<?php
/**
 * Passes a fixed list of requests on to TheCocktailDB, so the API key stays on
 * the server and never reaches the browser.
 *
 * The key comes from the COCKTAILDB_API_KEY environment variable, or from
 * cocktail-royale-secrets.php in the folder above the web root:
 *
 *   <?php return ['COCKTAILDB_API_KEY' => '...'];
 */

declare(strict_types=1);

ini_set('display_errors', '0');

const HOUR = 3600;
const MAX_UPSTREAM_CALLS_PER_MINUTE = 120;

function respond(int $status, string $json, string $cacheControl = 'no-store'): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: ' . $cacheControl);
    echo $json;
    exit;
}

function fail(int $status, string $message): void
{
    respond($status, (string) json_encode(['error' => $message]));
}

function queryText(string $name, string $pattern): string
{
    $value = $_GET[$name] ?? '';
    $value = is_string($value) ? trim($value) : '';
    if (!preg_match($pattern, $value)) {
        fail(400, 'Invalid request.');
    }
    return $value;
}

function apiKey(): string
{
    $key = getenv('COCKTAILDB_API_KEY');
    if (!$key && !empty($_SERVER['DOCUMENT_ROOT'])) {
        $file = dirname($_SERVER['DOCUMENT_ROOT']) . '/cocktail-royale-secrets.php';
        if (is_file($file)) {
            $key = (include $file)['COCKTAILDB_API_KEY'] ?? '';
        }
    }
    return is_string($key) ? trim($key) : '';
}

/** Counts calls to TheCocktailDB across all visitors, so nobody can use up the key. */
function withinLimit(string $dir): bool
{
    $handle = fopen($dir . '/calls.txt', 'c+');
    if (!$handle) {
        return true;
    }
    flock($handle, LOCK_EX);
    [$minute, $count] = array_pad(explode(' ', (string) stream_get_contents($handle)), 2, 0);
    $now = intdiv(time(), 60);
    $count = ((int) $minute === $now) ? (int) $count + 1 : 1;
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, "$now $count");
    fclose($handle);
    return $count <= MAX_UPSTREAM_CALLS_PER_MINUTE;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    fail(405, 'Method not allowed.');
}

$idPattern = '/^\d{1,10}$/';
$textPattern = '/^[^\x00-\x1F\x7F]{1,60}$/u';

// request => [TheCocktailDB path, query, seconds to keep the answer]
switch ($_GET['r'] ?? '') {
    case 'ingredients':
        $route = ['list.php', ['i' => 'list'], 24 * HOUR];
        break;
    case 'non-alcoholic':
        $route = ['filter.php', ['a' => 'Non_Alcoholic'], 24 * HOUR];
        break;
    case 'alcoholic':
        $route = ['filter.php', ['a' => 'Alcoholic'], 24 * HOUR];
        break;
    case 'latest':
        $route = ['recent.php', [], 6 * HOUR];
        break;
    case 'random':
        $route = ['random.php', [], 0];
        break;
    case 'drink':
        $route = ['lookup.php', ['i' => queryText('id', $idPattern)], 24 * HOUR];
        break;
    case 'by-ingredient':
        $route = ['filter.php', ['i' => queryText('q', $textPattern)], 24 * HOUR];
        break;
    case 'by-name':
        $route = ['search.php', ['s' => queryText('q', $textPattern)], 24 * HOUR];
        break;
    default:
        fail(404, 'Unknown request.');
}

[$path, $query, $ttl] = $route;
$browserCache = $ttl ? 'public, max-age=600' : 'no-store';

$dir = sys_get_temp_dir() . '/cocktail-royale-cache';
if (!is_dir($dir)) {
    @mkdir($dir, 0700, true);
}
$cacheFile = $dir . '/' . hash('sha256', $path . '?' . strtolower(http_build_query($query))) . '.json';
$cached = ($ttl && is_file($cacheFile)) ? (string) file_get_contents($cacheFile) : '';

if ($cached !== '' && time() - (int) filemtime($cacheFile) < $ttl) {
    respond(200, $cached, $browserCache);
}

$key = apiKey();
$body = false;
$status = 0;
if ($key !== '' && withinLimit($dir)) {
    $url = 'https://www.thecocktaildb.com/api/json/v2/' . rawurlencode($key) . '/' . $path
        . ($query ? '?' . http_build_query($query) : '');
    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 12,
        CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_USERAGENT => 'CocktailRoyale/2',
    ]);
    $body = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
}

$data = ($body !== false && $status === 200) ? json_decode((string) $body, true) : null;
if (!is_array($data) || !array_key_exists('drinks', $data)) {
    // An out-of-date answer is better than an error page
    if ($cached !== '') {
        respond(200, $cached, 'no-store');
    }
    fail(503, 'The cocktail database is not available right now.');
}

// "Nothing found" arrives as null or as a sentence, depending on the request
$drinks = is_array($data['drinks']) ? $data['drinks'] : [];
$json = (string) json_encode(['drinks' => $drinks], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

// Only real results are stored, so made-up searches cannot fill the disk
if ($ttl && $drinks) {
    @file_put_contents($cacheFile, $json, LOCK_EX);
}
respond(200, $json, $browserCache);
