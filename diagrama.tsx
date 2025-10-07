import React, { useState, useMemo } from "react";

// TimonelDiagram: Diagrama interactivo de la Arquitectura de Información
// - Componente React listo para pegar en un proyecto (usa TailwindCSS para estilos)
// - Nodos clicables para expandir/contraer
// - Líneas SVG que conectan cada nodo con sus hijos
// - Controles: Expandir todo / Contraer todo

export default function TimonelDiagram() {
  // Estructura de la arquitectura (puedes modificarla)
  const initial = {
    id: "root",
    title: "Timonel (Oracle PeopleSoft)",
    children: [
      {
        id: "inicio",
        title: "Inicio",
        children: [
          { id: "accesos_rapidos", title: "Accesos rápidos\n(Notas, Inscripción, Finanzas)", children: [] },
        ],
      },
      {
        id: "academico",
        title: "Académico",
        children: [
          { id: "progreso", title: "Progreso académico", children: [] },
          { id: "plan", title: "Plan de estudios", children: [] },
          { id: "notas", title: "Notas y calificaciones", children: [] },
          { id: "horario", title: "Horario de clases", children: [] },
          { id: "gestion_clases", title: "Gestión de clases\n(Inscribir / Bajar / Cambiar)", children: [] },
        ],
      },
      {
        id: "financiero",
        title: "Financiero",
        children: [
          { id: "estado_cuenta", title: "Estado de cuenta", children: [] },
          { id: "pagos", title: "Pagos y recibos", children: [] },
          { id: "historial", title: "Historial de pagos", children: [] },
        ],
      },
      {
        id: "servicios",
        title: "Servicios",
        children: [
          { id: "certificados", title: "Certificados", children: [] },
          { id: "solicitudes", title: "Solicitudes administrativas", children: [] },
          { id: "pqrs", title: "PQRS / Citas", children: [] },
        ],
      },
      {
        id: "perfil",
        title: "Perfil",
        children: [
          { id: "datos", title: "Datos personales", children: [] },
          { id: "config", title: "Configuración (idioma, contraseña)", children: [] },
        ],
      },
      {
        id: "ayuda",
        title: "Ayuda",
        children: [
          { id: "guia", title: "Guía de uso / Tutorial", children: [] },
          { id: "faq", title: "Preguntas frecuentes", children: [] },
          { id: "soporte", title: "Chat / Ticket soporte", children: [] },
        ],
      },
    ],
  };

  // Estado de nodos expandidos
  const [expanded, setExpanded] = useState(() => {
    // por defecto: root y primer nivel expandidos
    const map = new Set(["root", ...initial.children.map((c) => c.id)]);
    return map;
  });

  // Funciones para expandir/contraer
  function toggle(id) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function expandAll() {
    const all = new Set();
    function walk(node) {
      all.add(node.id);
      (node.children || []).forEach(walk);
    }
    walk(initial);
    setExpanded(all);
  }

  function collapseAll() {
    setExpanded(new Set(["root"]));
  }

  // Layout simple: niveles horizontales (root -> nivel1 -> nivel2)
  // Calculamos posiciones usando memo para rendimiento
  const { nodes, links, width, height } = useMemo(() => {
    const levelGap = 150;
    const nodeW = 220;
    const nodeH = 64;
    const padding = 40;

    // recolectar nodos por nivel
    const levels = [];
    function collect(node, level = 0) {
      if (!levels[level]) levels[level] = [];
      levels[level].push(node);
      if (expanded.has(node.id)) {
        (node.children || []).forEach((c) => collect(c, level + 1));
      }
    }
    collect(initial, 0);

    // posiciones
    let maxCols = 0;
    const nodesPos = [];
    levels.forEach((lv, li) => {
      maxCols = Math.max(maxCols, lv.length);
      const totalW = lv.length * nodeW + (lv.length - 1) * 20;
      const startX = padding + Math.max(0, (maxCols * nodeW - totalW) / 2);
      lv.forEach((n, idx) => {
        const x = startX + idx * (nodeW + 20);
        const y = padding + li * (nodeH + levelGap);
        nodesPos.push({ id: n.id, title: n.title, x, y, w: nodeW, h: nodeH, node: n });
      });
    });

    // generar links entre padre e hijos visibles
    const linksArr = [];
    function linkWalk(node) {
      if (!expanded.has(node.id)) return;
      (node.children || []).forEach((c) => {
        // buscar posiciones
        const p = nodesPos.find((n) => n.id === node.id);
        const q = nodesPos.find((n) => n.id === c.id);
        if (p && q) linksArr.push({ from: p, to: q });
        linkWalk(c);
      });
    }
    linkWalk(initial);

    // tamaño del canvas
    const svgW = Math.max(800, maxCols * (nodeW + 20) + padding * 2);
    const svgH = Math.max(400, levels.length * (nodeH + levelGap) + padding);

    return { nodes: nodesPos, links: linksArr, width: svgW, height: svgH };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  // Render
  return (
    <div className="p-6 w-full h-full min-h-[560px] bg-slate-50 rounded-2xl shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold">Diagrama: Arquitectura de Información — Timonel</h2>
          <p className="text-sm text-slate-600">Interactúa con los nodos: haz clic para expandir o contraer.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={expandAll} className="px-3 py-1 rounded-lg border bg-white text-sm">Expandir todo</button>
          <button onClick={collapseAll} className="px-3 py-1 rounded-lg border bg-white text-sm">Contraer todo</button>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex-1 overflow-auto rounded bg-white p-4 border">
          <svg width={width} height={height} className="block">
            {/* links */}
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
              </marker>
            </defs>

            {links.map((l, i) => {
              const x1 = l.from.x + l.from.w / 2;
              const y1 = l.from.y + l.from.h;
              const x2 = l.to.x + l.to.w / 2;
              const y2 = l.to.y;
              const midY = (y1 + y2) / 2;
              const path = `M ${x1} ${y1} C ${x1} ${midY} ${x2} ${midY} ${x2} ${y2}`;
              return <path key={i} d={path} stroke="#94a3b8" strokeWidth={2} fill="none" markerEnd="url(#arrow)" />;
            })}

            {/* nodes */}
            {nodes.map((n) => (
              <g key={n.id} transform={`translate(${n.x}, ${n.y})`} className="cursor-pointer" onClick={() => toggle(n.id)}>
                <rect x={0} y={0} width={n.w} height={n.h} rx={12} ry={12} fill={expanded.has(n.id) ? "#eef2ff" : "#ffffff"} stroke="#cbd5e1" />
                <foreignObject x={12} y={8} width={n.w - 24} height={n.h - 16}>
                  <div className="w-full h-full">
                    <div className="text-sm leading-tight" style={{ whiteSpace: "pre-wrap" }}>
                      <div className="font-medium text-slate-800">{n.title.split('\n')[0]}</div>
                      {n.title.split('\n').slice(1).length > 0 && (
                        <div className="text-xs text-slate-600">{n.title.split('\n').slice(1).join(' ')}</div>
                      )}
                    </div>
                  </div>
                </foreignObject>
                {/* indicator: expand/collapse */}
                <circle cx={n.w - 16} cy={16} r={10} fill={expanded.has(n.id) ? "#2563eb" : "#e2e8f0"} />
                <text x={n.w - 16} y={20} textAnchor="middle" fontSize={12} fill={expanded.has(n.id) ? "#fff" : "#334155"} style={{ pointerEvents: "none" }}>
                  {expanded.has(n.id) ? "-" : "+"}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <aside className="w-64 bg-white border p-3 rounded">
          <h3 className="text-sm font-semibold mb-2">Leyenda & Acciones</h3>
          <ul className="text-sm text-slate-700 space-y-2">
            <li>• <span className="font-medium">Haz clic</span> en un cuadro para expandir / contraer.</li>
            <li>• Usa <span className="font-medium">Expandir todo</span> o <span className="font-medium">Contraer todo</span>.</li>
            <li>• Nodos principales: <span className="font-medium">Académico</span>, <span className="font-medium">Financiero</span>, <span className="font-medium">Servicios</span>, <span className="font-medium">Perfil</span>, <span className="font-medium">Ayuda</span>.</li>
          </ul>

          <div className="mt-4">
            <h4 className="text-xs font-semibold">Sugerencias de mejora</h4>
            <ol className="text-xs text-slate-600 list-decimal list-inside mt-2">
              <li>Centralizar la inscripción (Gestión de clases).</li>
              <li>Simplificar rutas y evitar duplicidades.</li>
              <li>Mejorar contraste y tipografía (mín. 16px).</li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
