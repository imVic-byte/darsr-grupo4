<?php
declare(strict_types=1);
require_once 'config.php';
initSecureApp();

if (isAdminAuthenticated()) {
    header('Location: admin.php');
    exit;
}

$maxAttempts = 5;
$lockoutSeconds = 900; // 15 minutos
$now = time();

if (!isset($_SESSION['login_attempts'])) {
    $_SESSION['login_attempts'] = 0;
    $_SESSION['lockout_until'] = 0;
}

$error = '';
$info = isset($_GET['timeout']) ? 'Su sesión expiró tras 15 minutos de inactividad (Control A.7.7 / H-G4-01).' : '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    requireValidCsrf();

    if ((int)$_SESSION['lockout_until'] > $now) {
        $rem = ceil(((int)$_SESSION['lockout_until'] - $now) / 60);
        $error = "Acceso bloqueado temporalmente por múltiples intentos fallidos. Intente en {$rem} min.";
        auditSecurityEvent('ADMIN_LOGIN_LOCKED_ATTEMPT');
    } else {
        $sec = loadInkaSecrets();
        $expectedUser = (string)($sec['ADMIN_USER'] ?? '');
        $expectedHash = (string)($sec['ADMIN_PASS_HASH'] ?? '');

        $inputUser = trim((string)($_POST['username'] ?? ''));
        $inputPass = (string)($_POST['password'] ?? '');

        $userOk = ($expectedUser !== '' && hash_equals($expectedUser, $inputUser));
        // Evaluación siempre ejecutada contra un hash bcrypt para mitigar enumeración por tiempo
        $dummyHash = '$2y$12$Usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG';
        $passOk = password_verify($inputPass, $expectedHash !== '' ? $expectedHash : $dummyHash);

        if ($userOk && $passOk) {
            session_regenerate_id(true);
            $_SESSION['admin_auth'] = true;
            $_SESSION['admin_user'] = $expectedUser;
            $_SESSION['last_activity'] = $now;
            $_SESSION['login_attempts'] = 0;
            $_SESSION['lockout_until'] = 0;
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

            auditSecurityEvent('ADMIN_LOGIN_SUCCESS', ['username' => $expectedUser]);
            header('Location: admin.php');
            exit;
        } else {
            $_SESSION['login_attempts'] = ((int)$_SESSION['login_attempts']) + 1;
            if ((int)$_SESSION['login_attempts'] >= $maxAttempts) {
                $_SESSION['lockout_until'] = $now + $lockoutSeconds;
                auditSecurityEvent('ADMIN_ACCOUNT_LOCKOUT', ['attempts' => $_SESSION['login_attempts'], 'input_user' => $inputUser]);
                $error = 'Cuenta bloqueada temporalmente durante 15 minutos tras 5 intentos fallidos.';
            } else {
                $rest = $maxAttempts - (int)$_SESSION['login_attempts'];
                auditSecurityEvent('ADMIN_LOGIN_FAILED', ['input_user' => $inputUser, 'remaining' => $rest]);
                $error = "Credenciales inválidas. Intentos restantes antes de bloqueo: {$rest}.";
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Empresa INKA | Acceso Administrativo Seguro</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
<header>
    <div>
        <h1>EMPRESA INKA — CONTROL DE ACCESO</h1>
        <span class="subtitle">Autenticación Administrativa Protegida (ISO/IEC 27001 A.8.5)</span>
    </div>
    <nav>
        <a href="index.php">Catálogo</a>
        <a href="carrito.php">Carrito</a>
    </nav>
</header>

<div class="container" style="max-width:480px;">
    <div class="card">
        <h2>Iniciar Sesión Administrativa</h2>
        <p style="color:#475569; font-size:0.88rem; margin:0.4rem 0 1rem;">
            Acceso restringido a personal autorizado. Todos los intentos son registrados en la bitácora de auditoría.
        </p>

        <?php if ($info !== ''): ?>
            <div class="alert alert-success"><?php echo htmlspecialchars($info, ENT_QUOTES, 'UTF-8'); ?></div>
        <?php endif; ?>
        <?php if ($error !== ''): ?>
            <div class="alert alert-error"><?php echo htmlspecialchars($error, ENT_QUOTES, 'UTF-8'); ?></div>
        <?php endif; ?>

        <form method="POST" action="login.php" autocomplete="off">
            <?php echo csrfField(); ?>
            <div class="form-group">
                <label for="username">Usuario Administrativo</label>
                <input type="text" id="username" name="username" required maxlength="64">
            </div>
            <div class="form-group">
                <label for="password">Contraseña</label>
                <input type="password" id="password" name="password" required maxlength="128">
            </div>
            <button type="submit" class="btn" style="width:100%;">Autenticar</button>
        </form>
    </div>
</div>
</body>
</html>
