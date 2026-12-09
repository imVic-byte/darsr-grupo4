# Migración Segura de Infraestructura On-Premise a AWS mediante Gobernanza Activa y Cumplimiento — Empresa INKA (Grupo 4)

- **Institución:** INACAP Sede La Serena — Área Informática, Ciberseguridad y Telecomunicaciones
- **Asignatura:** Diseño de Arquitectura de Redes Seguras (Unidad 3 — Coeficiente 2)
- **Docente:** Marcos Rodríguez Cerda
- **Grupo:** Grupo 4 (`VPC 10.4.0.0/16` · Base de datos destino `inka_g4`)
- **Integrantes:** Victor Durán · Cristopher Latapiat
- **Plataforma de Gobernanza (Cloudflare Pages):** https://darsr-grupo4-bm0.pages.dev · https://darsr-grupo4.imvic.cl
- **Aplicación Comercial Migrada y Endurecida (AWS EC2 + HTTPS Let's Encrypt):** https://inka-g4.imvic.cl
- **Repositorio Público GitHub:** https://github.com/imVic-byte/darsr-grupo4

---

## 1. Arquitectura de Solución y Estructura del Repositorio

Este repositorio implementa el **Sistema de Gobernanza Activa y Cumplimiento (*Compliance-as-Code*)**, los artefactos de remediación integral de la aplicación web y base de datos de **Empresa INKA**, y el motor automatizado de verificación técnica exigidos en la Pauta de Evaluación:

```text
darsr-grupo4/
├── index.html                          # Plataforma Web de Gobernanza (10 módulos + Generador PDF Secc. 0 a 9)
├── css/
│   └── governance.css                  # Estilos de interfaz y maquetación de impresión A4
├── js/
│   ├── app.js                          # Motor SGSI, KPIs automáticos, ingesta Compliance-as-Code y PDF
│   └── data-default.js                 # Respaldo embebido sincronizado con /data/proyecto-grupo4.json
├── data/
│   ├── proyecto-grupo4.json            # Datos maestros del SGSI, activos, 19 hallazgos, SoA (93 controles) y evidencias AWS
│   └── resultado-auditoria-g4.json     # Resultado real exportado por scripts/auditoria_aws_g4.py (16/16 CUMPLE)
├── scripts/
│   ├── auditoria_aws_g4.py             # Motor Compliance-as-Code en Python (AWS CLI + TCP/Nmap + HTTPS/TLS + SQL Grants)
│   └── auditoria_aws_g4.sh             # Script Bash para ejecución rápida en Defensa Técnica en Vivo
└── remediacion/
    ├── inka_g4_hardened.sql            # Revocación de 'inka_app'@'%', usuario 'inka_app'@'10.4.1.%' REQUIRE SSL y grants por tabla
    ├── inka.env.example                # Plantilla de secretos externalizados fuera del DocumentRoot (/etc/inka/inka.env)
    └── inka-web/                       # Aplicación PHP 8.3 + Apache 2.4 endurecida desplegada en ec2-web-g4
        ├── .htaccess                   # Options -Indexes, bloqueo 403 de config.php y extensiones .bak/.sql/.env
        ├── config.php                  # Sesiones seguras, CSRF 256-bit, MySQLi TLS, cabeceras HTTP, máscara PII y bitácora JSON
        ├── login.php                   # Autenticación administrativa con bcrypt (costo 12) y bloqueo tras 5 intentos fallidos
        ├── logout.php                  # Cierre seguro de sesión con invalidación de cookie y verificación CSRF
        ├── admin.php                   # Panel protegido con expiración 15 min y enmascaramiento RUT/teléfono (Ley 21.719)
        ├── index.php                   # Catálogo público con formularios POST protegidos contra CSRF
        ├── carrito.php                 # Gestión segura de carrito en sesión
        ├── checkout.php                # Validación RUT Módulo 11, bloqueo pesimista FOR UPDATE y manejo seguro de errores
        └── styles.css                  # Hoja de estilos corporativa
```

---

## 2. Infraestructura Real Desplegada en AWS (`us-east-1` · Cuenta `050689028289`)

| Componente | Identificador Real en AWS | Configuración de Seguridad Aplicada |
| :--- | :--- | :--- |
| **VPC Dedicada** | `vpc-00c6f9623f0ff867e` | Segmento `10.4.0.0/16` aislado con soporte DNS activo y etiquetado `Proyecto=INKA`, `Grupo=4`. |
| **Subred Pública Web** | `subnet-0267dc256c6caca5a` | `10.4.1.0/24` (`us-east-1a`) asociada a `rtb-08cf06f75a9b62a44` con salida a `igw-0f7044a8410c224ef`. |
| **Subred Privada BD** | `subnet-0a2f5ea1b1edb42c7` | `10.4.2.0/24` (`us-east-1a`) asociada a `rtb-0983dcaf5bb68544c` (**solo ruta local**, sin IP pública y costo `$0` sin NAT GW). |
| **SG Servidor Web** | `sg-0a40892411d484742` (`inka-sg-web-g4`) | Inbound: `80/TCP` y `443/TCP` desde `0.0.0.0/0`; `22/TCP` restringido exclusivamente a IP `/32` de administración. |
| **SG Base de Datos** | `sg-0462df6fcde96aad7` (`inka-sg-db-g4`) | Inbound: `3306/TCP` (MariaDB TLS) y `22/TCP` **exclusivamente desde `sg-0a40892411d484742`**. |
| **EC2 Servidor Web** | `i-01a32e7c9cc6f192d` (`ec2-web-g4`) | Ubuntu 24.04 LTS (`10.4.1.10`, Elastic IP `3.209.97.164`, `inka-g4.imvic.cl`), IMDSv2 obligatorio, EBS `vol-05616031f498a3400` cifrado con AWS KMS (`AES-256`). |
| **EC2 Base de Datos** | `i-03729e14c4ae012de` (`ec2-db-g4`) | Ubuntu 24.04 LTS (`10.4.2.10`, **sin IP pública**), MariaDB 10.11 (`inka_g4`, `require_secure_transport=ON`), EBS `vol-014ace75db58bc9db` cifrado con AWS KMS. |
| **AWS CloudTrail** | `trail-inka-g4` | Registro multi-región activo (`IsLogging=true`) hacia bucket S3 privado `inka-g4-cloudtrail-050689028289`. |
| **AWS Budgets** | `inka-free-tier-budget-g4` | Presupuesto mensual activo (`$1.00 USD`) para monitoreo preventivo de Capa Gratuita. |

---

## 3. Ejecución del Motor Compliance-as-Code y Defensa en Vivo (*Live Audit Challenge*)

### Requisitos previos
- Python 3.10+ y AWS CLI v2 autenticado contra la cuenta del grupo (`us-east-1`).

### Ejecución completa de las 16 pruebas automatizadas
```bash
python scripts/auditoria_aws_g4.py --target https://inka-g4.imvic.cl --region us-east-1 --output data/resultado-auditoria-g4.json
```

### Opciones del motor y wrapper Bash
- `--ssh-key <llave.pem>`: consulta `SHOW GRANTS` y `Ssl_cipher` en MariaDB vía SSH bastión (evidencia **directa** de `CHK-DB-GRANTS`). Sin esta opción, ese control se valida de forma **indirecta** y la evidencia lo indica explícitamente.
- `--sync-admin-ip`: actualiza la regla SSH `22/TCP` de `inka-sg-web-g4` a la IP `/32` actual del administrador.
- Wrapper rápido (Linux, macOS o Git Bash en Windows). Si `nmap` no está instalado, prueba los puertos 80/443/22/3306 con conexión TCP directa:
```bash
SSH_KEY=../inka-key-g4.pem bash scripts/auditoria_aws_g4.sh https://inka-g4.imvic.cl
```

### Comandos rápidos de comprobación en tiempo real durante la defensa
```bash
# 1. Comprobar que el puerto 3306 (MariaDB) es inaccesible desde Internet
nmap -Pn -p 80,443,22,3306 inka-g4.imvic.cl

# 2. Verificar certificado TLS válido (Let's Encrypt) y cabeceras HTTP de seguridad (HSTS, CSP, XFO, nosniff)
curl -I https://inka-g4.imvic.cl/index.php

# 3. Verificar denegación de archivos sensibles y redirección de panel administrativo anónimo
curl -i https://inka-g4.imvic.cl/backup/config.php.bak
curl -i https://inka-g4.imvic.cl/config.php
curl -i https://inka-g4.imvic.cl/admin.php

# 4. Verificar rechazo HTTP 403 ante petición POST sin token anti-CSRF
curl -i -X POST -d "producto_id=1&cantidad=1" https://inka-g4.imvic.cl/index.php

# 5. Consultar estado activo de AWS CloudTrail y últimos eventos administrativos
aws cloudtrail get-trail-status --name trail-inka-g4 --region us-east-1
aws cloudtrail lookup-events --region us-east-1 --max-results 5
```
