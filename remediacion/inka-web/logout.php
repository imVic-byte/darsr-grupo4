<?php
declare(strict_types=1);
require_once 'config.php';
initSecureApp();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    requireValidCsrf();
    $user = $_SESSION['admin_user'] ?? 'unknown';
    auditSecurityEvent('ADMIN_LOGOUT', ['username' => $user]);

    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
}

header('Location: login.php');
exit;
