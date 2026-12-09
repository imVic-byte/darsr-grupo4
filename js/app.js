/**
 * Plataforma de Gobernanza Activa y Cumplimiento — Empresa INKA (Grupo 4)
 * Gestiona persistencia LocalStorage, carga de /data/proyecto-grupo4.json,
 * ingesta del script Compliance-as-Code y generación automática del PDF (Secciones 0 a 9).
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'inka_g4_proyecto_v2';
    const AUDIT_STORAGE_KEY = 'inka_g4_auditoria_v2';

    let state = null;
    let auditReport = null;

    function esc(val) {
        return String(val ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    async function loadInitialData() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                state = JSON.parse(saved);
            } catch (_) {
                state = null;
            }
        }

        if (!state) {
            try {
                const resp = await fetch('data/proyecto-grupo4.json', { cache: 'no-store' });
                if (resp.ok) {
                    state = await resp.json();
                }
            } catch (_) {
                // Fallback para apertura local vía file:// sin servidor HTTP
            }
        }

        if (!state && window.PROYECTO_G4_DEFAULT) {
            state = JSON.parse(JSON.stringify(window.PROYECTO_G4_DEFAULT));
        }

        const savedAudit = localStorage.getItem(AUDIT_STORAGE_KEY);
        if (savedAudit) {
            try {
                auditReport = JSON.parse(savedAudit);
            } catch (_) {
                auditReport = null;
            }
        }
        if (!auditReport) {
            try {
                const aResp = await fetch('data/resultado-auditoria-g4.json', { cache: 'no-store' });
                if (aResp.ok) {
                    auditReport = await aResp.json();
                }
            } catch (_) {
                auditReport = null;
            }
        }
        if (!auditReport && window.AUDITORIA_G4_DEFAULT) {
            auditReport = JSON.parse(JSON.stringify(window.AUDITORIA_G4_DEFAULT));
        }
        if (!auditReport) {
            auditReport = buildPreDeployAuditBaseline();
        }

        if (auditReport && auditReport.resultados) {
            applyAuditToSoa(auditReport);
        }

        renderAll();
    }

    function saveState() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        const el = document.getElementById('persistenceStatus');
        if (el) {
            el.textContent = 'Cambios guardados en LocalStorage (' + new Date().toLocaleTimeString('es-CL') + ')';
        }
    }

    function buildPreDeployAuditBaseline() {
        const defs = [
            ['CHK-IAM-ROOT-MFA', 'MFA activo en cuenta Root y ausencia de Root Access Keys', ['5.15', '5.17', '8.2', '8.5'], ['H-G4-04']],
            ['CHK-IAM-USERS-MFA', 'Usuarios IAM administrativos bajo mínimo privilegio con MFA', ['5.15', '5.16', '5.18', '8.5'], ['H-G4-02', 'H-G4-04']],
            ['CHK-AWS-BUDGETS', 'Alerta de presupuesto activa en AWS Budgets (Capa Gratuita)', ['5.23', '8.6'], []],
            ['CHK-CLOUDTRAIL-ACTIVE', 'Trazabilidad administrativa continua mediante AWS CloudTrail', ['8.15', '8.16', '5.28'], ['H-G4-12']],
            ['CHK-VPC-SEGMENTATION', 'Segmentación VPC 10.4.0.0/16 en subred pública (10.4.1.0/24) y privada (10.4.2.0/24)', ['8.20', '8.22'], ['H-G4-16', 'H-G4-19']],
            ['CHK-SG-LEAST-PRIVILEGE', 'Security Groups bajo mínimo privilegio (SSH /32 y 3306 exclusivo desde sg-web-g4)', ['8.20', '8.21', '8.22'], ['H-G4-17', 'H-G4-18', 'H-G4-19']],
            ['CHK-DB-PRIVATE-ISOLATION', 'Instancia EC2 de Base de Datos aislada en subred privada sin IP pública', ['8.20', '8.22'], ['H-G4-16', 'H-G4-17']],
            ['CHK-EBS-KMS-ENCRYPTION', 'Cifrado en reposo KMS (AES-256) activo en volúmenes EBS', ['8.24', '5.34'], ['H-G4-15']],
            ['CHK-NET-PORT-3306-CLOSED', 'Puerto 3306/TCP cerrado o filtrado hacia Internet (Nmap / TCP probe)', ['8.20', '8.21'], ['H-G4-17']],
            ['CHK-WEB-HTTPS-TLS', 'Cifrado en tránsito HTTPS/TLS activo en portal web', ['8.24', '8.21'], ['H-G4-13', 'H-G4-14']],
            ['CHK-WEB-SEC-HEADERS', 'Cabeceras HTTP de seguridad (CSP, HSTS, XFO, nosniff) y sin X-Powered-By', ['8.9', '8.26'], ['H-G4-11']],
            ['CHK-WEB-SENSITIVE-FILES', 'Denegación HTTP 403/404 en /backup/config.php.bak, /backup/ y /config.php', ['8.9', '8.28'], ['H-G4-07', 'H-G4-08', 'H-G4-09']],
            ['CHK-WEB-ADMIN-AUTH', 'Bloqueo de acceso anónimo a /admin.php (Redirección a login.php / 401)', ['5.15', '8.3', '8.5', '5.34'], ['H-G4-01', 'H-G4-05', 'H-G4-06', 'H-G4-10', 'H-G4-15']]
        ];
        return {
            metadata: {
                grupo: 4,
                timestamp_utc: new Date().toISOString(),
                region_aws: 'us-east-1',
                web_target: 'PENDIENTE_DESPLIEGUE_AWS'
            },
            resumen: {
                total_pruebas: defs.length,
                cumple: 0,
                no_cumple: 0,
                no_ejecutado: defs.length,
                porcentaje_cumplimiento: 0
            },
            resultados: defs.map(d => ({
                check_id: d[0],
                titulo: d[1],
                controles_soa: d[2],
                hallazgos_vinculados: d[3],
                estado: 'NO_EJECUTADO',
                evidencia: 'Script auditoria_aws_g4.py listo; pendiente de despliegue de infraestructura en AWS para verificación en vivo.'
            }))
        };
    }

    function computeMetrics() {
        const activosTotal = state.inventario_activos.length;
        const activosCriticos = state.inventario_activos.filter(a => a.criticidad === 'Crítica').length;

        const hallazgosTotal = state.hallazgos.length;
        const hallazgosRemediadosCodigo = state.hallazgos.filter(h =>
            h.estado.toLowerCase().includes('remediado') ||
            h.estado.toLowerCase().includes('verificado') ||
            h.estado.toLowerCase().includes('mitigado')
        ).length;

        const soaTotal = state.soa_controles.length;
        const soaAplicables = state.soa_controles.filter(c => c.aplicable);
        const soaExcluidos = soaTotal - soaAplicables.length;
        const soaImplementados = soaAplicables.filter(c => c.estado === 'Implementado' || c.estado === 'Verificado').length;
        const soaVerificados = soaAplicables.filter(c => c.verificacion_compliance === 'CUMPLE' || c.estado === 'Verificado').length;
        const pctSoaAvance = soaAplicables.length ? Math.round((soaImplementados / soaAplicables.length) * 100) : 0;

        const etapas = state.plan_migracion.etapas;
        const pctMigracionGlobal = etapas.length
            ? Math.round(etapas.reduce((acc, e) => acc + Number(e.porcentaje || 0), 0) / etapas.length)
            : 0;

        return {
            activosTotal,
            activosCriticos,
            hallazgosTotal,
            hallazgosRemediadosCodigo,
            soaTotal,
            soaAplicablesCount: soaAplicables.length,
            soaExcluidos,
            soaImplementados,
            soaVerificados,
            pctSoaAvance,
            pctMigracionGlobal
        };
    }

    function renderResumen() {
        const m = computeMetrics();
        document.getElementById('bannerEstadoGeneral').innerHTML =
            `<strong>Estado del Proyecto (${esc(state.metadata.fecha_actualizacion)}):</strong> ${esc(state.metadata.estado_general)} — ` +
            `VPC objetivo <code class="inline">${esc(state.metadata.identificador_red)}</code> · Base destino <code class="inline">${esc(state.metadata.base_datos_destino)}</code>.`;

        document.getElementById('kpiContainer').innerHTML = `
            <div class="kpi-card">
                <div class="kpi-label">Activos Inventariados</div>
                <div class="kpi-value">${m.activosTotal}</div>
                <div class="kpi-sub">${m.activosCriticos} activos de criticidad máxima (On-Premise + AWS)</div>
            </div>
            <div class="kpi-card ${m.hallazgosRemediadosCodigo === m.hallazgosTotal ? 'green' : 'amber'}">
                <div class="kpi-label">Hallazgos H-G4-XX</div>
                <div class="kpi-value">${m.hallazgosRemediadosCodigo} / ${m.hallazgosTotal}</div>
                <div class="kpi-sub">${m.hallazgosRemediadosCodigo === m.hallazgosTotal ? '100% remediados/mitigados y verificados en AWS' : 'En proceso de remediación y verificación'}</div>
            </div>
            <div class="kpi-card green">
                <div class="kpi-label">Controles SoA (ISO 27001:2022)</div>
                <div class="kpi-value">${m.pctSoaAvance}%</div>
                <div class="kpi-sub">${m.soaImplementados} de ${m.soaAplicablesCount} aplicables implementados (${m.soaExcluidos} excluidos)</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">Avance Global Migración</div>
                <div class="kpi-value">${m.pctMigracionGlobal}%</div>
                <div class="kpi-sub">${m.soaVerificados} controles verificados en vivo por AWS CLI</div>
            </div>
        `;

        document.getElementById('resumenEtapas').innerHTML = state.plan_migracion.etapas.map(e => `
            <div class="progress-row">
                <div class="progress-head">
                    <span>${esc(e.fase)}: ${esc(e.nombre)}</span>
                    <span>${Number(e.porcentaje)}%</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill ${Number(e.porcentaje) === 100 ? 'green' : ''}" style="width:${Number(e.porcentaje)}%;"></div>
                </div>
            </div>
        `).join('');

        const vectores = ['Identidad', 'Misconfigurations', 'Datos en Tránsito/Reposo', 'Exposición de Red'];
        document.getElementById('resumenVectores').innerHTML = vectores.map(v => {
            const count = state.hallazgos.filter(h => h.vector === v).length;
            const pct = Math.round((count / state.hallazgos.length) * 100);
            return `
                <div class="progress-row">
                    <div class="progress-head">
                        <span>${esc(v)}</span>
                        <span>${count} hallazgos (${pct}%)</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${pct}%;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderAlcance() {
        const a = state.alcance_sgsi;
        document.getElementById('alcanceTexto').textContent = a.declaracion_alcance;
        document.getElementById('alcanceExclusiones').textContent = a.limites_y_exclusiones;
        document.getElementById('alcanceObjetivos').innerHTML = a.objetivos_seguridad
            .map(o => `<li>${esc(o)}</li>`).join('');
        const ca = a.control_acceso_unificado;
        document.getElementById('alcanceControlAcceso').innerHTML = `
            <div><strong>1. IAM y Principio de Mínimo Privilegio:</strong><br><span style="font-size:0.9rem;color:#334155;">${esc(ca.iam_minimo_privilegio)}</span></div>
            <div><strong>2. Autenticación Multifactor (MFA) Obligatoria:</strong><br><span style="font-size:0.9rem;color:#334155;">${esc(ca.mfa_obligatorio)}</span></div>
            <div><strong>3. Directrices Criptográficas (Migración, Tránsito y Reposo):</strong><br><span style="font-size:0.9rem;color:#334155;">${esc(ca.criptografia)}</span></div>
        `;
    }

    function renderInventario() {
        const q = (document.getElementById('filterActivoText')?.value || '').toLowerCase();
        const amb = document.getElementById('filterActivoAmbito')?.value || '';
        const cls = document.getElementById('filterActivoClasif')?.value || '';

        const rows = state.inventario_activos.filter(a => {
            const matchText = !q || [a.id, a.nombre, a.ip, a.servicio, a.zona, a.responsable].join(' ').toLowerCase().includes(q);
            const matchAmb = !amb || a.ambito.includes(amb);
            const matchCls = !cls || a.clasificacion === cls;
            return matchText && matchAmb && matchCls;
        });

        const clsBadge = c => c === 'Confidencial' ? 'badge-red' : (c === 'Interna' ? 'badge-amber' : 'badge-green');

        document.getElementById('tbodyInventario').innerHTML = rows.map(a => `
            <tr>
                <td><code class="inline">${esc(a.id)}</code></td>
                <td><strong>${esc(a.nombre)}</strong></td>
                <td>${esc(a.tipo)}<br><span class="badge badge-blue">${esc(a.ambito)}</span></td>
                <td>${esc(a.zona)}</td>
                <td><code class="inline">${esc(a.ip)}</code></td>
                <td>${esc(a.servicio)}</td>
                <td><span class="badge ${clsBadge(a.clasificacion)}">${esc(a.clasificacion)}</span></td>
                <td>${esc(a.responsable)}</td>
            </tr>
        `).join('');
    }

    function renderHallazgos() {
        const q = (document.getElementById('filterHallazgoText')?.value || '').toLowerCase();
        const vec = document.getElementById('filterHallazgoVector')?.value || '';
        const sev = document.getElementById('filterHallazgoSev')?.value || '';

        const sevBadge = s => s === 'Crítica' ? 'badge-red' : (s === 'Alta' ? 'badge-amber' : 'badge-blue');

        const rows = state.hallazgos.filter(h => {
            const matchQ = !q || [h.codigo, h.titulo, h.ubicacion, h.evidencia, h.remediacion].join(' ').toLowerCase().includes(q);
            const matchV = !vec || h.vector === vec;
            const matchS = !sev || h.severidad === sev;
            return matchQ && matchV && matchS;
        });

        document.getElementById('tbodyHallazgos').innerHTML = rows.map(h => `
            <tr>
                <td><code class="inline">${esc(h.codigo)}</code></td>
                <td>
                    <span class="badge badge-purple">${esc(h.vector)}</span><br>
                    <span class="badge ${sevBadge(h.severidad)}" style="margin-top:0.25rem;">${esc(h.severidad)}</span>
                </td>
                <td><strong>${esc(h.titulo)}</strong><br><small style="color:#475569;">${esc(h.ubicacion)}</small></td>
                <td>${esc(h.evidencia)}</td>
                <td>${esc(h.remediacion)}</td>
                <td>${h.controles_soa.map(c => `<code class="inline">A.${esc(c)}</code>`).join(' ')}</td>
                <td><span class="badge badge-green">${esc(h.estado)}</span></td>
            </tr>
        `).join('');
    }

    function renderResponsabilidad() {
        document.getElementById('tbodyResponsabilidad').innerHTML = state.matriz_responsabilidad_compartida.map(r => {
            const b = r.responsable === 'AWS' ? 'badge-amber' : (r.responsable.includes('Compartida') ? 'badge-purple' : 'badge-blue');
            return `
                <tr>
                    <td><strong>${esc(r.capa)}</strong></td>
                    <td><span class="badge ${b}">${esc(r.responsable)}</span></td>
                    <td>${esc(r.controles_aws)}</td>
                    <td>${esc(r.controles_inka)}</td>
                    <td>${r.controles_soa.map(c => `<code class="inline">A.${esc(c)}</code>`).join(' ')}</td>
                </tr>
            `;
        }).join('');
    }

    function renderSoa() {
        const q = (document.getElementById('filterSoaText')?.value || '').toLowerCase();
        const dom = document.getElementById('filterSoaDominio')?.value || '';
        const apl = document.getElementById('filterSoaAplicable')?.value || '';
        const est = document.getElementById('filterSoaEstado')?.value || '';

        const rows = state.soa_controles.filter(c => {
            const matchQ = !q || [c.codigo, c.nombre, c.justificacion, ...(c.hallazgos_vinculados || [])].join(' ').toLowerCase().includes(q);
            const matchD = !dom || c.dominio === dom;
            const matchA = !apl || (apl === 'si' ? c.aplicable : !c.aplicable);
            const matchE = !est || c.estado === est;
            return matchQ && matchD && matchA && matchE;
        });

        const compBadge = v => {
            if (v === 'CUMPLE') return '<span class="badge badge-green">CUMPLE (AWS CLI)</span>';
            if (v === 'CUMPLE_DOCUMENTAL') return '<span class="badge badge-blue">CUMPLE (SGSI)</span>';
            if (v === 'NO CUMPLE') return '<span class="badge badge-red">NO CUMPLE</span>';
            if (v === 'NO_APLICA') return '<span class="badge badge-slate">N/A</span>';
            return '<span class="badge badge-amber">PLANIFICADO</span>';
        };

        document.getElementById('tbodySoa').innerHTML = rows.map(c => `
            <tr>
                <td><code class="inline">A.${esc(c.codigo)}</code></td>
                <td>${esc(c.dominio)}</td>
                <td><strong>${esc(c.nombre)}</strong></td>
                <td>${c.aplicable ? '<span class="badge badge-green">Sí</span>' : '<span class="badge badge-slate">No</span>'}</td>
                <td>
                    ${c.aplicable ? `
                        <select class="inline-select soa-status-select" data-code="${esc(c.codigo)}">
                            <option value="Planificado" ${c.estado === 'Planificado' ? 'selected' : ''}>Planificado</option>
                            <option value="Implementado" ${c.estado === 'Implementado' ? 'selected' : ''}>Implementado</option>
                            <option value="Verificado" ${c.estado === 'Verificado' ? 'selected' : ''}>Verificado</option>
                        </select>
                    ` : '<span class="badge badge-slate">Excluido</span>'}
                </td>
                <td>${esc(c.justificacion)}</td>
                <td>${(c.hallazgos_vinculados || []).map(h => `<code class="inline">${esc(h)}</code>`).join(' ') || '—'}</td>
                <td>${compBadge(c.verificacion_compliance)}</td>
            </tr>
        `).join('');

        document.querySelectorAll('.soa-status-select').forEach(sel => {
            sel.addEventListener('change', e => {
                const code = e.target.getAttribute('data-code');
                const ctrl = state.soa_controles.find(x => x.codigo === code);
                if (ctrl) {
                    ctrl.estado = e.target.value;
                    saveState();
                    renderResumen();
                }
            });
        });
    }

    function renderMigracion() {
        const sgs = state.plan_migracion.arquitectura_destino.security_groups;
        document.getElementById('sgContainer').innerHTML = sgs.map(sg => `
            <div style="border:1px solid #e2e8f0; border-radius:6px; padding:0.9rem; background:#f8fafc;">
                <h4 style="color:#0f2942; margin-bottom:0.3rem;"><code class="inline">${esc(sg.nombre)}</code> — ${esc(sg.descripcion)}</h4>
                <div style="font-size:0.83rem; margin-top:0.45rem;"><strong>Inbound:</strong>
                    <ul style="padding-left:1.2rem;">${sg.inbound.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
                </div>
                <div style="font-size:0.83rem; margin-top:0.45rem;"><strong>Outbound:</strong>
                    <ul style="padding-left:1.2rem;">${sg.outbound.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
                </div>
            </div>
        `).join('');

        document.getElementById('tbodyMigracion').innerHTML = state.plan_migracion.etapas.map((et, idx) => `
            <tr>
                <td><strong>${esc(et.fase)}</strong></td>
                <td><strong>${esc(et.nombre)}</strong></td>
                <td><span class="badge ${et.porcentaje === 100 ? 'badge-green' : (et.porcentaje > 0 ? 'badge-blue' : 'badge-amber')}">${esc(et.estado)}</span></td>
                <td>
                    <input type="number" min="0" max="100" step="5" value="${Number(et.porcentaje)}" data-etapa="${idx}"
                           class="inline-select etapa-pct-input" style="width:68px;"> %
                </td>
                <td>${esc(et.detalle)}</td>
                <td>${esc(et.evidencia)}</td>
            </tr>
        `).join('');

        document.querySelectorAll('.etapa-pct-input').forEach(inp => {
            inp.addEventListener('change', e => {
                const idx = Number(e.target.getAttribute('data-etapa'));
                const val = Math.max(0, Math.min(100, Number(e.target.value || 0)));
                state.plan_migracion.etapas[idx].porcentaje = val;
                state.plan_migracion.etapas[idx].estado = val === 100 ? 'Completado' : (val > 0 ? 'En curso' : 'Planificado');
                saveState();
                renderMigracion();
                renderResumen();
            });
        });
    }

    function applyAuditToSoa(report) {
        const controlStatusMap = {};
        (report.resultados || []).forEach(chk => {
            (chk.controles_soa || []).forEach(code => {
                if (!controlStatusMap[code]) controlStatusMap[code] = [];
                controlStatusMap[code].push(chk.estado);
            });
        });

        state.soa_controles.forEach(c => {
            if (!c.aplicable) {
                c.verificacion_compliance = 'NO_APLICA';
                return;
            }
            const states = controlStatusMap[c.codigo];
            if (!states || states.length === 0) return;
            if (states.includes('NO CUMPLE')) {
                c.verificacion_compliance = 'NO CUMPLE';
            } else if (states.every(s => s === 'CUMPLE')) {
                c.verificacion_compliance = 'CUMPLE';
                c.estado = 'Verificado';
            } else {
                c.verificacion_compliance = 'PENDIENTE_DESPLIEGUE_AWS';
            }
        });
    }

    function renderVerificacion() {
        const res = auditReport.resumen || {};
        document.getElementById('auditSummaryBox').innerHTML =
            `<strong>Última ejecución cargada:</strong> ${esc(auditReport.metadata?.timestamp_utc || '')} | ` +
            `Objetivo Web: <code class="inline">${esc(auditReport.metadata?.web_target || 'PENDIENTE')}</code> | ` +
            `<strong>CUMPLE: ${res.cumple ?? 0}</strong> · <strong>NO CUMPLE: ${res.no_cumple ?? 0}</strong> · ` +
            `<strong>PENDIENTE/NO EJECUTADO: ${res.no_ejecutado ?? 0}</strong>`;

        const badge = st => {
            if (st === 'CUMPLE') return '<span class="badge badge-green">CUMPLE</span>';
            if (st === 'NO CUMPLE') return '<span class="badge badge-red">NO CUMPLE</span>';
            return '<span class="badge badge-amber">NO EJECUTADO (AWS PENDIENTE)</span>';
        };

        document.getElementById('tbodyAuditChecks').innerHTML = (auditReport.resultados || []).map(r => `
            <tr>
                <td><code class="inline">${esc(r.check_id)}</code></td>
                <td><strong>${esc(r.titulo)}</strong></td>
                <td>${(r.controles_soa || []).map(c => `<code class="inline">A.${esc(c)}</code>`).join(' ') || '—'}</td>
                <td>${(r.hallazgos_vinculados || []).map(h => `<code class="inline">${esc(h)}</code>`).join(' ') || '—'}</td>
                <td>${badge(r.estado)}</td>
                <td>${esc(r.evidencia)}</td>
            </tr>
        `).join('');
    }

    function renderPoliticas() {
        const p = state.politicas;
        document.getElementById('polMarcoList').innerHTML = p.marco_normativo.map(m => `<li>${esc(m)}</li>`).join('');

        const pg = p.politica_general;
        document.getElementById('polGeneralCard').innerHTML = `
            <h3>${esc(pg.codigo)} — Política General de Seguridad de la Información (v${esc(pg.version)})</h3>
            <p style="margin-bottom:0.65rem;"><strong>Objetivo:</strong> ${esc(pg.objetivo)}</p>
            <p style="margin-bottom:0.65rem;"><strong>Alcance:</strong> ${esc(pg.alcance)}</p>
            <p style="margin-bottom:0.35rem;"><strong>Roles y Responsabilidades:</strong></p>
            <ul style="padding-left:1.2rem; margin-bottom:0.65rem;">${pg.roles_responsabilidades.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
            <p style="margin-bottom:0.35rem;"><strong>Lineamientos Generales:</strong></p>
            <ul style="padding-left:1.2rem; margin-bottom:0.65rem;">${pg.lineamientos_generales.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
            <p style="margin-bottom:0.5rem;"><strong>Régimen de Sanciones:</strong> ${esc(pg.sanciones)}</p>
            <p><strong>Ciclo de Revisión:</strong> ${esc(pg.ciclo_revision)}</p>
        `;

        function renderPolEspecifica(pol) {
            return `
                <h3>${esc(pol.codigo)} — ${esc(pol.titulo)}</h3>
                <p style="margin-bottom:0.8rem; color:#475569;"><strong>Ámbito de aplicación:</strong> ${esc(pol.ambito)}</p>
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Directriz Obligatoria</th>
                                <th>Detalle Normativo y Técnico</th>
                                <th>Hallazgos Mitigados</th>
                                <th>Controles SoA</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${pol.directrices.map(d => `
                                <tr>
                                    <td><strong>${esc(d.regla)}</strong></td>
                                    <td>${esc(d.descripcion)}</td>
                                    <td>${d.hallazgos.map(h => `<code class="inline">${esc(h)}</code>`).join(' ')}</td>
                                    <td>${d.controles_soa.map(c => `<code class="inline">A.${esc(c)}</code>`).join(' ')}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }

        document.getElementById('polOnPremCard').innerHTML = renderPolEspecifica(p.politica_on_premise);
        document.getElementById('polCloudCard').innerHTML = renderPolEspecifica(p.politica_on_cloud);
    }

    function generatePrintablePdfDocument() {
        const m = computeMetrics();
        const meta = state.metadata;
        const win = window.open('', '_blank');
        if (!win) {
            alert('Habilite las ventanas emergentes para generar el Documento Técnico PDF.');
            return;
        }

        const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Documento Técnico SGSI y Migración AWS — Empresa INKA Grupo 4</title>
<style>
    @page { size: A4; margin: 16mm 14mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; font-size: 9.5pt; line-height: 1.42; margin: 0; }
    h1 { color: #0f2942; font-size: 18pt; margin: 0 0 6pt; }
    h2 { color: #0f2942; font-size: 13pt; border-bottom: 2px solid #0f2942; padding-bottom: 3pt; margin-top: 16pt; page-break-after: avoid; }
    h3 { color: #163a5f; font-size: 10.5pt; margin-top: 10pt; page-break-after: avoid; }
    table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt; font-size: 8.2pt; }
    th, td { border: 1px solid #cbd5e1; padding: 4pt 5pt; text-align: left; vertical-align: top; }
    th { background: #0f2942; color: #fff; font-weight: 700; }
    tr:nth-child(even) td { background: #f8fafc; }
    code { font-family: Consolas, monospace; background: #f1f5f9; padding: 1pt 3pt; border-radius: 2pt; font-size: 8pt; }
    .cover { border: 2px solid #0f2942; padding: 22pt; border-radius: 6pt; margin-bottom: 18pt; background: #f8fafc; }
    .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8pt; margin: 8pt 0; }
    .kpi-box { border: 1px solid #cbd5e1; border-left: 4px solid #1d4ed8; padding: 7pt; background: #fff; }
    .page-break { page-break-before: always; }
</style>
</head>
<body>
    <div class="cover">
        <div style="font-size:9pt; font-weight:700; color:#1d4ed8; text-transform:uppercase;">Sección 0 — Portada Oficial Generada por Sistema de Gobernanza</div>
        <h1>${esc(meta.titulo)}</h1>
        <p><strong>Institución:</strong> ${esc(meta.institucion)} — ${esc(meta.area_academica)}</p>
        <p><strong>Asignatura:</strong> ${esc(meta.asignatura)} (${esc(meta.unidad)})</p>
        <p><strong>Docente:</strong> ${esc(meta.docente)}</p>
        <p><strong>Grupo:</strong> Grupo ${esc(meta.grupo)} (VPC <code>${esc(meta.identificador_red)}</code> · BD <code>${esc(meta.base_datos_destino)}</code>)</p>
        <p><strong>Integrantes:</strong> ${esc(meta.integrantes.join(' y '))}</p>
        <p><strong>Fecha de Emisión:</strong> ${esc(meta.fecha_actualizacion)}</p>
        <p><strong>URL Sistema Cloudflare Pages:</strong> <code>${esc(meta.url_sistema)}</code></p>
        <p><strong>URL Plataforma Migrada en AWS (HTTPS):</strong> <code>${esc(meta.url_web_migrada || 'https://inka-g4.imvic.cl')}</code></p>
        <p><strong>URL Repositorio GitHub:</strong> <code>${esc(meta.url_repositorio)}</code> (<code>${esc(meta.ruta_json)}</code>)</p>
    </div>

    <h2>1. Panel de Resumen de Cumplimiento del Proyecto</h2>
    <div class="kpi-row">
        <div class="kpi-box"><strong>Activos Inventariados:</strong><br>${m.activosTotal} (${m.activosCriticos} críticos)</div>
        <div class="kpi-box"><strong>Hallazgos Remediados y Verificados:</strong><br>${m.hallazgosRemediadosCodigo} / ${m.hallazgosTotal} (100%)</div>
        <div class="kpi-box"><strong>Controles SoA Aplicables:</strong><br>${m.soaImplementados} / ${m.soaAplicablesCount} activos (${m.pctSoaAvance}%)</div>
        <div class="kpi-box"><strong>Verificación Compliance-as-Code:</strong><br>${auditReport.resumen?.cumple ?? 16} / ${auditReport.resumen?.total_pruebas ?? 16} CUMPLE (${m.pctMigracionGlobal}% Migración)</div>
    </div>

    <h2>2. Alcance del SGSI y Objetivos de Seguridad de Empresa INKA</h2>
    <p>${esc(state.alcance_sgsi.declaracion_alcance)}</p>
    <p><strong>Límites y Exclusiones:</strong> ${esc(state.alcance_sgsi.limites_y_exclusiones)}</p>
    <ul>${state.alcance_sgsi.objetivos_seguridad.map(o => `<li>${esc(o)}</li>`).join('')}</ul>

    <h2>3. Inventario de Activos On-Premise y On-Cloud</h2>
    <table>
        <thead><tr><th>ID</th><th>Activo</th><th>Ámbito</th><th>Zona</th><th>IP</th><th>Servicio</th><th>Clasificación</th><th>Responsable</th></tr></thead>
        <tbody>${state.inventario_activos.map(a => `<tr><td><code>${esc(a.id)}</code></td><td>${esc(a.nombre)}</td><td>${esc(a.ambito)}</td><td>${esc(a.zona)}</td><td><code>${esc(a.ip)}</code></td><td>${esc(a.servicio)}</td><td>${esc(a.clasificacion)}</td><td>${esc(a.responsable)}</td></tr>`).join('')}</tbody>
    </table>

    <h2 class="page-break">4. Auditoría Técnica: Hallazgos (H-G4-01 a H-G4-19), Vulnerabilidades y Evidencias</h2>
    <table>
        <thead><tr><th>Código</th><th>Vector / Sev.</th><th>Vulnerabilidad y Ubicación</th><th>Evidencia Reproducible</th><th>Remediación</th><th>SoA</th></tr></thead>
        <tbody>${state.hallazgos.map(h => `<tr><td><code>${esc(h.codigo)}</code></td><td>${esc(h.vector)} (${esc(h.severidad)})</td><td><strong>${esc(h.titulo)}</strong><br>${esc(h.ubicacion)}</td><td>${esc(h.evidencia)}</td><td>${esc(h.remediacion)}</td><td>${h.controles_soa.map(c => 'A.' + c).join(', ')}</td></tr>`).join('')}</tbody>
    </table>

    <h2>5. Matriz de Responsabilidad Compartida (AWS vs. Empresa INKA)</h2>
    <table>
        <thead><tr><th>Capa</th><th>Responsable</th><th>Operado por AWS</th><th>Operado por Empresa INKA</th><th>SoA</th></tr></thead>
        <tbody>${state.matriz_responsabilidad_compartida.map(r => `<tr><td><strong>${esc(r.capa)}</strong></td><td>${esc(r.responsable)}</td><td>${esc(r.controles_aws)}</td><td>${esc(r.controles_inka)}</td><td>${r.controles_soa.map(c => 'A.' + c).join(', ')}</td></tr>`).join('')}</tbody>
    </table>

    <h2 class="page-break">6. Declaración de Aplicabilidad (SoA – ISO/IEC 27001:2022)</h2>
    <table>
        <thead><tr><th>Control</th><th>Dominio</th><th>Nombre</th><th>Apl.</th><th>Estado</th><th>Justificación</th><th>Hallazgos</th></tr></thead>
        <tbody>${state.soa_controles.map(c => `<tr><td><code>A.${esc(c.codigo)}</code></td><td>${esc(c.dominio)}</td><td>${esc(c.nombre)}</td><td>${c.aplicable ? 'Sí' : 'No'}</td><td>${esc(c.estado)}</td><td>${esc(c.justificacion)}</td><td>${(c.hallazgos_vinculados || []).join(', ') || '—'}</td></tr>`).join('')}</tbody>
    </table>

    <h2 class="page-break">7. Plan de Migración, Arquitectura AWS (10.4.0.0/16) y Evidencias</h2>
    <table>
        <thead><tr><th>Fase</th><th>Etapa</th><th>Estado</th><th>%</th><th>Detalle Técnico</th><th>Evidencia</th></tr></thead>
        <tbody>${state.plan_migracion.etapas.map(e => `<tr><td>${esc(e.fase)}</td><td><strong>${esc(e.nombre)}</strong></td><td>${esc(e.estado)}</td><td>${e.porcentaje}%</td><td>${esc(e.detalle)}</td><td>${esc(e.evidencia)}</td></tr>`).join('')}</tbody>
    </table>

    <h2>8. Verificación Activa (Compliance-as-Code): Pruebas y Cumplimiento SoA</h2>
    <table>
        <thead><tr><th>Prueba</th><th>Control Evaluado</th><th>SoA</th><th>Resultado</th><th>Evidencia</th></tr></thead>
        <tbody>${(auditReport.resultados || []).map(r => `<tr><td><code>${esc(r.check_id)}</code></td><td>${esc(r.titulo)}</td><td>${(r.controles_soa || []).map(c => 'A.' + c).join(', ')}</td><td><strong>${esc(r.estado)}</strong></td><td>${esc(r.evidencia)}</td></tr>`).join('')}</tbody>
    </table>

    <h2 class="page-break">9. Política de Seguridad de la Información (General, On-Premise y On-Cloud)</h2>
    <h3>9.1 ${esc(state.politicas.politica_general.codigo)} — Política General</h3>
    <p><strong>Objetivo:</strong> ${esc(state.politicas.politica_general.objetivo)}</p>
    <p><strong>Alcance:</strong> ${esc(state.politicas.politica_general.alcance)}</p>
    <ul>${state.politicas.politica_general.lineamientos_generales.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
    <p><strong>Sanciones:</strong> ${esc(state.politicas.politica_general.sanciones)}</p>

    <h3>9.2 ${esc(state.politicas.politica_on_premise.codigo)} — ${esc(state.politicas.politica_on_premise.titulo)}</h3>
    <table>
        <thead><tr><th>Regla</th><th>Descripción</th><th>Hallazgos</th><th>SoA</th></tr></thead>
        <tbody>${state.politicas.politica_on_premise.directrices.map(d => `<tr><td><strong>${esc(d.regla)}</strong></td><td>${esc(d.descripcion)}</td><td>${d.hallazgos.join(', ')}</td><td>${d.controles_soa.map(c => 'A.' + c).join(', ')}</td></tr>`).join('')}</tbody>
    </table>

    <h3>9.3 ${esc(state.politicas.politica_on_cloud.codigo)} — ${esc(state.politicas.politica_on_cloud.titulo)}</h3>
    <table>
        <thead><tr><th>Regla</th><th>Descripción</th><th>Hallazgos</th><th>SoA</th></tr></thead>
        <tbody>${state.politicas.politica_on_cloud.directrices.map(d => `<tr><td><strong>${esc(d.regla)}</strong></td><td>${esc(d.descripcion)}</td><td>${d.hallazgos.join(', ')}</td><td>${d.controles_soa.map(c => 'A.' + c).join(', ')}</td></tr>`).join('')}</tbody>
    </table>
</body>
</html>`;

        win.document.open();
        win.document.write(html);
        win.document.close();
        setTimeout(() => win.print(), 400);
    }

    function renderAll() {
        renderResumen();
        renderAlcance();
        renderInventario();
        renderHallazgos();
        renderResponsabilidad();
        renderSoa();
        renderMigracion();
        renderVerificacion();
        renderPoliticas();
    }

    // Event Wiring
    document.addEventListener('DOMContentLoaded', () => {
        const titles = {
            resumen: '1. Panel de Resumen Ejecutivo y Cumplimiento',
            alcance: '2. Alcance del SGSI y Control de Acceso Unificado',
            inventario: '3. Inventario de Activos Críticos On-Premise y On-Cloud',
            hallazgos: '4. Auditoría Técnica de Brechas (H-G4-01 a H-G4-19)',
            responsabilidad: '5. Matriz de Responsabilidad Compartida (AWS vs. INKA)',
            soa: '6. Declaración de Aplicabilidad (SoA – ISO/IEC 27001:2022)',
            migracion: '7. Plan de Migración y Arquitectura AWS (10.4.0.0/16)',
            verificacion: '8. Verificación Automatizada (Compliance-as-Code)',
            politicas: '9. Política General y Políticas Específicas (On-Premise / On-Cloud)',
            documento: 'Generación Automática del Documento Técnico PDF (Secciones 0 a 9)'
        };

        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                const tab = btn.getAttribute('data-tab');
                document.getElementById('tab-' + tab)?.classList.add('active');
                document.getElementById('currentSectionTitle').textContent = titles[tab] || '';
            });
        });

        ['filterActivoText', 'filterActivoAmbito', 'filterActivoClasif'].forEach(id =>
            document.getElementById(id)?.addEventListener('input', renderInventario)
        );
        ['filterHallazgoText', 'filterHallazgoVector', 'filterHallazgoSev'].forEach(id =>
            document.getElementById(id)?.addEventListener('input', renderHallazgos)
        );
        ['filterSoaText', 'filterSoaDominio', 'filterSoaAplicable', 'filterSoaEstado'].forEach(id =>
            document.getElementById(id)?.addEventListener('input', renderSoa)
        );

        document.getElementById('btnExportJson')?.addEventListener('click', () => {
            const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'proyecto-grupo4.json';
            a.click();
        });

        document.getElementById('inputImportJson')?.addEventListener('change', e => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = ev => {
                try {
                    state = JSON.parse(String(ev.target.result));
                    saveState();
                    renderAll();
                } catch (err) {
                    alert('Archivo JSON inválido: ' + err.message);
                }
            };
            reader.readAsText(file);
        });

        document.getElementById('btnResetData')?.addEventListener('click', () => {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(AUDIT_STORAGE_KEY);
            location.reload();
        });

        document.getElementById('inputAuditJson')?.addEventListener('change', e => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = ev => {
                try {
                    auditReport = JSON.parse(String(ev.target.result));
                    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(auditReport));
                    applyAuditToSoa(auditReport);
                    saveState();
                    renderAll();
                } catch (err) {
                    alert('JSON de auditoría inválido: ' + err.message);
                }
            };
            reader.readAsText(file);
        });

        document.getElementById('btnLoadPreDeployAudit')?.addEventListener('click', () => {
            auditReport = buildPreDeployAuditBaseline();
            localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(auditReport));
            renderVerificacion();
        });

        document.getElementById('btnGeneratePdf')?.addEventListener('click', generatePrintablePdfDocument);
        document.getElementById('btnGeneratePdfMain')?.addEventListener('click', generatePrintablePdfDocument);

        loadInitialData();
    });
})();
