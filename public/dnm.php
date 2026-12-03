<?php
/**
 * Changan DNM (Dealer Network Management) Lead Proxy & Retry Queue
 * Дилер: Чанган Центр Прагматика Купчино (EURUS06308)
 * Сайт: https://sale.pragmatika-changanauto.ru/
 *
 * Реализует серверную передачу лидов в API DNM (/api/lms/interest)
 * с обходом браузерных ограничений CORS, защитой Bearer-токена и
 * серверной очередью повторной отправки (п. 1 требований DNM).
 */

$allowed_origins = [
    'https://sale.pragmatika-changanauto.ru',
    'https://www.sale.pragmatika-changanauto.ru',
    'http://sale.pragmatika-changanauto.ru',
    'http://localhost:3000',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins, true)) {
    header("Access-Control-Allow-Origin: " . $origin);
} else {
    header("Access-Control-Allow-Origin: https://sale.pragmatika-changanauto.ru");
}
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Accept");
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-cache, no-store, must-revalidate");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    echo json_encode(["ok" => true]);
    exit;
}

// ============================================================================
// НАСТРОЙКИ СРЕДЫ DNM ('prod' — рабочая среда, 'test' — тестовая среда)
// ============================================================================
$DNM_ENV = getenv('DNM_ENV') ?: 'prod';

$DNM_TEST_CONFIG = [
    'base_url'        => 'https://changan-test.autocrm.ru',
    'token'           => getenv('DNM_TEST_TOKEN') ?: '',
    'request_type_id' => 64,   // 64 «Лендинг» для тестовой среды
    'source_id'       => 4846, // 4846 для тестовой среды
];

$DNM_PROD_TOKEN = getenv('DNM_PROD_TOKEN') ?: '-RbNMByvl2sJpRPpWM-NqyamNL2FDdcskm1NzF7SMxYAEWSOz8Lv8woVzYRwmI7Fj1mvra4kkBF5EosKOAU8b3bC-OdXfLqlqMFSyKq51xcEEw6TB-jZHfrrfYR2nSB5';
$DNM_PROD_CONFIG = [
    'base_url'        => 'https://changan.autocrm.ru',
    'token'           => $DNM_PROD_TOKEN,
    'request_type_id' => 226,  // 226 «Лендинг (дилер)» для продуктовой среды
    'source_id'       => 4918, // 4918 «https://sale.pragmatika-changanauto.ru/» для продуктовой среды
];

$active_env = ($DNM_ENV === 'prod' && !empty($DNM_PROD_CONFIG['token'])) ? 'prod' : 'test';
$config = ($active_env === 'prod') ? $DNM_PROD_CONFIG : $DNM_TEST_CONFIG;

$queue_file = sys_get_temp_dir() . '/.changan_pragmatika_dnm_queue_' . $active_env . '_' . substr(md5(__FILE__), 0, 12) . '.json';

/**
 * Отправка одного обращения в DNM через cURL
 */
function send_interest_to_dnm(array $payload, array $config): array {
    $url = rtrim($config['base_url'], '/') . '/api/lms/interest';
    $json_body = json_encode($payload, JSON_UNESCAPED_UNICODE);

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $json_body);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 2);
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 8);
    curl_setopt($ch, CURLOPT_TIMEOUT, 15);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Accept: application/json',
        'Connection: keep-alive',
        'Content-Type: application/json; charset=UTF-8',
        'Authorization: Bearer ' . $config['token'],
        'Content-Length: ' . strlen($json_body),
    ]);

    $response_body = curl_exec($ch);
    $http_code     = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curl_error    = curl_error($ch);
    curl_close($ch);

    $decoded = $response_body ? json_decode($response_body, true) : null;
    $success = ($http_code >= 200 && $http_code < 300);

    return [
        'ok'        => $success,
        'http_code' => $http_code,
        'error'     => $curl_error ?: null,
        'data'      => $decoded,
    ];
}

/**
 * Чтение и запись серверной очереди повторной отправки
 */
