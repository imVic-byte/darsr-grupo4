<?php
declare(strict_types=1);

/**
 * Empresa INKA — Configuración Centralizada Endurecida (Grupo 4)
 * Remediación: H-G4-03, H-G4-04, H-G4-05, H-G4-06, H-G4-09, H-G4-10, H-G4-11, H-G4-12, H-G4-14, H-G4-15
 */

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'config.php') {
    http_response_code(403);
    exit('403 Forbidden — Acceso directo denegado.');
}

// Supresión total de errores técnicos en pantalla (H-G4-10)
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

/**
 * Carga secretos externalizados fuera de /var/www/html (H-G4-03, H-G4-09)
 */
function loadInkaSecrets(): array {
    static $secrets = null;
    if ($secrets !== null) {
        return $secrets;
    }
    $envPath = getenv('INKA_ENV_FILE') ?: '/etc/inka/inka.env';
    if (!is_readable($envPath)) {
        error_log('[INKA-CRITICAL] No se pudo leer el archivo de secretos en ' . $envPath);
        http_response_code(500);
        exit('Error interno de configuración de plataforma.');
    }
    $parsed = parse_ini_file($envPath, false, INI_SCANNER_RAW);
    if (!is_array($parsed)) {
        error_log('[INKA-CRITICAL] Formato inválido en ' . $envPath);
        http_response_code(500);
        exit('Error interno de configuración de plataforma.');
    }
    $secrets = $parsed;
    return $secrets;
}

/**
 * Inicializa cabeceras HTTP de seguridad y sesiones PHP endurecidas (H-G4-05, H-G4-11)
 */
function initSecureApp(): void {
    header_remove('X-Powered-By');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: geolocation=(), camera=(), microphone=()');
    header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");

    if (session_status() === PHP_SESSION_NONE) {
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || ((int)($_SERVER['SERVER_PORT'] ?? 0) === 443)
            || (strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        ini_set('session.cookie_httponly', '1');
        ini_set('session.cookie_samesite', 'Strict');
        if ($isHttps) {
            ini_set('session.cookie_secure', '1');
        }

        session_name('INKASESSID');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'domain' => '',
            'secure' => $isHttps,
            'httponly' => true,
            'samesite' => 'Strict'
        ]);
        session_start();
    }

    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    // Expiración por inactividad a los 15 minutos (900 s) en sesiones administrativas (H-G4-01, A.7.7)
    if (!empty($_SESSION['admin_auth'])) {
        $now = time();
        if (isset($_SESSION['last_activity']) && ($now - (int)$_SESSION['last_activity']) > 900) {
            auditSecurityEvent('ADMIN_SESSION_TIMEOUT', ['user' => $_SESSION['admin_user'] ?? 'unknown']);
            $_SESSION = [];
            session_destroy();
            header('Location: login.php?timeout=1');
            exit;
        }
        $_SESSION['last_activity'] = $now;
    }
}

/**
 * Registro estructurado de auditoría de seguridad en formato JSON Lines (H-G4-12, A.8.15)
 */
function auditSecurityEvent(string $event, array $details = []): void {
    try {
        $secrets = [];
        $envPath = getenv('INKA_ENV_FILE') ?: '/etc/inka/inka.env';
        if (is_readable($envPath)) {
            $secrets = parse_ini_file($envPath, false, INI_SCANNER_RAW) ?: [];
        }
        $logPath = $secrets['AUDIT_LOG_PATH'] ?? '/var/log/inka/audit.log';
        $record = [
            'timestamp_utc' => gmdate('c'),
            'event' => $event,
            'client_ip' => $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0',
            'user' => $_SESSION['admin_user'] ?? 'anonymous',
            'method' => $_SERVER['REQUEST_METHOD'] ?? 'CLI',
            'uri' => $_SERVER['REQUEST_URI'] ?? '',
            'details' => $details
        ];
        @file_put_contents($logPath, json_encode($record, JSON_UNESCAPED_UNICODE) . PHP_EOL, FILE_APPEND | LOCK_EX);
    } catch (Throwable $e) {
        error_log('[INKA-AUDIT-ERR] ' . $e->getMessage());
    }
}

/**
 * Protección anti-CSRF criptográfica en tiempo constante (H-G4-06)
 */
function getCsrfToken(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return (string)$_SESSION['csrf_token'];
}

function csrfField(): string {
    return '<input type="hidden" name="csrf_token" value="' . htmlspecialchars(getCsrfToken(), ENT_QUOTES, 'UTF-8') . '">';
}

