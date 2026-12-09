<?php
declare(strict_types=1);
require_once 'config.php';
initSecureApp();
requireAdminAuth();

$conn = getDBConnection();

$sslCipher = 'No activo';
$resSsl = $conn->query("SHOW SESSION STATUS LIKE 'Ssl_cipher'");
if ($resSsl && ($rowSsl = $resSsl->fetch_assoc())) {
    $sslCipher = $rowSsl['Value'] ?: 'No activo';
}

$sql = "SELECT p.id AS pedido_id, p.fecha, p.total, p.estado,
               c.nombre, c.rut, c.email, c.telefono, c.direccion
        FROM pedidos p
        INNER JOIN clientes c ON p.cliente_id = c.id
        ORDER BY p.fecha DESC";
$resultado = $conn->query($sql);

auditSecurityEvent('ADMIN_VIEW_ORDERS_PII_MASKED', ['db_ssl_cipher' => $sslCipher]);
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Empresa INKA | Panel de Administración Endurecido</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
<header>
    <div>
        <h1>EMPRESA INKA — PANEL DE ADMINISTRACIÓN</h1>
        <span class="subtitle">Sesión: <?php echo htmlspecialchars((string)$_SESSION['admin_user'], ENT_QUOTES, 'UTF-8'); ?> · Canal BD TLS: <?php echo htmlspecialchars($sslCipher, ENT_QUOTES, 'UTF-8'); ?> · PII Enmascarada (Ley 21.719)</span>
    </div>
    <nav style="display:flex; align-items:center; gap:0.5rem;">
        <a href="index.php">Catálogo</a>
        <a href="carrito.php">Carrito</a>
        <form method="POST" action="logout.php" style="display:inline; margin-left:0.75rem;">
            <?php echo csrfField(); ?>
            <button type="submit" class="btn btn-danger" style="padding:0.4rem 0.8rem;">Cerrar Sesión</button>
        </form>
    </nav>
</header>

<div class="container">
    <div class="card">
        <h2>Listado General de Pedidos (Minimización de Datos Personales — Ley N° 21.719 / Control A.8.11)</h2>
        <table>
            <thead>
                <tr>
                    <th>ID Pedido</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>RUT (Enmascarado)</th>
                    <th>Correo</th>
                    <th>Teléfono (Enmascarado)</th>
                    <th>Dirección</th>
                    <th>Total</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody>
                <?php while ($row = $resultado->fetch_assoc()): ?>
                    <tr>
                        <td>#<?php echo (int)$row['pedido_id']; ?></td>
                        <td><?php echo htmlspecialchars((string)$row['fecha'], ENT_QUOTES, 'UTF-8'); ?></td>
                        <td><?php echo htmlspecialchars((string)$row['nombre'], ENT_QUOTES, 'UTF-8'); ?></td>
                        <td><code><?php echo htmlspecialchars(maskRut((string)$row['rut']), ENT_QUOTES, 'UTF-8'); ?></code></td>
                        <td><?php echo htmlspecialchars((string)$row['email'], ENT_QUOTES, 'UTF-8'); ?></td>
                        <td><code><?php echo htmlspecialchars(maskPhone((string)$row['telefono']), ENT_QUOTES, 'UTF-8'); ?></code></td>
                        <td><?php echo htmlspecialchars((string)$row['direccion'], ENT_QUOTES, 'UTF-8'); ?></td>
                        <td>$<?php echo number_format((int)$row['total'], 0, ',', '.'); ?></td>
                        <td><?php echo htmlspecialchars((string)$row['estado'], ENT_QUOTES, 'UTF-8'); ?></td>
                    </tr>
                <?php endwhile; ?>
            </tbody>
        </table>
    </div>
</div>
</body>
</html>
