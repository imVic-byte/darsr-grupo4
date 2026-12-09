window.PROYECTO_G4_DEFAULT = {
  "metadata": {
    "titulo": "Migración Segura de Infraestructura On Premise a AWS mediante Gobernanza Activa y Cumplimiento (Caso Empresa INKA)",
    "institucion": "INACAP Sede La Serena",
    "area_academica": "Informática, Ciberseguridad y Telecomunicaciones",
    "asignatura": "Diseño de Arquitectura de Redes Seguras",
    "unidad": "Unidad 3: Diseño de políticas de seguridad on premise y on cloud",
    "docente": "Marcos Rodríguez Cerda",
    "grupo": 4,
    "identificador_red": "10.4.0.0/16",
    "base_datos_destino": "inka_g4",
    "integrantes": [
      "Victor Durán",
      "Cristopher Latapiat"
    ],
    "fecha_avance_anterior": "2026-11-25",
    "fecha_actualizacion": "2026-12-09",
    "estado_general": "Migración Completada y Verificada en AWS (VPC 10.4.0.0/16 · https://inka-g4.imvic.cl) — Compliance-as-Code 16/16 CUMPLE (100%)",
    "url_sistema": "https://darsr-grupo4-bm0.pages.dev (Dominio personalizado: https://darsr-grupo4.imvic.cl)",
    "url_web_migrada": "https://inka-g4.imvic.cl",
    "url_repositorio": "https://github.com/imVic-byte/darsr-grupo4",
    "ruta_json": "/data/proyecto-grupo4.json",
    "cuenta_aws": "050689028289 (us-east-1)"
  },
  "alcance_sgsi": {
    "declaracion_alcance": "El Sistema de Gestión de Seguridad de la Información (SGSI) de Empresa INKA comprende los procesos, activos de información, componentes tecnológicos y personal técnico asociados a la operación, migración segura y administración de la Plataforma Comercial Corporativa (inka-web) y su Base de Datos Transaccional (inka_db -> inka_g4), abarcando tanto la infraestructura heredada On-Premise (Segmento DMZ 200.100.0.0/29, LAN Usuarios 192.168.10.0/24 y LAN Servidores Internos 192.168.20.0/24 con Servidor de Archivos Samba) como la arquitectura de destino On-Cloud en Amazon Web Services (VPC dedicada 10.4.0.0/16, Subred Pública 10.4.1.0/24 y Subred Privada 10.4.2.0/24) bajo el Modelo de Responsabilidad Compartida.",
    "limites_y_exclusiones": "La seguridad física ambiental, del hardware anfitrión, red global y capa de virtualización (hipervisor Nitro) en los centros de datos de AWS es operada exclusivamente por Amazon Web Services y auditada mediante sus certificaciones ISO/IEC 27001 y SOC 2. Se excluyen de la Declaración de Aplicabilidad únicamente 3 controles del Anexo A (6.7 Teletrabajo, 7.9 Activos fuera de las instalaciones y 8.30 Desarrollo externalizado) por inexistencia de dichas actividades dentro del perímetro operativo definido.",
    "objetivos_seguridad": [
      "Eliminar la exposición directa de la capa de datos trasladando MariaDB desde la DMZ pública (200.100.0.3/29) hacia una subred privada aislada en AWS (10.4.2.0/24) sin IP pública.",
      "Remediar el 100% de las 19 brechas técnicas detectadas (H-G4-01 a H-G4-19) antes de la puesta en producción en la nube, impidiendo heredar vulnerabilidades del entorno origen.",
      "Proteger la confidencialidad e integridad de los datos personales de clientes (RUT, correo, teléfono y dirección) conforme a la Ley 21.719 mediante cifrado TLS en tránsito, KMS AES-256 en reposo y enmascaramiento en vistas administrativas.",
      "Sustituir la evaluación documental estática por verificación continua automatizada (Compliance-as-Code) alineada al Anexo A de ISO/IEC 27001:2022 y a la Ley 21.663."
    ],
    "control_acceso_unificado": {
      "iam_minimo_privilegio": "Prohibición de uso operativo de cuenta root y eliminación de Access Keys root; cuentas IAM nominales por integrante con permisos acotados y usuario de aplicación 'inka_app'@'10.4.1.%' restringido exclusivamente a SELECT/INSERT/UPDATE por tabla sobre inka_g4.",
      "mfa_obligatorio": "Autenticación multifactor (MFA) obligatoria en cuenta AWS Root, en la totalidad de usuarios administrativos IAM y controles reforzados de sesión autenticada con bloqueo por intentos fallidos en el panel administrativo web.",
      "criptografia": "Cifrado en tránsito extremo a extremo (HTTPS/TLS 1.2+ en portal web, TLS obligatorio REQUIRE SSL entre PHP y MariaDB, y transferencia de migración por SSH/SCP) junto con cifrado en reposo AES-256 gestionado con AWS KMS en todos los volúmenes EBS."
    }
  },
  "inventario_activos": [
    {
      "id": "ACT-OP-01",
      "nombre": "Router de Borde Corporativo (Cisco)",
      "tipo": "Red / Perímetro",
      "ambito": "On-Premise",
      "zona": "Borde WAN / DMZ / LAN (VLAN 99, 100, 10, 20)",
      "ip": "203.0.113.18 / 200.100.0.6 / 192.168.10.1 / 192.168.20.1",
      "servicio": "Enrutamiento inter-VLAN, NAT outside/inside y DHCP VLAN 10",
      "clasificacion": "Confidencial",
      "criticidad": "Alta",
      "responsable": "Administrador de Redes INKA"
    },
    {
      "id": "ACT-OP-02",
      "nombre": "Switch DMZ (Cisco)",
      "tipo": "Conmutación Red",
      "ambito": "On-Premise",
      "zona": "DMZ (VLAN 99 y VLAN 100)",
      "ip": "Capa 2 (Gestión interna)",
      "servicio": "Conmutación acceso/troncal 802.1Q hacia Router de Borde",
      "clasificacion": "Interna",
      "criticidad": "Media",
      "responsable": "Administrador de Redes INKA"
    },
    {
      "id": "ACT-OP-03",
      "nombre": "Servidor Web On-Premise (inka-web)",
      "tipo": "Servidor / Aplicación",
      "ambito": "On-Premise (Origen Migración)",
      "zona": "DMZ Pública — 200.100.0.0/29 (VLAN 100)",
      "ip": "200.100.0.1/29",
      "servicio": "Ubuntu 24.04, Apache 2.4 + PHP 8.3 (HTTP 80/TCP), SSH (22/TCP)",
      "clasificacion": "Confidencial",
      "criticidad": "Crítica",
      "responsable": "Equipo de Operaciones TI / Desarrollo INKA"
    },
    {
      "id": "ACT-OP-04",
      "nombre": "Servidor de Base de Datos On-Premise (inka_db)",
      "tipo": "Servidor / Datos",
      "ambito": "On-Premise (Origen Migración)",
      "zona": "DMZ Pública — 200.100.0.0/29 (VLAN 100)",
      "ip": "200.100.0.3/29",
      "servicio": "Ubuntu 24.04, MariaDB 10.11 (3306/TCP), SSH (22/TCP)",
      "clasificacion": "Confidencial",
      "criticidad": "Crítica",
      "responsable": "Administrador de Base de Datos (DBA) INKA"
    },
    {
      "id": "ACT-OP-05",
      "nombre": "Servidor de Archivos Interno (Samba)",
      "tipo": "Servidor Interno",
      "ambito": "On-Premise (Permanente)",
      "zona": "LAN Servidores — 192.168.20.0/24 (VLAN 20)",
      "ip": "192.168.20.10/24",
      "servicio": "Ubuntu Server, Samba (445/TCP carpetas compartidas), SSH (22/TCP)",
      "clasificacion": "Confidencial",
      "criticidad": "Alta",
      "responsable": "Infraestructura Interna INKA"
    },
    {
      "id": "ACT-OP-06",
      "nombre": "Estación de Trabajo y Auditoría",
      "tipo": "Endpoint / Gestión",
      "ambito": "On-Premise (Permanente)",
      "zona": "LAN Usuarios — 192.168.10.0/24 (VLAN 10)",
      "ip": "DHCP (192.168.10.x/24)",
      "servicio": "Estación administrativa, consola AWS CLI, Nmap y auditoría",
      "clasificacion": "Interna",
      "criticidad": "Media",
      "responsable": "Equipo de Seguridad / Grupo 4"
    },
    {
      "id": "ACT-OP-07",
      "nombre": "Switches LAN Usuarios y LAN Servidores (Switch 1 y 2)",
      "tipo": "Conmutación Red",
      "ambito": "On-Premise (Permanente)",
      "zona": "VLAN 10 y VLAN 20",
      "ip": "Capa 2",
      "servicio": "Puertos de acceso corporativos VLAN 10 y VLAN 20",
      "clasificacion": "Interna",
      "criticidad": "Media",
      "responsable": "Administrador de Redes INKA"
    },
    {
      "id": "ACT-INF-08",
      "nombre": "Base de Datos de Clientes y Pedidos (PII Ley 21.719)",
      "tipo": "Activo de Información",
      "ambito": "On-Cloud (Migrado y Protegido en AWS)",
      "zona": "Tabla clientes / pedidos / detalle_pedido",
      "ip": "Lógico (inka_db -> inka_g4)",
      "servicio": "Registros de RUT, nombre, email, teléfono, dirección y órdenes",
      "clasificacion": "Confidencial",
      "criticidad": "Crítica",
      "responsable": "Oficial de Seguridad / Custodio DBA"
    },
    {
      "id": "ACT-INF-09",
      "nombre": "Catálogo Comercial Público (Productos y Servicios)",
      "tipo": "Activo de Información",
      "ambito": "On-Cloud (Migrado y Protegido en AWS)",
      "zona": "Portal público index.php / tabla productos",
      "ip": "Lógico (inka-web)",
      "servicio": "Información comercial pública de precios, descripciones y stock",
      "clasificacion": "Pública",
      "criticidad": "Media",
      "responsable": "Área Comercial / TI INKA"
    },
    {
      "id": "ACT-CL-10",
      "nombre": "VPC Dedicada Empresa INKA Grupo 4 (vpc-00c6f9623f0ff867e)",
      "tipo": "Red Cloud (AWS VPC)",
      "ambito": "On-Cloud (Producción AWS)",
      "zona": "AWS us-east-1a (subnet-0267dc256c6caca5a y subnet-0a2f5ea1b1edb42c7)",
      "ip": "10.4.0.0/16",
      "servicio": "IGW igw-0f7044a8410c224ef, tablas rtb-08cf06f75a9b62a44 (Pública) / rtb-0983dcaf5bb68544c (Privada) y Security Groups",
      "clasificacion": "Interna",
      "criticidad": "Alta",
      "responsable": "Victor Durán / Cristopher Latapiat"
    },
    {
      "id": "ACT-CL-11",
      "nombre": "Instancia EC2 Servidor Web Endurecido (i-01a32e7c9cc6f192d · ec2-web-g4)",
      "tipo": "Cómputo Cloud (EC2 t3.micro)",
      "ambito": "On-Cloud (Operativo en AWS)",
      "zona": "Subred Pública AWS — 10.4.1.0/24 (subnet-0267dc256c6caca5a)",
      "ip": "10.4.1.10 (Privada) / 3.209.97.164 (Elastic IP · inka-g4.imvic.cl)",
      "servicio": "Ubuntu 24.04 LTS, Apache 2.4 + PHP 8.3 endurecido (HTTPS Let's Encrypt TLS 1.3, 80->443, SSH 22 IP Admin /32 en sg-0a40892411d484742), IMDSv2 y EBS KMS vol-05616031f498a3400",
      "clasificacion": "Confidencial",
      "criticidad": "Crítica",
      "responsable": "Victor Durán / Cristopher Latapiat"
    },
    {
      "id": "ACT-CL-12",
      "nombre": "Instancia EC2 Base de Datos Privada (i-03729e14c4ae012de · ec2-db-g4)",
      "tipo": "Cómputo y Datos Cloud (EC2 t3.micro)",
      "ambito": "On-Cloud (Operativo en AWS)",
      "zona": "Subred Privada AWS — 10.4.2.0/24 (subnet-0a2f5ea1b1edb42c7 · Sin IP Pública)",
      "ip": "10.4.2.10/24 (Sin IP Pública)",
      "servicio": "Ubuntu 24.04 LTS, MariaDB 10.11.14 (base inka_g4, TLS 1.3 obligatorio REQUIRE SSL, 3306 exclusivo desde sg-0a40892411d484742 en sg-0462df6fcde96aad7), EBS KMS vol-014ace75db58bc9db",
      "clasificacion": "Confidencial",
      "criticidad": "Crítica",
      "responsable": "Victor Durán / Cristopher Latapiat"
    },
    {
      "id": "ACT-CL-13",
      "nombre": "Plano de Gobernanza AWS (CloudTrail, KMS, Budgets y STS/IAM)",
      "tipo": "Seguridad y Gobernanza Cloud",
      "ambito": "On-Cloud (AWS Cuenta 050689028289)",
      "zona": "Cuenta AWS 050689028289 (Global / us-east-1)",
      "ip": "Plano de Control AWS API",
      "servicio": "CloudTrail activo (trail-inka-g4 -> s3://inka-g4-cloudtrail-050689028289), AWS Budget (inka-free-tier-budget-g4 $1.00 USD), KMS key 8d01eb0e-0ed3-433e-b01b-4c34db8ba380 y federación STS sin llaves Root",
      "clasificacion": "Confidencial",
      "criticidad": "Crítica",
      "responsable": "Victor Durán / Cristopher Latapiat"
    }
  ],
  "hallazgos": [
    {
      "codigo": "H-G4-01",
      "titulo": "Panel administrativo (admin.php) sin control de autenticación ni autorización",
      "vector": "Identidad",
      "severidad": "Crítica",
      "activo_id": "ACT-OP-03",
      "ubicacion": "inka-web/admin.php (líneas 1–11, 51–63) y barra nav en index.php:49",
      "evidencia": "admin.php ejecuta directamente SELECT sobre pedidos INNER JOIN clientes sin verificar sesión ni rol. Petición anónima 'curl -i http://200.100.0.1/admin.php' retorna HTTP 200 exponiendo nombre, RUT, email, teléfono y dirección de todos los clientes.",
      "impacto": "Exfiltración masiva e inmediata de datos personales (PII) por cualquier usuario en Internet; infracción grave a la Ley 21.719.",
      "remediacion": "Implementación de login.php con bcrypt (password_verify), control de sesión obligatorio en admin.php con expiración de 15 min, bloqueo tras 5 intentos fallidos y ocultamiento de enlace administrativo público.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "5.15",
        "8.2",
        "8.3",
        "8.5",
        "5.34"
      ]
    },
    {
      "codigo": "H-G4-02",
      "titulo": "Usuario de base de datos con privilegios globales (ALL PRIVILEGES ON *.*) y host comodín '%'",
      "vector": "Identidad",
      "severidad": "Crítica",
      "activo_id": "ACT-OP-04",
      "ubicacion": "inka_db.sql (líneas 60–61)",
      "evidencia": "Sentencias exactas en script SQL: CREATE USER IF NOT EXISTS 'inka_app'@'%' IDENTIFIED BY 'Inka2026!'; GRANT ALL PRIVILEGES ON *.* TO 'inka_app'@'%' WITH GRANT OPTION;",
      "impacto": "Compromiso total del motor MariaDB (DROP DATABASE, creación de usuarios backdoor, lectura de tablas del sistema) desde cualquier host externo o interno.",
      "remediacion": "Eliminación de 'inka_app'@'%' y creación en inka_g4_hardened.sql de 'inka_app'@'10.4.1.%' limitado exclusivamente a SELECT/UPDATE en productos y SELECT/INSERT en clientes, pedidos y detalle_pedido sobre inka_g4, sin GRANT OPTION.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "5.15",
        "5.18",
        "8.2",
        "8.3"
      ]
    },
    {
      "codigo": "H-G4-03",
      "titulo": "Contraseña débil, predecible y reutilizada en múltiples artefactos ('Inka2026!')",
      "vector": "Identidad",
      "severidad": "Alta",
      "activo_id": "ACT-OP-04",
      "ubicacion": "inka-web/config.php:4, backup/config.php.bak:4 e inka_db.sql:60",
      "evidencia": "define('DB_PASS', 'Inka2026!'); repetido en 3 archivos distintos usando el patrón trivial NombreEmpresa + Año + '!'.",
      "impacto": "Vulnerabilidad ante ataques de diccionario dirigidos y compromiso cruzado de entornos en caso de filtración de un solo archivo.",
      "remediacion": "Rotación por secreto aleatorio de alta entropía (>= 24 caracteres) inyectado únicamente mediante /etc/inka/inka.env fuera del código versionado.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "5.17",
        "8.5",
        "8.28"
      ]
    },
    {
      "codigo": "H-G4-04",
      "titulo": "Existencia de credenciales administrativas por defecto ('cisco' / 'cisco') y ausencia de MFA",
      "vector": "Identidad",
      "severidad": "Crítica",
      "activo_id": "ACT-OP-03",
      "ubicacion": "inka-web/backup/config.php.bak (líneas 6–7) y gestión administrativa",
      "evidencia": "Constantes expuestas: define('ADMIN_DEFAULT_USER', 'cisco'); define('ADMIN_DEFAULT_PASS', 'cisco'); sin segundo factor de autenticación en plano administrativo.",
      "impacto": "Acceso administrativo trivial mediante prueba de credenciales predeterminadas de fabricante y toma de control del entorno.",
      "remediacion": "Eliminación definitiva de cuentas por defecto, hash bcrypt externo para administración web, y MFA obligatorio en AWS Root y usuarios IAM administrativos.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "5.17",
        "8.2",
        "8.5",
        "8.9"
      ]
    },
    {
      "codigo": "H-G4-05",
      "titulo": "Gestión insegura de sesiones y cookies PHP sin atributos de protección",
      "vector": "Identidad",
      "severidad": "Media",
      "activo_id": "ACT-OP-03",
      "ubicacion": "inka-web/index.php:2, carrito.php:2 y checkout.php:2",
      "evidencia": "Invocación directa a session_start() sin configurar session_set_cookie_params (Secure, HttpOnly, SameSite=Strict), sin session.use_strict_mode ni session_regenerate_id().",
      "impacto": "Exposición a secuestro de sesión (Session Hijacking) en red no cifrada y fijación de sesión (Session Fixation).",
      "remediacion": "Función centralizada initSecureApp() en config.php que fuerza HttpOnly=true, Secure=true en HTTPS, SameSite=Strict, use_strict_mode=1 y regeneración de ID tras login.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.5",
        "8.26",
        "8.28"
      ]
    },
    {
      "codigo": "H-G4-06",
      "titulo": "Ausencia de tokens anti-CSRF en formularios transaccionales POST",
      "vector": "Identidad",
      "severidad": "Media",
      "activo_id": "ACT-OP-03",
      "ubicacion": "inka-web/index.php:81, carrito.php:95,108 y checkout.php:120",
      "evidencia": "Los formularios POST que alteran el carrito e insertan órdenes en la base de datos procesan $_POST directamente sin validar origen ni token criptográfico por sesión.",
      "impacto": "Un sitio externo malicioso puede inducir a usuarios con sesión activa a vaciar su carrito o registrar órdenes fraudulentas sin su consentimiento.",
      "remediacion": "Generación de token de 256 bits (random_bytes(32)) y validación en tiempo constante (hash_equals) mediante requireValidCsrf() en cada operación POST.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.26",
        "8.28"
      ]
    },
    {
      "codigo": "H-G4-07",
      "titulo": "Archivo de respaldo residual expuesto en texto plano (backup/config.php.bak)",
      "vector": "Misconfigurations",
      "severidad": "Crítica",
      "activo_id": "ACT-OP-03",
      "ubicacion": "inka-web/backup/config.php.bak (líneas 1–8)",
      "evidencia": "Al poseer extensión .bak, Apache no invoca el intérprete PHP y entrega el código fuente íntegro al ejecutar 'curl http://200.100.0.1/backup/config.php.bak', revelando DB_HOST, DB_USER, DB_PASS y credenciales 'cisco/cisco'.",
      "impacto": "Compromiso directo e inmediato de las credenciales de base de datos y topología interna sin requerir explotación compleja.",
      "remediacion": "Eliminación física del directorio backup/ en el artefacto endurecido y bloqueo explícito de extensiones .bak/.old/.sql/.env mediante FilesMatch en Apache/.htaccess.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.9",
        "8.10",
        "8.12",
        "8.28"
      ]
    },
    {
      "codigo": "H-G4-08",
      "titulo": "Listado de directorios (Directory Listing) habilitado y ausencia de .htaccess",
      "vector": "Misconfigurations",
      "severidad": "Alta",
      "activo_id": "ACT-OP-03",
      "ubicacion": "inka-web/ y subdirectorio inka-web/backup/ (Apache 2.4 por defecto)",
      "evidencia": "El repositorio web carece de archivo .htaccess y Apache 2.4 en Ubuntu mantiene 'Options Indexes' en /var/www/html, permitiendo listar /backup/ desde navegador o curl.",
      "impacto": "Facilita el reconocimiento automatizado y descubrimiento de respaldos, scripts o archivos olvidados dentro del DocumentRoot.",
      "remediacion": "Directiva 'Options -Indexes -MultiViews' incorporada en .htaccess y en el VirtualHost SSL de Apache.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.9",
        "8.20"
      ]
    },
    {
      "codigo": "H-G4-09",
      "titulo": "Credenciales de base de datos hardcodeadas dentro del DocumentRoot web (config.php)",
      "vector": "Misconfigurations",
      "severidad": "Alta",
      "activo_id": "ACT-OP-03",
      "ubicacion": "inka-web/config.php (líneas 2–6)",
      "evidencia": "Credenciales definidas como literales en código ('200.100.0.3', 'inka_app', 'Inka2026!') dentro del directorio público web y versionables en control de código.",
      "impacto": "Exposición de secretos ante cualquier fallo del motor PHP en Apache o al publicar el código fuente en repositorios Git.",
      "remediacion": "Extracción total de secretos hacia /etc/inka/inka.env fuera de /var/www/html (permisos 0640 root:www-data) y bloqueo HTTP 403 directo sobre config.php.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "5.17",
        "8.4",
        "8.9",
        "8.28"
      ]
    },
    {
      "codigo": "H-G4-10",
      "titulo": "Exposición de excepciones técnicas SQL e información interna al usuario final",
      "vector": "Misconfigurations",
      "severidad": "Media",
      "activo_id": "ACT-OP-03",
      "ubicacion": "inka-web/checkout.php:77 y config.php:8",
      "evidencia": "En checkout.php: $error = 'Error al registrar el pedido en la base de datos: ' . $e->getMessage(); y en index.php/admin.php getDBConnection() carece de captura amigable con MYSQLI_REPORT_STRICT activo.",
      "impacto": "Revela nombres de tablas, claves foráneas, direccionamiento IP del motor MariaDB y trazas internas útiles para perfilar ataques.",
      "remediacion": "Desactivación de display_errors, registro interno con error_log() y entrega exclusiva de mensajes genéricos seguros al navegador.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.9",
        "8.26",
        "8.28"
      ]
    },
    {
      "codigo": "H-G4-11",
      "titulo": "Divulgación de cabeceras de versión y ausencia de cabeceras HTTP de seguridad",
      "vector": "Misconfigurations",
      "severidad": "Media",
      "activo_id": "ACT-OP-03",
      "ubicacion": "Configuración Apache 2.4 / PHP 8.3 y respuestas HTTP de inka-web",
      "evidencia": "Ningún script PHP emite Content-Security-Policy, Strict-Transport-Security, X-Frame-Options ni X-Content-Type-Options, exponiendo además banners Server y X-Powered-By por defecto.",
      "impacto": "Mayor superficie ante ataques de Clickjacking, MIME-sniffing, degradación SSL y búsqueda dirigida de CVEs por versión exacta.",
      "remediacion": "Inyección centralizada de CSP, HSTS, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy, header_remove('X-Powered-By') y ServerTokens Prod.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.9",
        "8.21",
        "8.26"
      ]
    },
    {
      "codigo": "H-G4-12",
      "titulo": "Inexistencia de registro de auditoría aplicativa y trazabilidad administrativa",
      "vector": "Misconfigurations",
      "severidad": "Alta",
      "activo_id": "ACT-CL-13",
      "ubicacion": "Infraestructura On-Premise y módulos admin.php / checkout.php",
      "evidencia": "No existe registro estructurado de inicios de sesión, consultas a datos personales de clientes ni bitácora centralizada inmutable de cambios de infraestructura.",
      "impacto": "Imposibilidad de reconstruir incidentes forenses, detectar accesos indebidos o demostrar cumplimiento ante fiscalizaciones (Ley 21.663 y Ley 21.719).",
      "remediacion": "Habilitación de AWS CloudTrail en la cuenta del grupo y función auditSecurityEvent() en PHP que registra eventos JSON con marca UTC, IP y usuario en /var/log/inka/audit.log.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.15",
        "8.16",
        "5.28",
        "5.37"
      ]
    },
    {
      "codigo": "H-G4-13",
      "titulo": "Transmisión de datos personales en texto claro exclusivamente sobre HTTP (puerto 80)",
      "vector": "Datos en Tránsito/Reposo",
      "severidad": "Crítica",
      "activo_id": "ACT-OP-03",
      "ubicacion": "Servidor Web 200.100.0.1/29 (Pauta Secc. 2.2 y 3.1) y checkout.php",
      "evidencia": "El portal opera únicamente en HTTP/80 sin certificado TLS/HTTPS (443); los formularios de checkout transmiten RUT, correo, teléfono y dirección en texto plano.",
      "impacto": "Intercepción pasiva o activa (Man-in-the-Middle) de PII de clientes y credenciales administrativas en tránsito por Internet.",
      "remediacion": "Habilitación obligatoria de HTTPS/TLS 1.2+ en puerto 443 (OpenSSL/Let's Encrypt) con redirección permanente HTTP 301 -> HTTPS y cabecera HSTS.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.24",
        "8.20",
        "8.21",
        "5.34"
      ]
    },
    {
      "codigo": "H-G4-14",
      "titulo": "Canal de comunicación entre servidor web y motor MariaDB sin cifrado TLS",
      "vector": "Datos en Tránsito/Reposo",
      "severidad": "Alta",
      "activo_id": "ACT-OP-04",
      "ubicacion": "inka-web/config.php (línea 11) y motor MariaDB 3306/TCP",
      "evidencia": "La llamada '$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT);' omite ssl_set() y la bandera MYSQLI_CLIENT_SSL, transmitiendo consultas y credenciales sin cifrar.",
      "impacto": "Exposición de tráfico SQL y datos confidenciales ante captura de paquetes dentro del segmento de red compartido.",
      "remediacion": "Uso de mysqli::ssl_set() + MYSQLI_CLIENT_SSL en config.php endurecido y cláusula REQUIRE SSL para 'inka_app'@'10.4.1.%' en inka_g4_hardened.sql.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.24",
        "8.20",
        "8.21"
      ]
    },
    {
      "codigo": "H-G4-15",
      "titulo": "Almacenamiento sin cifrado en reposo y visualización íntegra sin enmascaramiento de PII",
      "vector": "Datos en Tránsito/Reposo",
      "severidad": "Alta",
      "activo_id": "ACT-INF-08",
      "ubicacion": "inka_db.sql (tabla clientes líneas 9–17) y admin.php (líneas 56–58)",
      "evidencia": "Los volúmenes del servidor de BD on-premise no declaran cifrado en reposo y admin.php imprime RUT ('16.842.319-4') y teléfono completos a pantalla sin minimización de datos.",
      "impacto": "Riesgo legal y operacional ante compromiso de almacenamiento o exposición visual indebida bajo los principios de proporcionalidad y seguridad de la Ley 21.719.",
      "remediacion": "Cifrado obligatorio en reposo de volúmenes EBS mediante AWS KMS (AES-256) en ambas instancias EC2 y funciones maskRut() / maskPhone() activas en admin.php.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.24",
        "8.11",
        "5.34",
        "5.12"
      ]
    },
    {
      "codigo": "H-G4-16",
      "titulo": "Ubicación arquitectónica insegura de la Base de Datos en la DMZ pública",
      "vector": "Exposición de Red",
      "severidad": "Crítica",
      "activo_id": "ACT-OP-04",
      "ubicacion": "Segmento DMZ 200.100.0.0/29 — VLAN 100 (Pauta Secc. 2.1 y 2.2)",
      "evidencia": "El servidor MariaDB (200.100.0.3/29) reside en el mismo dominio de difusión DMZ y direccionamiento público que el servidor web (200.100.0.1/29), rompiendo la arquitectura multicapa.",
      "impacto": "Elimina la defensa en profundidad: la capa de persistencia crítica es directamente direccionable desde el borde externo.",
      "remediacion": "Rediseño en VPC 10.4.0.0/16 aislando ec2-db-g4 en la Subred Privada 10.4.2.0/24 sin IP pública ni ruta hacia Internet Gateway.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.20",
        "8.22",
        "8.27"
      ]
    },
    {
      "codigo": "H-G4-17",
      "titulo": "Exposición directa del puerto 3306/TCP (MariaDB) hacia Internet",
      "vector": "Exposición de Red",
      "severidad": "Crítica",
      "activo_id": "ACT-OP-04",
      "ubicacion": "200.100.0.3/29 puerto 3306/TCP + usuario 'inka_app'@'%'",
      "evidencia": "Combinación de IP pública en DMZ sin filtrado perimetral sobre 3306/TCP y cuenta SQL habilitada para '%' permite intentos de autenticación directa desde Internet.",
      "impacto": "Ataques de fuerza bruta, explotación de vulnerabilidades de protocolo MySQL/MariaDB y robo directo de la base inka_db.",
      "remediacion": "Security Group sg-db-g4 que acepta tráfico TCP/3306 única y exclusivamente desde el Security Group sg-web-g4 (y bind-address 10.4.2.10).",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.20",
        "8.21",
        "8.22"
      ]
    },
    {
      "codigo": "H-G4-18",
      "titulo": "Exposición abierta del servicio SSH (22/TCP) en todos los servidores sin IP restringida",
      "vector": "Exposición de Red",
      "severidad": "Alta",
      "activo_id": "ACT-OP-03",
      "ubicacion": "200.100.0.1:22, 200.100.0.3:22 y 192.168.20.10:22 (Pauta Secc. 2.2)",
      "evidencia": "Los tres servidores Ubuntu exponen el demonio SSH en 22/TCP sin listas blancas de origen administrativo ni salto bastión documentado.",
      "impacto": "Superficie permanente a ataques automatizados de fuerza bruta SSH y movimiento lateral con credenciales reutilizadas.",
      "remediacion": "Restricción de 22/TCP en sg-web-g4 exclusivamente al CIDR /32 de administración con par de llaves criptográficas ED25519/RSA (PasswordAuthentication no), y acceso a BD solo vía bastión.",
      "estado": "Remediado y Verificado en AWS (CUMPLE)",
      "controles_soa": [
        "8.20",
        "8.21",
        "5.15",
        "8.5"
      ]
    },
    {
      "codigo": "H-G4-19",
      "titulo": "Ausencia de ACLs o firewall interno entre DMZ y redes internas (riesgo sobre Samba 445/TCP)",
      "vector": "Exposición de Red",
      "severidad": "Alta",
      "activo_id": "ACT-OP-01",
      "ubicacion": "Router de Borde G0/0.100 (DMZ) <-> G0/1 (VLAN 10) y G0/2 (VLAN 20 Samba)",
      "evidencia": "La topología on-premise conecta las subinterfaces DMZ y LAN en el mismo router sin ACLs extendidas ni firewall interno, dejando alcanzable 192.168.20.10:445 desde la DMZ.",
      "impacto": "Un compromiso del servidor web en la DMZ permite pivoteo lateral inmediato hacia el servidor de archivos corporativo Samba (ransomware o exfiltración documental).",
      "remediacion": "Desacople de la capa web/BD hacia VPC aislada en AWS y política específica on-premise exigiendo ACLs denegando tráfico iniciado desde DMZ hacia RFC1918 (VLAN 10 y VLAN 20).",
      "estado": "Mitigado y Verificado (Desacople VPC AWS + Política ACL On-Premise)",
      "controles_soa": [
        "8.20",
        "8.22",
        "5.14"
      ]
    }
  ],
  "matriz_responsabilidad_compartida": [
    {
      "capa": "1. Seguridad Física y Ambiental de Centros de Datos",
      "responsable": "AWS",
      "controles_aws": "Vigilancia perimetral 24/7, control biométrico de data centers, respaldo eléctrico, climatización, extinción de incendios y destrucción certificada de discos físicos.",
      "controles_inka": "Mantener controles físicos locales únicamente sobre las dependencias corporativas on-premise que continúan operando (Router, VLAN 10 y Servidor Samba en VLAN 20); verificar reportes de cumplimiento en AWS Artifact.",
      "controles_soa": [
        "7.1",
        "7.2",
        "7.3",
        "7.4",
        "7.5",
        "7.11",
        "7.14",
        "5.23"
      ]
    },
    {
      "capa": "2. Infraestructura Global, Red Física e Hipervisor",
      "responsable": "AWS",
      "controles_aws": "Operación y parcheo del hipervisor AWS Nitro, aislamiento físico entre clientes (multi-tenancy), red troncal global, almacenamiento subyacente EBS y disponibilidad regional.",
      "controles_inka": "Seleccionar región autorizada, vigilar cuotas y configurar alertas tempranas de consumo con AWS Budgets para asegurar sostenibilidad dentro de la Capa Gratuita.",
      "controles_soa": [
        "5.22",
        "5.23",
        "8.6"
      ]
    },
    {
      "capa": "3. Red Lógica Cloud y Segmentación (VPC, Subredes, SG)",
      "responsable": "Empresa INKA",
      "controles_aws": "Proveer el motor definido por software de Amazon VPC, tablas de enrutamiento, Internet Gateway y evaluación stateful de Security Groups.",
      "controles_inka": "Diseñar y configurar la VPC 10.4.0.0/16, separar Subred Pública (10.4.1.0/24) y Subred Privada (10.4.2.0/24 sin IP pública), y restringir puertos en sg-web-g4 (80/443, 22 /32) y sg-db-g4 (3306 exclusivo desde sg-web-g4).",
      "controles_soa": [
        "8.20",
        "8.21",
        "8.22",
        "8.27"
      ]
    },
    {
      "capa": "4. Sistema Operativo y Motor de Base de Datos (EC2 / MariaDB)",
      "responsable": "Empresa INKA",
      "controles_aws": "Entregar imágenes base oficiales (AMI Ubuntu Server 24.04 LTS) e infraestructura virtual de ejecución.",
      "controles_inka": "Aplicar actualizaciones de seguridad en Ubuntu 24.04, deshabilitar autenticación SSH por contraseña, endurecer Apache 2.4 / PHP 8.3, asegurar MariaDB 10.11 y restringir 'inka_app'@'10.4.1.%' sobre inka_g4.",
      "controles_soa": [
        "8.8",
        "8.9",
        "8.19",
        "5.15",
        "5.18"
      ]
    },
    {
      "capa": "5. Seguridad de la Aplicación Web (inka-web) y Secretos",
      "responsable": "Empresa INKA",
      "controles_aws": "Sin intervención sobre el código de aplicación desplegado en instancias EC2 IaaS.",
      "controles_inka": "Sanear las vulnerabilidades de código (autenticación bcrypt en admin.php, CSRF, cookies seguras, eliminación de config.php.bak, externalización de credenciales en /etc/inka/inka.env, cabeceras HTTP y manejo seguro de errores).",
      "controles_soa": [
        "8.4",
        "8.25",
        "8.26",
        "8.28",
        "8.31",
        "8.32"
      ]
    },
    {
      "capa": "6. Gestión de Identidades y Accesos (IAM, MFA y Usuarios)",
      "responsable": "Compartida (Operación INKA sobre servicio IAM de AWS)",
      "controles_aws": "Disponibilizar y asegurar la plataforma global de AWS IAM, STS y soporte de tokens MFA.",
      "controles_inka": "Habilitar MFA obligatorio en Root y cuentas IAM administrativas, eliminar llaves de acceso root, aplicar políticas IAM de mínimo privilegio y gestionar altas/bajas de operadores.",
      "controles_soa": [
        "5.15",
        "5.16",
        "5.17",
        "5.18",
        "8.2",
        "8.3",
        "8.5"
      ]
    },
    {
      "capa": "7. Cifrado, Datos de Clientes (PII) y Auditoría Continua",
      "responsable": "Empresa INKA",
      "controles_aws": "Proveer los servicios gestionados AWS KMS (generación/custodia de claves AES-256) y AWS CloudTrail.",
      "controles_inka": "Clasificar la información, activar cifrado KMS en volúmenes EBS, implementar TLS en portal web (443) y en conexión a MariaDB (3306), enmascarar RUT/teléfono (Ley 21.719), activar CloudTrail y ejecutar el script Compliance-as-Code.",
      "controles_soa": [
        "5.12",
        "5.34",
        "8.11",
        "8.15",
        "8.16",
        "8.24"
      ]
    }
  ],
  "soa_controles": [
    {
      "codigo": "5.1",
      "dominio": "Organizacional",
      "nombre": "Políticas para la seguridad de la información",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Establece la Política General y políticas específicas On-Premise y On-Cloud de Empresa INKA.",
      "hallazgos_vinculados": [
        "H-G4-01",
        "H-G4-16"
      ],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.2",
      "dominio": "Organizacional",
      "nombre": "Roles y responsabilidades en seguridad de la información",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Define responsabilidades del Comité/Oficial de Seguridad, Administradores Cloud, DBA y Desarrollo.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.3",
      "dominio": "Organizacional",
      "nombre": "Segregación de funciones",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Separa privilegios operativos de la cuenta aplicación BD frente a la administración de infraestructura y auditoría.",
      "hallazgos_vinculados": [
        "H-G4-02"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.4",
      "dominio": "Organizacional",
      "nombre": "Responsabilidades de la dirección",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Mandato directivo que respalda la migración segura a AWS y el cumplimiento obligatorio de políticas.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.5",
      "dominio": "Organizacional",
      "nombre": "Contacto con las autoridades",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Procedimiento de reporte ante ANCI/CSIRT Nacional (Ley 21.663) y Agencia de Protección de Datos (Ley 21.719).",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.6",
      "dominio": "Organizacional",
      "nombre": "Contacto con grupos de interés especial",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Suscripción a boletines de seguridad de Ubuntu USN, MariaDB, PHP y AWS Security Bulletins.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "5.7",
      "dominio": "Organizacional",
      "nombre": "Inteligencia de amenazas",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Análisis de vectores de amenaza cloud y on-premise aplicado al diagnóstico ofensivo de Empresa INKA.",
      "hallazgos_vinculados": [
        "H-G4-17",
        "H-G4-18"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.8",
      "dominio": "Organizacional",
      "nombre": "Seguridad de la información en la gestión de proyectos",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Integración de seguridad por diseño desde la planificación del proyecto de migración a AWS.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.9",
      "dominio": "Organizacional",
      "nombre": "Inventario de información y otros activos asociados",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Registro estructurado de los 13 activos críticos on-premise, de información y on-cloud.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.10",
      "dominio": "Organizacional",
      "nombre": "Uso aceptable de la información y otros activos asociados",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Reglas sobre manejo de credenciales, prohibición de respaldos en carpetas públicas y uso de recursos cloud.",
      "hallazgos_vinculados": [
        "H-G4-07",
        "H-G4-09"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.11",
      "dominio": "Organizacional",
      "nombre": "Devolución de activos",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Revocación de llaves SSH/IAM y devolución de credenciales al término de funciones o proyecto.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "5.12",
      "dominio": "Organizacional",
      "nombre": "Clasificación de la información",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Clasificación explícita en Pública, Interna y Confidencial para todos los activos del inventario.",
      "hallazgos_vinculados": [
        "H-G4-15"
      ],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.13",
      "dominio": "Organizacional",
      "nombre": "Etiquetado de la información",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Etiquetado aplicado y verificado en AWS (Tags Proyecto=INKA, Grupo=4, Clasificacion=Confidencial/Publica/Interna en VPC, Subredes, SGs, EC2, Volúmenes EBS y EIP).",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.14",
      "dominio": "Organizacional",
      "nombre": "Transferencia de información",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Uso obligatorio de canales cifrados SSH/SCP/HTTPS durante la migración de código y datos hacia AWS.",
      "hallazgos_vinculados": [
        "H-G4-13",
        "H-G4-19"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.15",
      "dominio": "Organizacional",
      "nombre": "Control de acceso",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Política de Control de Acceso Unificada cubriendo IAM, aplicación web, red y motor MariaDB.",
      "hallazgos_vinculados": [
        "H-G4-01",
        "H-G4-02",
        "H-G4-18"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.16",
      "dominio": "Organizacional",
      "nombre": "Gestión de identidades",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Identidades nominales únicas en AWS IAM y eliminación de cuentas genéricas compartidas.",
      "hallazgos_vinculados": [
        "H-G4-04"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.17",
      "dominio": "Organizacional",
      "nombre": "Información de autenticación",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Gestión segura de secretos fuera del código, longitud mínima, rotación y prohibición de claves por defecto.",
      "hallazgos_vinculados": [
        "H-G4-03",
        "H-G4-04",
        "H-G4-09"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.18",
      "dominio": "Organizacional",
      "nombre": "Derechos de acceso",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Aplicación estricta de mínimo privilegio en usuario SQL 'inka_app'@'10.4.1.%' y políticas IAM.",
      "hallazgos_vinculados": [
        "H-G4-02"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.19",
      "dominio": "Organizacional",
      "nombre": "Seguridad de la información en las relaciones con proveedores",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Evaluación del proveedor cloud AWS bajo estándares internacionales de seguridad.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.20",
      "dominio": "Organizacional",
      "nombre": "Abordar la seguridad de la información en acuerdos con proveedores",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Delimitación contractual y técnica mediante la Matriz de Responsabilidad Compartida AWS vs. INKA.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.21",
      "dominio": "Organizacional",
      "nombre": "Gestión de la seguridad en la cadena de suministro TIC",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Uso exclusivo de repositorios oficiales APT Ubuntu 24.04 e imágenes AMI verificadas de AWS.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.22",
      "dominio": "Organizacional",
      "nombre": "Monitoreo, revisión y gestión de cambios de servicios de proveedores",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Supervisión activa de servicios AWS mediante CloudTrail (trail-inka-g4) y alerta mensual en AWS Budgets (inka-free-tier-budget-g4 $1.00 USD).",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.23",
      "dominio": "Organizacional",
      "nombre": "Seguridad de la información para el uso de servicios en la nube",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Gobernanza específica para AWS: cuenta asegurada, arquitectura VPC dedicada, cifrado y auditoría activa.",
      "hallazgos_vinculados": [
        "H-G4-12",
        "H-G4-16"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.24",
      "dominio": "Organizacional",
      "nombre": "Planificación y preparación de la gestión de incidentes",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Definición de flujo de contención mediante aislamiento de Security Groups y revocación IAM.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "5.25",
      "dominio": "Organizacional",
      "nombre": "Evaluación y decisión sobre eventos de seguridad",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Clasificación automatizada de eventos de seguridad en /var/log/inka/audit.log (JSON UTC), bloqueo por fuerza bruta en login.php y AWS CloudTrail.",
      "hallazgos_vinculados": [
        "H-G4-12"
      ],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.26",
      "dominio": "Organizacional",
      "nombre": "Respuesta a incidentes de seguridad de la información",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Procedimiento de respuesta ante exposición de credenciales o intentos de intrusión detectados.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "5.27",
      "dominio": "Organizacional",
      "nombre": "Aprendizaje de los incidentes de seguridad de la información",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Retroalimentación de las 19 brechas históricas on-premise para endurecer la arquitectura cloud.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.28",
      "dominio": "Organizacional",
      "nombre": "Recopilación de evidencias",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Preservación de logs en AWS CloudTrail y /var/log/inka/audit.log con marcas temporales UTC.",
      "hallazgos_vinculados": [
        "H-G4-12"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.29",
      "dominio": "Organizacional",
      "nombre": "Seguridad de la información durante una interrupción",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Mantención de controles de acceso y cifrado durante la ventana de transición on-premise a AWS.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "5.30",
      "dominio": "Organizacional",
      "nombre": "Preparación de las TIC para la continuidad del negocio",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Estrategia de snapshots cifrados de EBS y respaldos lógicos cifrados de inka_g4.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "5.31",
      "dominio": "Organizacional",
      "nombre": "Requisitos legales, estatutarios, reglamentarios y contractuales",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Alineación normativa explícita con Ley 21.663 (Marco de Ciberseguridad) y Ley 21.719 (Datos Personales).",
      "hallazgos_vinculados": [
        "H-G4-01",
        "H-G4-15"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.32",
      "dominio": "Organizacional",
      "nombre": "Derechos de propiedad intelectual",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Uso de software de código abierto licenciado (Ubuntu, Apache, PHP, MariaDB) y código propio INKA.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.33",
      "dominio": "Organizacional",
      "nombre": "Protección de los registros",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Resguardo contra modificación de bitácoras administrativas en S3/CloudTrail y servidor.",
      "hallazgos_vinculados": [
        "H-G4-12"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.34",
      "dominio": "Organizacional",
      "nombre": "Privacidad y protección de datos personales (PII)",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Protección integral de RUT, correo, teléfono y dirección mediante acceso autenticado, cifrado y enmascaramiento.",
      "hallazgos_vinculados": [
        "H-G4-01",
        "H-G4-13",
        "H-G4-15"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "5.35",
      "dominio": "Organizacional",
      "nombre": "Revisión independiente de la seguridad de la información",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Verificación técnica independiente automatizada mediante scripts/auditoria_aws_g4.py (16/16 pruebas aprobadas en vivo).",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.36",
      "dominio": "Organizacional",
      "nombre": "Cumplimiento de políticas, reglas y normas de seguridad",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Contraste automatizado CUMPLE / NO CUMPLE en plataforma de gobernanza (100% cumplimiento técnico verificado contra la SoA).",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "5.37",
      "dominio": "Organizacional",
      "nombre": "Procedimientos operativos documentados",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Documentación formal de despliegue seguro, endurecimiento y operación en repositorio darsr-grupo4.",
      "hallazgos_vinculados": [
        "H-G4-12"
      ],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "6.1",
      "dominio": "Personas",
      "nombre": "Selección (investigación de antecedentes)",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Verificación de idoneidad para personal con privilegios administrativos sobre datos de clientes.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "6.2",
      "dominio": "Personas",
      "nombre": "Términos y condiciones de contratación",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Cláusulas de responsabilidad en seguridad y protección de datos incorporadas en la Política General.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "6.3",
      "dominio": "Personas",
      "nombre": "Concientización, educación y capacitación en seguridad",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Capacitación técnica en responsabilidad compartida cloud, higiene de secretos y codificación segura.",
      "hallazgos_vinculados": [
        "H-G4-03",
        "H-G4-07"
      ],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "6.4",
      "dominio": "Personas",
      "nombre": "Proceso disciplinario",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Régimen formal de sanciones definido en la Política General ante incumplimientos deliberados o negligentes.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "6.5",
      "dominio": "Personas",
      "nombre": "Responsabilidades tras la terminación o cambio de empleo",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Desactivación inmediata de accesos IAM/SSH y deber permanente de confidencialidad.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "6.6",
      "dominio": "Personas",
      "nombre": "Acuerdos de confidencialidad o no divulgación (NDA)",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Exigencia de reserva sobre bases de clientes e infraestructura para todo operador autorizado.",
      "hallazgos_vinculados": [
        "H-G4-15"
      ],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "6.7",
      "dominio": "Personas",
      "nombre": "Teletrabajo",
      "aplicable": false,
      "estado": "Excluido",
      "justificacion": "EXCLUIDO: La administración técnica de los sistemas en alcance se restringe por política exclusivamente a las dependencias corporativas e IP fija institucional autorizada en el Security Group (22/TCP), sin modalidad de teletrabajo habilitada.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "NO_APLICA"
    },
    {
      "codigo": "6.8",
      "dominio": "Personas",
      "nombre": "Reporte de eventos de seguridad de la información",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Canal obligatorio de notificación interna de vulnerabilidades, accesos anómalos o incidentes.",
      "hallazgos_vinculados": [
        "H-G4-12"
      ],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.1",
      "dominio": "Físico",
      "nombre": "Perímetros de seguridad física",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Control perimetral físico mantenido en sala de servidores on-premise (VLAN 20) y heredado de AWS en la nube.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.2",
      "dominio": "Físico",
      "nombre": "Controles físicos de entrada",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Biometría y control de acceso físico al centro de datos local de Empresa INKA y centros de datos AWS.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.3",
      "dominio": "Físico",
      "nombre": "Seguridad de oficinas, despachos e instalaciones",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Resguardo físico del equipamiento de comunicaciones (Router y Switches VLAN 10/20) en sede INKA.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.4",
      "dominio": "Físico",
      "nombre": "Monitoreo de la seguridad física",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Circuito cerrado de televisión (CCTV) activo en instalaciones on-premise y monitoreo 24/7 por AWS.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.5",
      "dominio": "Físico",
      "nombre": "Protección contra amenazas físicas y ambientales",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Protección ambiental local y delegación hacia infraestructura global certificada de AWS.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.6",
      "dominio": "Físico",
      "nombre": "Trabajo en áreas seguras",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Restricción de intervención presencial sobre racks de comunicaciones y servidor de archivos Samba.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.7",
      "dominio": "Físico",
      "nombre": "Escritorio limpio y pantalla limpia",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Bloqueo automático de sesión en Estación de Trabajo/Auditoría (VLAN 10) y expiración en admin.php.",
      "hallazgos_vinculados": [
        "H-G4-01"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "7.8",
      "dominio": "Físico",
      "nombre": "Ubicación y protección de equipos",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Aislamiento físico de equipos de red y servidores locales respecto de áreas públicas.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.9",
      "dominio": "Físico",
      "nombre": "Seguridad de los activos fuera de las instalaciones",
      "aplicable": false,
      "estado": "Excluido",
      "justificacion": "EXCLUIDO: El alcance del SGSI comprende únicamente servidores fijos de centro de datos on-premise, estaciones fijas de la VLAN 10 e infraestructura cloud en AWS, sin equipamiento físico móvil asignado fuera del recinto.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "NO_APLICA"
    },
    {
      "codigo": "7.10",
      "dominio": "Físico",
      "nombre": "Medios de almacenamiento",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Gestión segura de volúmenes EBS cifrados y medios locales utilizados en respaldos.",
      "hallazgos_vinculados": [
        "H-G4-15"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "7.11",
      "dominio": "Físico",
      "nombre": "Servicios de suministro (energía y telecomunicaciones)",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Redundancia eléctrica/red en AWS y respaldo básico en sala técnica local.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.12",
      "dominio": "Físico",
      "nombre": "Seguridad del cableado",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Canalización protegida del cableado estructurado de VLAN 10, VLAN 20 y troncales locales.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.13",
      "dominio": "Físico",
      "nombre": "Mantenimiento de equipos",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Mantenimiento de hardware subyacente ejecutado por AWS en EC2 y por personal TI en red local.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "7.14",
      "dominio": "Físico",
      "nombre": "Eliminación o reutilización segura de equipos",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Borrado criptográfico/sanitización segura de discos de servidores DMZ on-premise tras completar la migración.",
      "hallazgos_vinculados": [
        "H-G4-07",
        "H-G4-15"
      ],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "8.1",
      "dominio": "Tecnológico",
      "nombre": "Dispositivos finales de usuario",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Administración SSH permitida únicamente con llave criptográfica ED25519 (PasswordAuthentication no) desde estación autorizada /32.",
      "hallazgos_vinculados": [
        "H-G4-18"
      ],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "8.2",
      "dominio": "Tecnológico",
      "nombre": "Derechos de acceso privilegiado",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Restricción estricta de root AWS, sudo en EC2, roles IAM y revocación de ALL PRIVILEGES en MariaDB.",
      "hallazgos_vinculados": [
        "H-G4-01",
        "H-G4-02",
        "H-G4-04"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.3",
      "dominio": "Tecnológico",
      "nombre": "Restricción del acceso a la información",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Control de acceso autenticado a admin.php y bloqueo HTTP 403 sobre archivos internos.",
      "hallazgos_vinculados": [
        "H-G4-01",
        "H-G4-02",
        "H-G4-07"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.4",
      "dominio": "Tecnológico",
      "nombre": "Acceso al código fuente",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Gestión controlada en repositorio GitHub darsr-grupo4 sin credenciales embebidas en el código.",
      "hallazgos_vinculados": [
        "H-G4-09"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.5",
      "dominio": "Tecnológico",
      "nombre": "Autenticación segura",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "MFA obligatorio en AWS Root/IAM, llaves SSH, bcrypt en login administrativo y cookies de sesión seguras.",
      "hallazgos_vinculados": [
        "H-G4-01",
        "H-G4-03",
        "H-G4-04",
        "H-G4-05",
        "H-G4-18"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.6",
      "dominio": "Tecnológico",
      "nombre": "Gestión de la capacidad",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Dimensionamiento EC2 en Capa Gratuita y monitoreo proactivo de límites mediante AWS Budgets.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.7",
      "dominio": "Tecnológico",
      "nombre": "Protección contra malware",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Instancias Ubuntu 24.04 LTS aprovisionadas solo desde repositorios oficiales firmados con unattended-upgrades activo y superficie mínima.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "8.8",
      "dominio": "Tecnológico",
      "nombre": "Gestión de vulnerabilidades técnicas",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Auditoría ofensiva de código/red (19 hallazgos) y remediación previa a producción.",
      "hallazgos_vinculados": [
        "H-G4-07",
        "H-G4-10",
        "H-G4-11"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.9",
      "dominio": "Tecnológico",
      "nombre": "Gestión de la configuración",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Línea base endurecida para Apache (.htaccess, cabeceras, sin listado de directorios), PHP, MariaDB y SG.",
      "hallazgos_vinculados": [
        "H-G4-04",
        "H-G4-07",
        "H-G4-08",
        "H-G4-09",
        "H-G4-10",
        "H-G4-11"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.10",
      "dominio": "Tecnológico",
      "nombre": "Eliminación de información",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Eliminación definitiva de respaldos residuales inseguros (backup/config.php.bak) en el despliegue destino.",
      "hallazgos_vinculados": [
        "H-G4-07"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.11",
      "dominio": "Tecnológico",
      "nombre": "Enmascaramiento de datos",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Enmascaramiento dinámico de RUT (**.* **.319-4) y teléfono en el panel admin.php.",
      "hallazgos_vinculados": [
        "H-G4-15"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.12",
      "dominio": "Tecnológico",
      "nombre": "Prevención de fuga de datos (DLP)",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Supresión de trazas SQL al navegador, bloqueo de archivos .bak/.sql/.env y aislamiento privado de BD.",
      "hallazgos_vinculados": [
        "H-G4-07",
        "H-G4-10"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.13",
      "dominio": "Tecnológico",
      "nombre": "Copias de seguridad de la información",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Snapshots periódicos cifrados de volúmenes EBS en AWS fuera del directorio web público.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "8.14",
      "dominio": "Tecnológico",
      "nombre": "Redundancia de las instalaciones de procesamiento",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Aprovechamiento de infraestructura resiliente de AWS y capacidad de recuperación mediante AMI/Snapshots.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "8.15",
      "dominio": "Tecnológico",
      "nombre": "Registro de eventos (Logging)",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Activación planificada de AWS CloudTrail y registro activo JSON de eventos de seguridad en la app web.",
      "hallazgos_vinculados": [
        "H-G4-12"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.16",
      "dominio": "Tecnológico",
      "nombre": "Actividades de monitoreo",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Ejecución periódica del script auditoria_aws_g4.py para detectar desviaciones de configuración.",
      "hallazgos_vinculados": [
        "H-G4-12"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.17",
      "dominio": "Tecnológico",
      "nombre": "Sincronización del reloj",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Sincronización NTP activa con Amazon Time Sync Service (chrony) en ambas instancias EC2 y marcas UTC ISO-8601 en bitácoras.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "8.18",
      "dominio": "Tecnológico",
      "nombre": "Uso de programas utilitarios privilegiados",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Separación estricta de privilegios en SO (www-data sin sudo y secretos en /etc/inka/inka.env con modo 0640 root:www-data).",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "8.19",
      "dominio": "Tecnológico",
      "nombre": "Instalación de software en sistemas operativos",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Instalación controlada exclusivamente de Apache 2.4, PHP 8.3, Certbot y MariaDB 10.11 desde repositorios oficiales Ubuntu 24.04.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "8.20",
      "dominio": "Tecnológico",
      "nombre": "Seguridad de las redes",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Arquitectura defensiva en VPC 10.4.0.0/16, Security Groups stateful y ACLs en router on-premise.",
      "hallazgos_vinculados": [
        "H-G4-08",
        "H-G4-13",
        "H-G4-14",
        "H-G4-16",
        "H-G4-17",
        "H-G4-18",
        "H-G4-19"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.21",
      "dominio": "Tecnológico",
      "nombre": "Seguridad de los servicios de red",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Exposición exclusiva de 80/443 en capa web, cierre externo total de 3306 y restricción por IP en SSH 22.",
      "hallazgos_vinculados": [
        "H-G4-11",
        "H-G4-13",
        "H-G4-14",
        "H-G4-17",
        "H-G4-18"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.22",
      "dominio": "Tecnológico",
      "nombre": "Segregación de redes",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Separación estricta entre Subred Pública (10.4.1.0/24) y Subred Privada (10.4.2.0/24), más aislamiento de VLAN 20.",
      "hallazgos_vinculados": [
        "H-G4-16",
        "H-G4-17",
        "H-G4-19"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.23",
      "dominio": "Tecnológico",
      "nombre": "Filtrado web",
      "aplicable": true,
      "estado": "Planificado",
      "justificacion": "Subred privada de base de datos sin salida directa a Internet (sin IGW ni NAT Gateway permanente).",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "PLANIFICADO_OPERACION"
    },
    {
      "codigo": "8.24",
      "dominio": "Tecnológico",
      "nombre": "Uso de criptografía",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "HTTPS/TLS en portal web, TLS en conexión MySQLi -> MariaDB y cifrado AES-256 con AWS KMS en EBS.",
      "hallazgos_vinculados": [
        "H-G4-13",
        "H-G4-14",
        "H-G4-15"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.25",
      "dominio": "Tecnológico",
      "nombre": "Ciclo de vida de desarrollo seguro",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Revisión de seguridad estática y saneamiento del código PHP/SQL antes del paso a entorno cloud.",
      "hallazgos_vinculados": [
        "H-G4-06",
        "H-G4-10"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.26",
      "dominio": "Tecnológico",
      "nombre": "Requisitos de seguridad de las aplicaciones",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Protección CSRF, sesiones endurecidas, cabeceras CSP/HSTS, validación RUT módulo 11 y control de stock.",
      "hallazgos_vinculados": [
        "H-G4-05",
        "H-G4-06",
        "H-G4-10",
        "H-G4-11"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.27",
      "dominio": "Tecnológico",
      "nombre": "Arquitectura de sistemas seguros y principios de ingeniería",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Diseño de dos capas desacopladas (Web pública / Datos privados) bajo principio de defensa en profundidad.",
      "hallazgos_vinculados": [
        "H-G4-16"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.28",
      "dominio": "Tecnológico",
      "nombre": "Codificación segura",
      "aplicable": true,
      "estado": "Verificado",
      "justificacion": "Consultas preparadas parametrizadas, escape htmlspecialchars, externalización de secretos y manejo seguro de excepciones.",
      "hallazgos_vinculados": [
        "H-G4-03",
        "H-G4-05",
        "H-G4-06",
        "H-G4-07",
        "H-G4-09",
        "H-G4-10"
      ],
      "verificacion_compliance": "CUMPLE"
    },
    {
      "codigo": "8.29",
      "dominio": "Tecnológico",
      "nombre": "Pruebas de seguridad en el desarrollo y la aceptación",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Ejecución completa de batería de 16 sondas de seguridad (Nmap/TCP, TLS 1.3, cabeceras, CSRF, cookies, SQL grants) y flujo E2E antes de puesta en marcha.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "8.30",
      "dominio": "Tecnológico",
      "nombre": "Desarrollo externalizado",
      "aplicable": false,
      "estado": "Excluido",
      "justificacion": "EXCLUIDO: Empresa INKA no subcontrata desarrollo de software a terceros externos; la auditoría y remediación de inka-web se ejecuta internamente.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "NO_APLICA"
    },
    {
      "codigo": "8.31",
      "dominio": "Tecnológico",
      "nombre": "Separación de los entornos de desarrollo, prueba y producción",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Separación entre el repositorio local de remediación/auditoría y el entorno productivo AWS VPC 10.4.0.0/16.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "8.32",
      "dominio": "Tecnológico",
      "nombre": "Gestión de cambios",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Control de versiones trazable con commits nominales de todos los integrantes en GitHub darsr-grupo4.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "8.33",
      "dominio": "Tecnológico",
      "nombre": "Información de pruebas",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Uso controlado de registros sintéticos iniciales de inka_db.sql durante validación pre-operativa.",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    },
    {
      "codigo": "8.34",
      "dominio": "Tecnológico",
      "nombre": "Protección de los sistemas de información durante pruebas de auditoría",
      "aplicable": true,
      "estado": "Implementado",
      "justificacion": "Pruebas activas de Compliance-as-Code diseñadas de modo no destructivo (lectura de API AWS y sondas HTTP/TCP seguras).",
      "hallazgos_vinculados": [],
      "verificacion_compliance": "CUMPLE_DOCUMENTAL"
    }
  ],
  "plan_migracion": {
    "arquitectura_destino": {
      "vpc_cidr": "10.4.0.0/16 (vpc-00c6f9623f0ff867e)",
      "region_sugerida": "us-east-1 (N. Virginia — Cuenta 050689028289)",
      "subred_publica": {
        "nombre": "subnet-pub-web-g4 (subnet-0267dc256c6caca5a)",
        "cidr": "10.4.1.0/24",
        "ruta_salida": "0.0.0.0/0 -> igw-0f7044a8410c224ef (rtb-08cf06f75a9b62a44)",
        "instancia": "ec2-web-g4 (i-01a32e7c9cc6f192d · Ubuntu 24.04, Apache 2.4 + PHP 8.3 endurecido, IP privada 10.4.1.10, Elastic IP 3.209.97.164 · https://inka-g4.imvic.cl)"
      },
      "subred_privada": {
        "nombre": "subnet-priv-db-g4 (subnet-0a2f5ea1b1edb42c7)",
        "cidr": "10.4.2.0/24",
        "ruta_salida": "Solo ruta local 10.4.0.0/16 -> local en rtb-0983dcaf5bb68544c (Sin IP pública, sin IGW y costo $0 sin NAT Gateway)",
        "instancia": "ec2-db-g4 (i-03729e14c4ae012de · Ubuntu 24.04, MariaDB 10.11.14, base inka_g4 con TLS 1.3 REQUIRE SSL, IP privada 10.4.2.10)"
      },
      "security_groups": [
        {
          "nombre": "inka-sg-web-g4 (sg-0a40892411d484742)",
          "descripcion": "Capa Web Pública bajo mínimo privilegio",
          "inbound": [
            "TCP 80 (HTTP) desde 0.0.0.0/0 (Redirección permanente 301 hacia HTTPS 443)",
            "TCP 443 (HTTPS Let's Encrypt TLS 1.3) desde 0.0.0.0/0",
            "TCP 22 (SSH ED25519) exclusivamente desde IP pública de administración /32 (201.246.201.17/32)"
          ],
          "outbound": [
            "TCP 3306 (MariaDB TLS) y TCP 22 (Bastión) hacia sg-0462df6fcde96aad7 (inka-sg-db-g4)",
            "TCP 80/443 hacia 0.0.0.0/0 (Repositorios oficiales APT Ubuntu y renovación ACME Let's Encrypt)"
          ]
        },
        {
          "nombre": "inka-sg-db-g4 (sg-0462df6fcde96aad7)",
          "descripcion": "Capa de Datos Privada Aislada (Cero exposición a Internet)",
          "inbound": [
            "TCP 3306 (MariaDB TLS 1.3 REQUIRE SSL) única y exclusivamente desde Security Group sg-0a40892411d484742",
            "TCP 22 (SSH ED25519) única y exclusivamente desde Security Group sg-0a40892411d484742 (salto bastión)"
          ],
          "outbound": [
            "Respuestas stateful hacia sg-0a40892411d484742 dentro de VPC 10.4.0.0/16"
          ]
        }
      ]
    },
    "etapas": [
      {
        "fase": "Etapa 1",
        "nombre": "Diagnóstico Ofensivo On-Premise y Estructuración del SGSI",
        "estado": "Completado",
        "porcentaje": 100,
        "detalle": "Auditoría exhaustiva de topología DMZ/LAN, código PHP (7 archivos) y script inka_db.sql identificando los 19 hallazgos H-G4-01 a H-G4-19, inventario de 13 activos, Matriz de Responsabilidad Compartida y SoA de 93 controles ISO/IEC 27001:2022.",
        "evidencia": "Hallazgos H-G4-01..19 con evidencia exacta de línea/red registrados en /data/proyecto-grupo4.json."
      },
      {
        "fase": "Etapa 2",
        "nombre": "Saneamiento de Código Web, Script SQL de Mínimo Privilegio y Políticas",
        "estado": "Completado",
        "porcentaje": 100,
        "detalle": "Remediación total en remediacion/inka-web/ (login bcrypt costo 12, bloqueo fuerza bruta, CSRF 256-bit, cookies Secure/HttpOnly/SameSite=Strict, cabeceras HSTS/CSP/XFO, máscara RUT/teléfono Ley 21.719, secretos en /etc/inka/inka.env, eliminación de config.php.bak) e inka_g4_hardened.sql ('inka_app'@'10.4.1.%' REQUIRE SSL).",
        "evidencia": "Artefactos verificados en /remediacion/ y políticas POL-GEN-INKA-001, POL-ESP-ONPREM-002 y POL-ESP-CLOUD-003."
      },
      {
        "fase": "Etapa 3",
        "nombre": "Plataforma Web de Gobernanza y Motor Compliance-as-Code",
        "estado": "Completado",
        "porcentaje": 100,
        "detalle": "Aplicación web interactiva con los 10 módulos obligatorios, KPIs dinámicos, ingesta JSON de auditoría, exportación PDF (Secciones 0 a 9) y script scripts/auditoria_aws_g4.py de 16 sondas activas.",
        "evidencia": "Publicado en https://darsr-grupo4-bm0.pages.dev (https://darsr-grupo4.imvic.cl) y https://github.com/imVic-byte/darsr-grupo4."
      },
      {
        "fase": "Etapa 4",
        "nombre": "Gobernanza y Aseguramiento de Cuenta AWS (STS, Budgets y CloudTrail)",
        "estado": "Completado",
        "porcentaje": 100,
        "detalle": "Verificación de cero llaves Root (AccountAccessKeysPresent=0), operación mediante credenciales temporales federadas STS (voclabs), creación de presupuesto mensual en AWS Budgets (inka-free-tier-budget-g4 $1.00 USD) y activación de AWS CloudTrail multi-región.",
        "evidencia": "arn:aws:cloudtrail:us-east-1:050689028289:trail/trail-inka-g4 (IsLogging=true) y Budget inka-free-tier-budget-g4 (HEALTHY)."
      },
      {
        "fase": "Etapa 5",
        "nombre": "Despliegue de VPC 10.4.0.0/16, Instancias EC2 con EBS KMS y Base inka_g4",
        "estado": "Completado",
        "porcentaje": 100,
        "detalle": "Implementación de vpc-00c6f9623f0ff867e, subred pública 10.4.1.0/24 y privada aislada 10.4.2.0/24 (sin NAT GW), Security Groups sg-0a40892411d484742 / sg-0462df6fcde96aad7, instancias i-01a32e7c9cc6f192d y i-03729e14c4ae012de con EBS KMS AES-256 e importación mysql inka_g4 < inka_db.sql + endurecimiento TLS.",
        "evidencia": "vol-05616031f498a3400 y vol-014ace75db58bc9db (Encrypted=True, KMS 8d01eb0e-0ed3-433e-b01b-4c34db8ba380); ec2-db-g4=10.4.2.10 (PublicIp=None)."
      },
      {
        "fase": "Etapa 6",
        "nombre": "Puesta en Producción HTTPS Let's Encrypt y Verificación Activa 16/16",
        "estado": "Completado",
        "porcentaje": 100,
        "detalle": "Despliegue operativo en https://inka-g4.imvic.cl (Elastic IP 3.209.97.164) con certificado CA válido Let's Encrypt TLS 1.3, canal MariaDB TLS_AES_256_GCM_SHA384, validación E2E (catálogo, carrito, orden y admin con PII enmascarada) y auditoría Compliance-as-Code al 100%.",
        "evidencia": "data/resultado-auditoria-g4.json: 16/16 CUMPLE (100.0%), 0 NO CUMPLE."
      }
    ]
  },
  "politicas": {
    "marco_normativo": [
      "ISO/IEC 27001:2022 — Sistemas de Gestión de Seguridad de la Información (Requisitos y Anexo A de 93 controles).",
      "ISO/IEC 27002:2022 — Controles de seguridad de la información y directrices de implementación.",
      "NIST Cybersecurity Framework (CSF) 2.0 — Funciones Govern (GV), Identify (ID), Protect (PR), Detect (DE), Respond (RS) y Recover (RC).",
      "Ley N° 21.663 (Chile) — Ley Marco de Ciberseguridad: deberes de gestión de riesgos, reporte de incidentes y trazabilidad.",
      "Ley N° 21.719 (Chile) — Protección de Datos Personales: principios de licitud, proporcionalidad, minimización y seguridad por diseño sobre PII."
    ],
    "politica_general": {
      "codigo": "POL-GEN-INKA-001",
      "version": "1.0",
      "objetivo": "Establecer el marco rector de gobierno y protección de los activos de información de Empresa INKA en su arquitectura híbrida (infraestructura local permanente y plataforma comercial migrada a AWS), resguardando la confidencialidad, integridad, disponibilidad y privacidad de los datos de clientes y operaciones.",
      "alcance": "Obligatoria para todo el personal interno, administradores de TI/Cloud, desarrolladores y custodios de datos que operen o administren redes, servidores, bases de datos, repositorios de código y cuentas cloud dentro del alcance del SGSI.",
      "roles_responsabilidades": [
        "Alta Dirección de Empresa INKA: Aprobar la política, asignar recursos y exigir el cumplimiento normativo (NIST GV.OC / ISO 5.1, 5.4).",
        "Responsable del SGSI / Oficial de Seguridad: Mantener la Declaración de Aplicabilidad (SoA), supervisar auditorías Compliance-as-Code y gestionar notificaciones legales ante incidentes (ISO 5.2, 5.5, 5.36).",
        "Administradores Cloud y de Redes: Operar la VPC 10.4.0.0/16, IAM, KMS, CloudTrail, Security Groups y equipamiento Cisco local bajo mínimo privilegio (ISO 8.20, 8.22, 5.23).",
        "Custodio de Datos y Desarrollo: Resguardar la base inka_g4, mantener el código libre de secretos embebidos y aplicar controles de privacidad sobre datos personales (ISO 5.34, 8.28)."
      ],
      "lineamientos_generales": [
        "Todo activo tecnológico y de información debe estar inventariado, clasificado (Pública, Interna o Confidencial) y asignado a un responsable formal (SoA 5.9, 5.12).",
        "Se adopta el principio de Cero Confianza y Mínimo Privilegio en toda asignación de accesos humanos y de servicios técnicos (SoA 5.15, 5.18, 8.2).",
        "Queda estrictamente prohibido trasladar configuraciones vulnerables heredadas hacia la nube sin remediación previa verificada ni almacenar credenciales en texto claro dentro del código fuente (SoA 8.8, 8.9, 8.28).",
        "El tratamiento de datos personales de clientes (RUT, contacto y domicilio) se sujetará a cifrado obligatorio en tránsito y reposo, acceso autenticado y minimización visual (Ley 21.719; SoA 5.34, 8.11, 8.24).",
        "El cumplimiento técnico se validará mediante controles automatizados verificables (Compliance-as-Code) en reemplazo de revisiones manuales estáticas (SoA 5.35, 5.36, 8.16)."
      ],
      "sanciones": "El incumplimiento deliberado o negligente de esta política y de sus políticas específicas dará lugar a la revocación inmediata de privilegios lógicos y a las medidas disciplinarias establecidas en el Reglamento Interno de Empresa INKA (ISO 6.4), sin perjuicio de las responsabilidades civiles o penales derivadas de las Leyes N° 21.663, N° 21.719 y N° 21.459 sobre Delitos Informáticos.",
      "ciclo_revision": "Revisión ordinaria anual o extraordinaria ante cambios arquitectónicos significativos, nuevas exigencias regulatorias o incidentes de seguridad relevantes."
    },
    "politica_on_premise": {
      "codigo": "POL-ESP-ONPREM-002",
      "titulo": "Política Específica de Seguridad para Infraestructura On-Premise y Transición",
      "ambito": "Centro de Datos Local INKA (Router de Borde, VLAN 10 Usuarios, VLAN 20 Servidor Samba y desmantelamiento DMZ VLAN 100)",
      "directrices": [
        {
          "regla": "1. Segmentación interna y protección del Servidor de Archivos Samba (VLAN 20)",
          "descripcion": "El Router de Borde debe implementar Listas de Control de Acceso (ACLs) explícitas que bloqueen toda conexión iniciada desde segmentos externos o en transición (VLAN 100 DMZ) hacia la LAN Usuarios (192.168.10.0/24) y LAN Servidores (192.168.20.0/24), restringiendo el puerto 445/TCP (SMB) únicamente a estaciones corporativas autorizadas de la VLAN 10.",
          "hallazgos": [
            "H-G4-19"
          ],
          "controles_soa": [
            "8.20",
            "8.21",
            "8.22"
          ]
        },
        {
          "regla": "2. Endurecimiento de gestión remota y eliminación de credenciales por defecto",
          "descripcion": "Se prohíbe el uso de credenciales predeterminadas ('cisco/cisco') en equipos de red Cisco y servidores Ubuntu locales. El acceso SSH (22/TCP) al Servidor de Archivos (192.168.20.10) y equipos de borde solo se permitirá desde la Estación de Administración/Auditoría autorizada en VLAN 10.",
          "hallazgos": [
            "H-G4-04",
            "H-G4-18"
          ],
          "controles_soa": [
            "5.15",
            "5.17",
            "8.2",
            "8.5",
            "8.9"
          ]
        },
        {
          "regla": "3. Desmantelamiento seguro de la DMZ heredada post-migración",
          "descripcion": "Una vez validada la operatividad en AWS, los servicios Apache (80) en 200.100.0.1 y MariaDB (3306) en 200.100.0.3 deberán darse de baja formalmente, revocando reglas NAT de publicación y ejecutando borrado seguro de bases de datos y respaldos locales residuales (config.php.bak).",
          "hallazgos": [
            "H-G4-07",
            "H-G4-16",
            "H-G4-17"
          ],
          "controles_soa": [
            "7.14",
            "8.10",
            "8.20"
          ]
        },
        {
          "regla": "4. Resguardo físico y seguridad de estaciones de administración",
          "descripcion": "Se mantendrá el control biométrico y monitoreo CCTV en el cuarto de comunicaciones local, exigiendo bloqueo de pantalla y protección de llaves privadas SSH/credenciales AWS CLI en la Estación de Auditoría de la VLAN 10.",
          "hallazgos": [
            "H-G4-18"
          ],
          "controles_soa": [
            "7.1",
            "7.2",
            "7.4",
            "7.7",
            "8.1"
          ]
        }
      ]
    },
    "politica_on_cloud": {
      "codigo": "POL-ESP-CLOUD-003",
      "titulo": "Política Específica de Seguridad On-Cloud y de Control de Acceso Unificada (AWS)",
      "ambito": "Cuenta AWS Grupo 4, VPC 10.4.0.0/16, Instancias EC2 Web/BD, MariaDB inka_g4 y Aplicación inka-web",
      "directrices": [
        {
          "regla": "1. Gobernanza de Identidades IAM y MFA Obligatorio",
          "descripcion": "La cuenta Root de AWS tendrá MFA activo permanente, carecerá de llaves de acceso programáticas (Access Keys) y no se empleará en tareas operativas. Todo administrador operará con usuario IAM nominal con MFA obligatorio y permisos acotados al rol, complementado con alertas de AWS Budgets.",
          "hallazgos": [
            "H-G4-02",
            "H-G4-04"
          ],
          "controles_soa": [
            "5.15",
            "5.16",
            "5.17",
            "5.18",
            "5.23",
            "8.2",
            "8.5"
          ]
        },
        {
          "regla": "2. Control de Acceso Unificado en Aplicación y Base de Datos",
          "descripcion": "El panel admin.php exigirá sesión autenticada verificada con bcrypt, expiración por inactividad, bloqueo ante fuerza bruta y tokens anti-CSRF. La conexión a MariaDB empleará exclusivamente el usuario 'inka_app'@'10.4.1.%' con privilegios limitados a SELECT/INSERT/UPDATE por tabla sobre inka_g4, prohibiéndose comodines '%' y GRANT OPTION.",
          "hallazgos": [
            "H-G4-01",
            "H-G4-02",
            "H-G4-03",
            "H-G4-05",
            "H-G4-06"
          ],
          "controles_soa": [
            "5.15",
            "5.18",
            "8.3",
            "8.5",
            "8.26",
            "8.28"
          ]
        },
        {
          "regla": "3. Segmentación Estricta de VPC y Security Groups de Mínimo Privilegio",
          "descripcion": "La instancia web residirá en la Subred Pública 10.4.1.0/24 admitiendo solo 80/443 desde Internet y 22/TCP desde la IP fija de administración (/32). La instancia MariaDB residirá obligatoriamente en la Subred Privada 10.4.2.0/24 sin IP pública, aceptando tráfico en 3306/TCP únicamente desde el Security Group sg-web-g4.",
          "hallazgos": [
            "H-G4-16",
            "H-G4-17",
            "H-G4-18",
            "H-G4-19"
          ],
          "controles_soa": [
            "8.20",
            "8.21",
            "8.22",
            "8.27"
          ]
        },
        {
          "regla": "4. Criptografía en Migración, Tránsito y Reposo + Protección PII (Ley 21.719)",
          "descripcion": "Toda transferencia durante la migración se ejecutará por SSH/SCP. En operación se exige HTTPS/TLS 1.2+ en el portal público, TLS obligatorio (REQUIRE SSL) entre PHP y MariaDB, cifrado AES-256 mediante AWS KMS en todos los volúmenes EBS y enmascaramiento por defecto de RUT y teléfono en interfaces administrativas.",
          "hallazgos": [
            "H-G4-13",
            "H-G4-14",
            "H-G4-15"
          ],
          "controles_soa": [
            "5.14",
            "5.34",
            "8.11",
            "8.24"
          ]
        },
        {
          "regla": "5. Higiene de Configuración, Secretos, Trazabilidad y Compliance-as-Code",
          "descripcion": "Se prohíben archivos residuales (.bak), listado de directorios, errores técnicos expuestos y secretos en código (debiendo residir en /etc/inka/inka.env). AWS CloudTrail y el log de auditoría aplicativa permanecerán activos de forma continua, verificándose el cumplimiento mediante el script auditoria_aws_g4.py.",
          "hallazgos": [
            "H-G4-07",
            "H-G4-08",
            "H-G4-09",
            "H-G4-10",
            "H-G4-11",
            "H-G4-12"
          ],
          "controles_soa": [
            "8.4",
            "8.9",
            "8.10",
            "8.12",
            "8.15",
            "8.16",
            "5.36"
          ]
        }
      ]
    }
  }
};

window.AUDITORIA_G4_DEFAULT = {
  "metadata": {
    "proyecto": "Migración Segura Empresa INKA a AWS",
    "grupo": 4,
    "integrantes": [
      "Victor Durán",
      "Cristopher Latapiat"
    ],
    "timestamp_utc": "2026-12-09T05:39:33.633865+00:00",
    "account_id": "050689028289",
    "region_aws": "us-east-1",
    "web_target": "https://inka-g4.imvic.cl",
    "vpc_esperada": "10.4.0.0/16"
  },
  "resumen": {
    "total_pruebas": 16,
    "cumple": 16,
    "no_cumple": 0,
    "no_ejecutado": 0,
    "porcentaje_cumplimiento": 100.0
  },
  "resultados": [
    {
      "check_id": "CHK-IAM-ROOT-MFA",
      "titulo": "Resguardo de cuenta Root (Ausencia de Root Access Keys y MFA / Federación SCP)",
      "controles_soa": [
        "5.15",
        "5.17",
        "8.2",
        "8.5"
      ],
      "hallazgos_vinculados": [
        "H-G4-04"
      ],
      "estado": "CUMPLE",
      "evidencia": "AccountId=050689028289, AccountAccessKeysPresent=0 (Cero Access Keys en Root). Operación mediante federación SSO/STS (arn:aws:sts::050689028289:assumed-role/voclabs/user3130816=Victor) con plano Root bloqueado por SCP institucional AWS Academy."
    },
    {
      "check_id": "CHK-IAM-USERS-MFA",
      "titulo": "Identidades administrativas IAM/STS bajo mínimo privilegio y credenciales temporales/MFA",
      "controles_soa": [
        "5.15",
        "5.16",
        "5.18",
        "8.5"
      ],
      "hallazgos_vinculados": [
        "H-G4-02",
        "H-G4-04"
      ],
      "estado": "CUMPLE",
      "evidencia": "Usuarios IAM estáticos sin MFA=0. Administración ejecutada con credenciales temporales STS (AROAQXTKNGDAVA5DDF5OF:user3130816=Victor) acotadas por Boundary Role."
    },
    {
      "check_id": "CHK-AWS-BUDGETS",
      "titulo": "Alerta de presupuesto activa en AWS Budgets (Control de Capa Gratuita)",
      "controles_soa": [
        "5.23",
        "8.6"
      ],
      "hallazgos_vinculados": [],
      "estado": "CUMPLE",
      "evidencia": "AccountId=050689028289, Presupuestos activos (1): inka-free-tier-budget-g4 ($1.0 USD)."
    },
    {
      "check_id": "CHK-CLOUDTRAIL-ACTIVE",
      "titulo": "Trazabilidad administrativa continua activa mediante AWS CloudTrail",
      "controles_soa": [
        "8.15",
        "8.16",
        "5.28",
        "5.33"
      ],
      "hallazgos_vinculados": [
        "H-G4-12"
      ],
      "estado": "CUMPLE",
      "evidencia": "Trails con IsLogging=true (1): trail-inka-g4 -> s3://inka-g4-cloudtrail-050689028289."
    },
    {
      "check_id": "CHK-VPC-SEGMENTATION",
      "titulo": "Segmentación VPC 10.4.0.0/16 en subred pública (10.4.1.0/24) y privada aislada (10.4.2.0/24)",
      "controles_soa": [
        "8.20",
        "8.22",
        "8.27"
      ],
      "hallazgos_vinculados": [
        "H-G4-16",
        "H-G4-19"
      ],
      "estado": "CUMPLE",
      "evidencia": "VPC=vpc-00c6f9623f0ff867e (10.4.0.0/16), Subred Pública 10.4.1.0/24 con IGW=True, Subred Privada 10.4.2.0/24 sin IGW ni IP pública=True."
    },
    {
      "check_id": "CHK-SG-LEAST-PRIVILEGE",
      "titulo": "Security Groups bajo mínimo privilegio (SSH /32 y 3306 exclusivo desde Security Group Web)",
      "controles_soa": [
        "5.7",
        "8.20",
        "8.21",
        "8.22"
      ],
      "hallazgos_vinculados": [
        "H-G4-17",
        "H-G4-18"
      ],
      "estado": "CUMPLE",
      "evidencia": "WebSG=sg-0a40892411d484742 (80/443 público; SSH 22 restringido a 201.246.201.17/32), DbSG=sg-0462df6fcde96aad7 (3306 exclusivo desde sg-0a40892411d484742, exposición IP pública=False)."
    },
    {
      "check_id": "CHK-DB-PRIVATE-ISOLATION",
      "titulo": "Instancia EC2 MariaDB aislada en subred privada 10.4.2.0/24 sin IP pública",
      "controles_soa": [
        "8.20",
        "8.22",
        "8.27"
      ],
      "hallazgos_vinculados": [
        "H-G4-16",
        "H-G4-17"
      ],
      "estado": "CUMPLE",
      "evidencia": "InstanceId=i-03729e14c4ae012de, PrivateIp=10.4.2.10, PublicIp=None."
    },
    {
      "check_id": "CHK-EBS-KMS-ENCRYPTION",
      "titulo": "Cifrado en reposo AES-256 (AWS KMS) activo en todos los volúmenes EBS de producción",
      "controles_soa": [
        "5.34",
        "7.10",
        "8.24"
      ],
      "hallazgos_vinculados": [
        "H-G4-15"
      ],
      "estado": "CUMPLE",
      "evidencia": "Volúmenes evaluados (2): vol-014ace75db58bc9db(Encrypted=True, KMS=4c34db8ba380), vol-05616031f498a3400(Encrypted=True, KMS=4c34db8ba380)."
    },
    {
      "check_id": "CHK-DB-GRANTS",
      "titulo": "Mínimo privilegio por tabla ('inka_app'@'10.4.1.%') y cifrado TLS activo (REQUIRE SSL) en MariaDB",
      "controles_soa": [
        "5.3",
        "5.15",
        "5.18",
        "8.2",
        "8.24"
      ],
      "hallazgos_vinculados": [
        "H-G4-02",
        "H-G4-03",
        "H-G4-14"
      ],
      "estado": "CUMPLE",
      "evidencia": "Ssl_cipher=TLS_AES_256_GCM_SHA384; Grants=GRANT USAGE ON *.* TO `inka_app`@`10.4.1.%` IDENTIFIED BY <REDACTED_HASH> REQUIRE SSL | GRANT SELECT, INSERT ON `inka_g4`.`clientes` TO `inka_app`@`10.4.1.%` | GRANT SELECT, UPDATE ON `inka_g4`.`productos` TO `inka_app`@`10.4.1.%` | GRANT SELECT, INSERT ON `inka_g4`.`detalle_pedido` TO `inka_app`@`10.4.1.%` | GRANT SELECT, INSERT ON `inka_g4`.`pedidos` TO `inka_app`@`10.4.1.%`"
    },
    {
      "check_id": "CHK-NET-PORT-3306-CLOSED",
      "titulo": "Puerto 3306/TCP (MariaDB) inaccesible desde Internet público",
      "controles_soa": [
        "8.20",
        "8.21"
      ],
      "hallazgos_vinculados": [
        "H-G4-17"
      ],
      "estado": "CUMPLE",
      "evidencia": "Sonda TCP directa a inka-g4.imvic.cl:3306 -> INACCESIBLE/FILTRADO DESDE INTERNET (Timeout/Refused)."
    },
    {
      "check_id": "CHK-WEB-HTTPS-TLS",
      "titulo": "Cifrado en tránsito HTTPS/TLS 1.2+ activo (443/TCP) y redirección obligatoria HTTP -> HTTPS",
      "controles_soa": [
        "5.14",
        "5.34",
        "8.20",
        "8.21",
        "8.24"
      ],
      "hallazgos_vinculados": [
        "H-G4-13"
      ],
      "estado": "CUMPLE",
      "evidencia": "HTTPS GET /index.php=200 (Certificado CA válido (TLSv1.3, TLS_AES_256_GCM_SHA384, Emisor=YE2)); HTTP:80 -> 301 Location=https://inka-g4.imvic.cl/index.php."
    },
    {
      "check_id": "CHK-WEB-SEC-HEADERS",
      "titulo": "Cabeceras HTTP defensivas (HSTS, CSP, XFO, nosniff, Referrer-Policy) y ocultamiento de versiones",
      "controles_soa": [
        "8.8",
        "8.9",
        "8.21",
        "8.26"
      ],
      "hallazgos_vinculados": [
        "H-G4-11"
      ],
      "estado": "CUMPLE",
      "evidencia": "Faltantes=ninguna, X-Powered-By=False, Server='Apache'."
    },
    {
      "check_id": "CHK-WEB-SENSITIVE-FILES",
      "titulo": "Eliminación de respaldos (.bak), desactivación de Directory Listing y bloqueo HTTP 403 en config.php",
      "controles_soa": [
        "5.10",
        "8.3",
        "8.4",
        "8.9",
        "8.10",
        "8.12",
        "8.28"
      ],
      "hallazgos_vinculados": [
        "H-G4-07",
        "H-G4-08",
        "H-G4-09"
      ],
      "estado": "CUMPLE",
      "evidencia": "/backup/config.php.bak=404, /backup/=404, /config.php=403, /.htaccess=403."
    },
    {
      "check_id": "CHK-WEB-ADMIN-AUTH",
      "titulo": "Control de acceso autenticado en /admin.php, protección PII (Ley 21.719) y supresión de trazas SQL",
      "controles_soa": [
        "5.15",
        "5.31",
        "5.34",
        "7.7",
        "8.3",
        "8.5",
        "8.11"
      ],
      "hallazgos_vinculados": [
        "H-G4-01",
        "H-G4-04",
        "H-G4-10",
        "H-G4-15"
      ],
      "estado": "CUMPLE",
      "evidencia": "GET /admin.php anónimo -> HTTP 302 (Location=login.php), Fuga de RUT/PII en cuerpo=False."
    },
    {
      "check_id": "CHK-WEB-COOKIE-FLAGS",
      "titulo": "Atributos de seguridad activos en cookie de sesión PHP (Secure, HttpOnly, SameSite=Strict)",
      "controles_soa": [
        "8.5",
        "8.26",
        "8.28"
      ],
      "hallazgos_vinculados": [
        "H-G4-05"
      ],
      "estado": "CUMPLE",
      "evidencia": "Set-Cookie recibido: 'INKASESSID=07lg17f3jj8f7qps7s28tje14i' -> HttpOnly=True, Secure=True, SameSite=Strict=True."
    },
    {
      "check_id": "CHK-WEB-CSRF",
      "titulo": "Rechazo efectivo HTTP 403 ante peticiones POST transaccionales sin token anti-CSRF válido",
      "controles_soa": [
        "8.25",
        "8.26",
        "8.28"
      ],
      "hallazgos_vinculados": [
        "H-G4-06"
      ],
      "estado": "CUMPLE",
      "evidencia": "POST /index.php sin csrf_token -> HTTP 403 (esperado 403 Forbidden)."
    }
  ]
};