function requireValidCsrf(): void {
    $submitted = (string)($_POST['csrf_token'] ?? '');
    $expected = (string)($_SESSION['csrf_token'] ?? '');
    if ($submitted === '' || $expected === '' || !hash_equals($expected, $submitted)) {
        auditSecurityEvent('CSRF_VALIDATION_FAILED', ['post_keys' => array_keys($_POST)]);
        http_response_code(403);
        exit('403 Forbidden — Token de seguridad anti-CSRF inválido o ausente.');
    }
}

/**
 * Conexión cifrada TLS hacia MariaDB en subred privada 10.4.2.10 (H-G4-10, H-G4-14)
 */
function getDBConnection(): mysqli {
    $sec = loadInkaSecrets();
    $host = (string)($sec['DB_HOST'] ?? '10.4.2.10');
    $port = (int)($sec['DB_PORT'] ?? 3306);
    $name = (string)($sec['DB_NAME'] ?? 'inka_g4');
    $user = (string)($sec['DB_USER'] ?? 'inka_app');
    $pass = (string)($sec['DB_PASS'] ?? '');
    $ca   = (string)($sec['DB_SSL_CA'] ?? '/etc/inka/mysql-ca.pem');

    try {
        $conn = mysqli_init();
        if ($conn === false) {
            throw new RuntimeException('No se pudo inicializar mysqli');
        }
        $conn->options(MYSQLI_OPT_CONNECT_TIMEOUT, 5);
        if ($ca !== '' && is_readable($ca)) {
            $conn->options(MYSQLI_OPT_SSL_VERIFY_SERVER_CERT, false);
            $conn->ssl_set(null, null, $ca, null, null);
        } else {
            $conn->options(MYSQLI_OPT_SSL_VERIFY_SERVER_CERT, false);
            $conn->ssl_set(null, null, null, null, null);
        }
        $conn->real_connect($host, $user, $pass, $name, $port, null, MYSQLI_CLIENT_SSL);
        $conn->set_charset('utf8mb4');
        return $conn;
    } catch (Throwable $e) {
        error_log('[INKA-DB-ERROR] ' . $e->getMessage());
        auditSecurityEvent('DB_CONNECTION_ERROR', ['host' => $host]);
        http_response_code(503);
        exit('Servicio temporalmente no disponible. Intente nuevamente más tarde.');
    }
}

/**
 * Control de acceso administrativo obligatorio (H-G4-01, H-G4-04)
 */
function isAdminAuthenticated(): bool {
    return !empty($_SESSION['admin_auth']) && $_SESSION['admin_auth'] === true;
}

function requireAdminAuth(): void {
    if (!isAdminAuthenticated()) {
        auditSecurityEvent('ADMIN_UNAUTHORIZED_ACCESS');
        header('Location: login.php');
        exit;
    }
}

/**
 * Minimización y enmascaramiento de Datos Personales (PII) conforme a Ley 21.719 (H-G4-15, A.8.11)
 */
function maskRut(string $rut): string {
    $clean = preg_replace('/[^0-9kK]/', '', $rut) ?? '';
    if (strlen($clean) < 5) {
        return '**.*' . substr($clean, -2);
    }
    $dv = strtoupper(substr($clean, -1));
    $last3 = substr($clean, -4, 3);
    return '**.***.' . $last3 . '-' . $dv;
}

function maskPhone(string $phone): string {
    $digits = preg_replace('/\D/', '', $phone) ?? '';
    if (strlen($digits) >= 8) {
        return '+56 9 **** ' . substr($digits, -4);
    }
    return '****' . substr($phone, -3);
}

/**
 * Validación matemática Módulo 11 de RUT chileno
 */
function validateRutModulo11(string $rut): bool {
    $clean = strtoupper(preg_replace('/[^0-9kK]/', '', $rut) ?? '');
    if (strlen($clean) < 7 || strlen($clean) > 9) {
        return false;
    }
    $dv = substr($clean, -1);
    $num = substr($clean, 0, -1);
    if (!ctype_digit($num)) {
        return false;
    }
    $sum = 0;
    $mul = 2;
    for ($i = strlen($num) - 1; $i >= 0; $i--) {
        $sum += ((int)$num[$i]) * $mul;
        $mul = ($mul === 7) ? 2 : ($mul + 1);
    }
    $mod = 11 - ($sum % 11);
    $expected = ($mod === 11) ? '0' : (($mod === 10) ? 'K' : (string)$mod);
    return $dv === $expected;
}
