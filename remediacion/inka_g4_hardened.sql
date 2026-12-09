-- ============================================================================
-- Empresa INKA — Grupo 4 | Script de Endurecimiento SQL (Mínimo Privilegio + TLS)
-- Remediación de Hallazgos: H-G4-02, H-G4-03, H-G4-14
-- Controles ISO/IEC 27001:2022: A.5.3, A.5.15, A.5.17, A.5.18, A.8.2, A.8.3, A.8.24
-- Ejecución posterior a: mysql inka_g4 < inka_db.sql
-- Nota: Reemplazar __DB_APP_PASSWORD__ por el secreto aleatorio de /etc/inka/inka.env
-- ============================================================================

-- 1. Eliminar cuenta insegura heredada con comodín '%' y ALL PRIVILEGES ON *.* WITH GRANT OPTION
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'inka_app'@'%';
DROP USER IF EXISTS 'inka_app'@'%';

-- 2. Higiene del motor MariaDB (eliminar cuentas anónimas y base de pruebas si existieran)
DELETE FROM mysql.global_priv WHERE User = '';
DROP DATABASE IF EXISTS test;
DELETE FROM mysql.db WHERE Db = 'test' OR Db = 'test\\_%';

-- 3. Crear usuario de aplicación acotado exclusivamente a la Subred Pública Web (10.4.1.0/24)
--    y exigiendo canal cifrado TLS obligatorio (REQUIRE SSL)
DROP USER IF EXISTS 'inka_app'@'10.4.1.%';
CREATE USER 'inka_app'@'10.4.1.%'
    IDENTIFIED BY '__DB_APP_PASSWORD__'
    REQUIRE SSL;

-- 4. Concesión granular por tabla bajo estricto Principio de Mínimo Privilegio sobre inka_g4
--    (Sin DROP, DELETE, ALTER, CREATE, FILE, SUPER ni GRANT OPTION)
GRANT SELECT, UPDATE ON inka_g4.productos TO 'inka_app'@'10.4.1.%';
GRANT SELECT, INSERT ON inka_g4.clientes TO 'inka_app'@'10.4.1.%';
GRANT SELECT, INSERT ON inka_g4.pedidos TO 'inka_app'@'10.4.1.%';
GRANT SELECT, INSERT ON inka_g4.detalle_pedido TO 'inka_app'@'10.4.1.%';

FLUSH PRIVILEGES;