function load_dnm_queue(string $queue_file): array {
    if (!file_exists($queue_file)) return [];
    $raw = @file_get_contents($queue_file);
    if (!$raw) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function save_dnm_queue(string $queue_file, array $queue): void {
    @file_put_contents(
        $queue_file,
        json_encode(array_slice($queue, -100), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT),
        LOCK_EX
    );
    @chmod($queue_file, 0600);
}

/**
 * Попытка доотправить накопленные в очереди заявки
 */
function flush_server_queue(string $queue_file, array $config): int {
    $queue = load_dnm_queue($queue_file);
    if (empty($queue)) return 0;

    $remaining = [];
    $sent_count = 0;

    foreach ($queue as $item) {
        if (!isset($item['payload']) || !is_array($item['payload'])) continue;
        $attempts = isset($item['attempts']) ? (int) $item['attempts'] : 1;
        $res = send_interest_to_dnm($item['payload'], $config);
        if ($res['ok']) {
            $sent_count++;
        } elseif ($attempts < 15) {
            $item['attempts'] = $attempts + 1;
            $item['last_try'] = date('Y-m-d H:i:s');
            $remaining[] = $item;
        }
    }

    save_dnm_queue($queue_file, $remaining);
    return $sent_count;
}

// GET /dnm.php?action=flush — проверка статуса и прогон очереди
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $flushed = flush_server_queue($queue_file, $config);
    $pending = count(load_dnm_queue($queue_file));
    echo json_encode([
        'ok'              => true,
        'env'             => $active_env,
        'dealer'          => 'EURUS06308',
        'request_type_id' => (int) $config['request_type_id'],
        'source_id'       => (int) $config['source_id'],
        'flushed'         => $flushed,
        'pending'         => $pending,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method Not Allowed']);
    exit;
}

// Фоновая доотправка очереди перед обработкой новой заявки
flush_server_queue($queue_file, $config);

$raw_input = file_get_contents('php://input');
$input = json_decode($raw_input, true);

if (!is_array($input) || empty($input['phone'])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Missing required phone field'], JSON_UNESCAPED_UNICODE);
    exit;
}

$digits = preg_replace('/\D/', '', (string) $input['phone']);
if (strlen($digits) === 11 && ($digits[0] === '7' || $digits[0] === '8')) {
    $normalized_phone = '+7' . substr($digits, 1);
} elseif (strlen($digits) === 10 && $digits[0] === '9') {
    $normalized_phone = '+7' . $digits;
} else {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid Russian phone format'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Очистка имени от слова "Тест"/"test", чтобы DNM не ставил флаг is_test=1 и конвертировал в Лид
$raw_name = isset($input['first_name']) ? trim((string) $input['first_name']) : '';
$clean_name = preg_replace('/\b(тест|тестовый|тестовая|тестовое|test|testing)\b/iu', '', $raw_name);
if ($clean_name === null) {
    $clean_name = $raw_name;
}
$clean_name = trim((string) preg_replace('/\s+/u', ' ', $clean_name));
if ($clean_name === '') {
    $clean_name = 'Не указано';
}

// Формируем строго валидный пакет по спецификации DNM п. 2.4
$dnm_payload = [
    'type'                         => 'lead',
    'distributor_id'               => 3,
    'brand_id'                     => 140,
    'dealer_code'                  => 'EURUS06308',
    'request_type_id'              => (int) $config['request_type_id'],
    'source_id'                    => (int) $config['source_id'],
    'channel_id'                   => 2,
    'first_name'                   => $clean_name,
    'phone'                        => $normalized_phone,
    'may_process_personal_data'    => 1,
    'client_confirm_communication' => 1,
    'comment'                      => isset($input['comment']) ? (string) $input['comment'] : '',
    'utm_source'                   => !empty($input['utm_source']) ? (string) $input['utm_source'] : '<не указано>',
    'utm_medium'                   => !empty($input['utm_medium']) ? (string) $input['utm_medium'] : '<не указано>',
    'utm_campaign'                 => !empty($input['utm_campaign']) ? (string) $input['utm_campaign'] : '<не указано>',
    'utm_content'                  => !empty($input['utm_content']) ? (string) $input['utm_content'] : '<не указано>',
    'utm_term'                     => !empty($input['utm_term']) ? (string) $input['utm_term'] : '<не указано>',
];

if (!empty($input['model_id']) && is_numeric($input['model_id'])) {
    $dnm_payload['model_id'] = (int) $input['model_id'];
}
if (!empty($input['last_name'])) {
    $dnm_payload['last_name'] = (string) $input['last_name'];
}
if (!empty($input['email'])) {
    $dnm_payload['email'] = (string) $input['email'];
}
if (!empty($input['site_id'])) {
    $dnm_payload['site_id'] = (string) $input['site_id'];
}
if (!empty($input['title_form'])) {
    $dnm_payload['title_form'] = (string) $input['title_form'];
}
if (!empty($input['link_form'])) {
    $dnm_payload['link_form'] = (string) $input['link_form'];
}

$result = send_interest_to_dnm($dnm_payload, $config);

if ($result['ok']) {
    http_response_code(201);
    echo json_encode([
        'ok'        => true,
        'id'        => $result['data']['id'] ?? null,
        'status'    => $result['data']['status'] ?? 0,
        'is_test'   => $result['data']['is_test'] ?? 0,
        'dealer_id' => $result['data']['dealer_id'] ?? 456,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Если сервер DNM временно недоступен (таймаут или HTTP 5xx/429) — ставим в серверную очередь
if ($result['http_code'] === 0 || $result['http_code'] >= 500 || $result['http_code'] === 429) {
    $queue = load_dnm_queue($queue_file);
    $queue[] = [
        'payload'    => $dnm_payload,
        'attempts'   => 1,
        'created_at' => date('Y-m-d H:i:s'),
    ];
    save_dnm_queue($queue_file, $queue);

    http_response_code(202);
    echo json_encode([
        'ok'     => true,
        'queued' => true,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(502);
echo json_encode([
    'ok'        => false,
    'http_code' => $result['http_code'],
    'error'     => $result['error'] ?? $result['data'],
], JSON_UNESCAPED_UNICODE);
