<?php
declare(strict_types=1);
require_once 'config.php';
initSecureApp();

if (empty($_SESSION['carrito']) || !is_array($_SESSION['carrito'])) {
    header('Location: index.php');
    exit;
}

$conn = getDBConnection();
$ids = array_map('intval', array_keys($_SESSION['carrito']));
$placeholders = implode(',', array_fill(0, count($ids), '?'));
$types = str_repeat('i', count($ids));

$stmt = $conn->prepare("SELECT id, nombre, precio, stock FROM productos WHERE id IN ($placeholders)");
$stmt->bind_param($types, ...$ids);
$stmt->execute();
$res = $stmt->get_result();

$items = [];
$total = 0;
while ($row = $res->fetch_assoc()) {
    $id = (int)$row['id'];
    $cant = (int)$_SESSION['carrito'][$id];
    $subtotal = (int)$row['precio'] * $cant;
    $total += $subtotal;
    $items[] = [
        'id' => $id,
        'nombre' => (string)$row['nombre'],
        'precio' => (int)$row['precio'],
        'cantidad' => $cant,
        'subtotal' => $subtotal
    ];
}

$error = '';
$pedidoId = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    requireValidCsrf();

    $nombre = trim((string)($_POST['nombre'] ?? ''));
    $rut = trim((string)($_POST['rut'] ?? ''));
    $email = trim((string)($_POST['email'] ?? ''));
    $telefono = trim((string)($_POST['telefono'] ?? ''));
    $direccion = trim((string)($_POST['direccion'] ?? ''));

    if ($nombre === '' || $rut === '' || $email === '' || $telefono === '' || $direccion === '') {
        $error = 'Todos los campos de identificación y despacho son obligatorios.';
    } elseif (!validateRutModulo11($rut)) {
        $error = 'El RUT ingresado no es válido (verificación Módulo 11).';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'El formato del correo electrónico corporativo no es válido.';
    } else {
        $conn->begin_transaction();
        try {
            // Bloqueo pesimista FOR UPDATE para validar disponibilidad real de stock en concurrencia
            $stmtLock = $conn->prepare("SELECT stock, precio FROM productos WHERE id = ? FOR UPDATE");
            $recalcTotal = 0;
            foreach ($items as &$it) {
                $stmtLock->bind_param('i', $it['id']);
                $stmtLock->execute();
                $lockRow = $stmtLock->get_result()->fetch_assoc();
                if (!$lockRow || (int)$lockRow['stock'] < (int)$it['cantidad']) {
                    throw new DomainException('Stock insuficiente para el producto seleccionado.');
                }
                $it['precio'] = (int)$lockRow['precio'];
                $recalcTotal += $it['precio'] * (int)$it['cantidad'];
            }
            unset($it);

            $stmtCli = $conn->prepare("INSERT INTO clientes (nombre, rut, email, telefono, direccion) VALUES (?, ?, ?, ?, ?)");
            $stmtCli->bind_param('sssss', $nombre, $rut, $email, $telefono, $direccion);
            $stmtCli->execute();
            $clienteId = (int)$conn->insert_id;

            $estado = 'Registrado';
            $stmtPed = $conn->prepare("INSERT INTO pedidos (cliente_id, total, estado) VALUES (?, ?, ?)");
            $stmtPed->bind_param('iis', $clienteId, $recalcTotal, $estado);
            $stmtPed->execute();
            $pedidoId = (int)$conn->insert_id;

            $stmtDet = $conn->prepare("INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio) VALUES (?, ?, ?, ?)");
            $stmtStk = $conn->prepare("UPDATE productos SET stock = stock - ? WHERE id = ?");

            foreach ($items as $it) {
                $stmtDet->bind_param('iiii', $pedidoId, $it['id'], $it['cantidad'], $it['precio']);
                $stmtDet->execute();

                $stmtStk->bind_param('ii', $it['cantidad'], $it['id']);
                $stmtStk->execute();
            }

            $conn->commit();
            $total = $recalcTotal;
            $_SESSION['carrito'] = [];

            auditSecurityEvent('ORDER_CREATED', [
                'pedido_id' => $pedidoId,
                'total_clp' => $total,
                'rut_masked' => maskRut($rut)
            ]);
        } catch (DomainException $de) {
            $conn->rollback();
            $error = $de->getMessage();
        } catch (Throwable $e) {
            $conn->rollback();
            // Remediación H-G4-10: Registro interno sin filtrar $e->getMessage() al navegador
            error_log('[INKA-CHECKOUT-ERROR] ' . $e->getMessage());
            auditSecurityEvent('ORDER_DB_EXCEPTION');
            $error = 'No fue posible procesar su orden de compra en este momento. Intente nuevamente.';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Empresa INKA | Finalizar Compra Segura</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
<header>
    <div>
        <h1>EMPRESA INKA</h1>
        <span class="subtitle">Registro Cifrado de Orden de Compra (Protección PII Ley 21.719)</span>
    </div>
    <nav>
        <a href="index.php">Catálogo</a>
        <a href="carrito.php">Carrito</a>
        <?php if (isAdminAuthenticated()): ?>
            <a href="admin.php">Administración</a>
        <?php endif; ?>
    </nav>
</header>

<div class="container">
    <?php if ($pedidoId !== null): ?>
        <div class="card">
            <div class="alert alert-success">
                Orden de compra <strong>#<?php echo (int)$pedidoId; ?></strong> registrada exitosamente por un total de <strong>$<?php echo number_format($total, 0, ',', '.'); ?> CLP</strong>.
            </div>
            <a href="index.php" class="btn">Volver al catálogo</a>
        </div>
    <?php else: ?>
        <?php if ($error !== ''): ?>
            <div class="alert alert-error"><?php echo htmlspecialchars($error, ENT_QUOTES, 'UTF-8'); ?></div>
        <?php endif; ?>

        <div class="card">
            <h2>Datos Personales y Facturación del Cliente</h2>
            <p style="color:#475569; margin-bottom:1rem;">Total a pagar: <strong>$<?php echo number_format($total, 0, ',', '.'); ?> CLP</strong></p>

            <form method="POST" action="checkout.php">
                <?php echo csrfField(); ?>
                <div class="form-group">
                    <label for="nombre">Nombre Completo o Razón Social</label>
                    <input type="text" id="nombre" name="nombre" maxlength="150" required value="<?php echo htmlspecialchars($_POST['nombre'] ?? '', ENT_QUOTES, 'UTF-8'); ?>">
                </div>
                <div class="form-group">
                    <label for="rut">RUT (Validación Módulo 11)</label>
                    <input type="text" id="rut" name="rut" maxlength="20" placeholder="12.345.678-5" required value="<?php echo htmlspecialchars($_POST['rut'] ?? '', ENT_QUOTES, 'UTF-8'); ?>">
                </div>
                <div class="form-group">
                    <label for="email">Correo Electrónico Corporativo</label>
                    <input type="email" id="email" name="email" maxlength="150" required value="<?php echo htmlspecialchars($_POST['email'] ?? '', ENT_QUOTES, 'UTF-8'); ?>">
                </div>
                <div class="form-group">
                    <label for="telefono">Teléfono de Contacto</label>
                    <input type="text" id="telefono" name="telefono" maxlength="30" placeholder="+56 9 1234 5678" required value="<?php echo htmlspecialchars($_POST['telefono'] ?? '', ENT_QUOTES, 'UTF-8'); ?>">
                </div>
                <div class="form-group">
                    <label for="direccion">Dirección de Despacho / Facturación</label>
                    <input type="text" id="direccion" name="direccion" maxlength="255" required value="<?php echo htmlspecialchars($_POST['direccion'] ?? '', ENT_QUOTES, 'UTF-8'); ?>">
                </div>
                <button type="submit" class="btn btn-success">Confirmar Pedido Seguro</button>
            </form>
        </div>
    <?php endif; ?>
</div>
</body>
</html>
