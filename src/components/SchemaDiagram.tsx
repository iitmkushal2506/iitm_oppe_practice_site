import { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Eye } from 'lucide-react';
import { DATABASES } from '../data/databases';
import type { DatabaseId, TableSchema } from '../types';

interface TablePos {
  x: number;
  y: number;
  w: number;
}

interface EdgeDef {
  id: string;
  fromTable: string;
  fromCol: string;
  toTable: string;
  toCol: string;
  route: 'right-to-left' | 'left-to-right' | 'left-loop' | 'right-loop' | 'top-bridge' | 'bottom-bridge';
  laneOffset: number;
}

interface LayoutConfig {
  width: number;
  height: number;
  tables: Record<string, TablePos>;
  edges: EdgeDef[];
}

const HEADER_H = 30;
const ROW_H = 22;

const LAYOUTS: Record<DatabaseId, LayoutConfig> = {
  flisdb: {
    width: 960,
    height: 575,
    tables: {
      match_referees: { x: 65, y: 30, w: 235 },
      teams: { x: 65, y: 215, w: 235 },
      managers: { x: 65, y: 410, w: 235 },
      referees: { x: 650, y: 30, w: 230 },
      matches: { x: 650, y: 170, w: 235 },
      players: { x: 650, y: 380, w: 230 },
    },
    edges: [
      { id: 'mr-ref', fromTable: 'match_referees', fromCol: 'referee', toTable: 'referees', toCol: 'referee_id', route: 'right-to-left', laneOffset: 10 },
      { id: 'mr-a1', fromTable: 'match_referees', fromCol: 'assistant_referee_1', toTable: 'referees', toCol: 'referee_id', route: 'right-to-left', laneOffset: 24 },
      { id: 'mr-a2', fromTable: 'match_referees', fromCol: 'assistant_referee_2', toTable: 'referees', toCol: 'referee_id', route: 'right-to-left', laneOffset: 38 },
      { id: 'mr-4', fromTable: 'match_referees', fromCol: 'fourth_referee', toTable: 'referees', toCol: 'referee_id', route: 'right-to-left', laneOffset: 52 },
      { id: 'mr-m', fromTable: 'match_referees', fromCol: 'match_num', toTable: 'matches', toCol: 'match_num', route: 'right-to-left', laneOffset: 135 },
      { id: 'm-ht', fromTable: 'matches', fromCol: 'host_team_id', toTable: 'teams', toCol: 'team_id', route: 'left-to-right', laneOffset: -12 },
      { id: 'm-gt', fromTable: 'matches', fromCol: 'guest_team_id', toTable: 'teams', toCol: 'team_id', route: 'left-to-right', laneOffset: -28 },
      { id: 'p-t', fromTable: 'players', fromCol: 'team_id', toTable: 'teams', toCol: 'team_id', route: 'left-to-right', laneOffset: -52 },
      { id: 'mg-t', fromTable: 'managers', fromCol: 'team_id', toTable: 'teams', toCol: 'team_id', route: 'left-loop', laneOffset: 32 },
    ],
  },
  lisdb: {
    width: 1180,
    height: 620,
    tables: {
      staff: { x: 45, y: 30, w: 220 },
      quota: { x: 45, y: 230, w: 220 },
      members: { x: 45, y: 375, w: 220 },
      book_issue: { x: 430, y: 30, w: 220 },
      students: { x: 430, y: 165, w: 235 },
      faculty: { x: 430, y: 405, w: 235 },
      book_copies: { x: 875, y: 30, w: 230 },
      book_catalogue: { x: 875, y: 150, w: 230 },
      book_authors: { x: 875, y: 310, w: 230 },
      departments: { x: 875, y: 455, w: 255 },
    },
    edges: [
      { id: 'mem-q', fromTable: 'members', fromCol: 'member_type', toTable: 'quota', toCol: 'member_type', route: 'left-loop', laneOffset: 24 },
      { id: 'bi-mem', fromTable: 'book_issue', fromCol: 'member_no', toTable: 'members', toCol: 'member_no', route: 'left-to-right', laneOffset: -18 },
      { id: 'bi-bc', fromTable: 'book_issue', fromCol: 'accession_no', toTable: 'book_copies', toCol: 'accession_no', route: 'right-to-left', laneOffset: 10 },
      { id: 'mem-stu', fromTable: 'members', fromCol: 'roll_no', toTable: 'students', toCol: 'roll_no', route: 'right-to-left', laneOffset: 22 },
      { id: 'mem-fac', fromTable: 'members', fromCol: 'id', toTable: 'faculty', toCol: 'id', route: 'right-to-left', laneOffset: 40 },
      { id: 'stu-dept', fromTable: 'students', fromCol: 'department_code', toTable: 'departments', toCol: 'department_code', route: 'right-to-left', laneOffset: 105 },
      { id: 'fac-dept', fromTable: 'faculty', fromCol: 'department_code', toTable: 'departments', toCol: 'department_code', route: 'right-to-left', laneOffset: 130 },
      { id: 'bcp-cat', fromTable: 'book_copies', fromCol: 'isbn_no', toTable: 'book_catalogue', toCol: 'isbn_no', route: 'left-loop', laneOffset: 26 },
      { id: 'ba-cat', fromTable: 'book_authors', fromCol: 'isbn_no', toTable: 'book_catalogue', toCol: 'isbn_no', route: 'left-loop', laneOffset: 44 },
    ],
  },
  universitydb: {
    width: 1210,
    height: 675,
    tables: {
      section: { x: 45, y: 185, w: 220 },
      classroom: { x: 45, y: 455, w: 220 },
      takes: { x: 345, y: 40, w: 195 },
      time_slot: { x: 345, y: 245, w: 195 },
      teaches: { x: 345, y: 410, w: 195 },
      course: { x: 635, y: 215, w: 205 },
      prereq: { x: 635, y: 395, w: 205 },
      student: { x: 925, y: 40, w: 205 },
      department: { x: 925, y: 210, w: 205 },
      instructor: { x: 925, y: 380, w: 205 },
      advisor: { x: 925, y: 545, w: 205 },
    },
    edges: [
      { id: 'tk-st', fromTable: 'takes', fromCol: 'id', toTable: 'student', toCol: 'id', route: 'top-bridge', laneOffset: 16 },
      { id: 'tk-sec', fromTable: 'takes', fromCol: 'course_id', toTable: 'section', toCol: 'course_id', route: 'left-to-right', laneOffset: -18 },
      { id: 'sec-cl', fromTable: 'section', fromCol: 'building', toTable: 'classroom', toCol: 'building', route: 'left-loop', laneOffset: 24 },
      { id: 'sec-ts', fromTable: 'section', fromCol: 'time_slot_id', toTable: 'time_slot', toCol: 'time_slot_id', route: 'right-to-left', laneOffset: 16 },
      { id: 'sec-co', fromTable: 'section', fromCol: 'course_id', toTable: 'course', toCol: 'course_id', route: 'top-bridge', laneOffset: 160 },
      { id: 'tc-sec', fromTable: 'teaches', fromCol: 'course_id', toTable: 'section', toCol: 'course_id', route: 'left-to-right', laneOffset: -36 },
      { id: 'tc-in', fromTable: 'teaches', fromCol: 'id', toTable: 'instructor', toCol: 'id', route: 'bottom-bridge', laneOffset: 560 },
      { id: 'pr-co', fromTable: 'prereq', fromCol: 'course_id', toTable: 'course', toCol: 'course_id', route: 'left-loop', laneOffset: 22 },
      { id: 'pr-pr', fromTable: 'prereq', fromCol: 'prereq_id', toTable: 'course', toCol: 'course_id', route: 'left-loop', laneOffset: 38 },
      { id: 'co-de', fromTable: 'course', fromCol: 'dept_name', toTable: 'department', toCol: 'dept_name', route: 'right-to-left', laneOffset: 18 },
      { id: 'st-de', fromTable: 'student', fromCol: 'dept_name', toTable: 'department', toCol: 'dept_name', route: 'right-loop', laneOffset: 24 },
      { id: 'in-de', fromTable: 'instructor', fromCol: 'dept_name', toTable: 'department', toCol: 'dept_name', route: 'right-loop', laneOffset: 38 },
      { id: 'ad-st', fromTable: 'advisor', fromCol: 's_id', toTable: 'student', toCol: 'id', route: 'right-loop', laneOffset: 58 },
      { id: 'ad-in', fromTable: 'advisor', fromCol: 'i_id', toTable: 'instructor', toCol: 'id', route: 'right-loop', laneOffset: 22 },
    ],
  },
  ecommercedb: {
    width: 1090,
    height: 600,
    tables: {
      orders: { x: 60, y: 35, w: 230 },
      payment: { x: 60, y: 365, w: 235 },
      address: { x: 430, y: 35, w: 230 },
      users: { x: 430, y: 245, w: 230 },
      reviews: { x: 430, y: 440, w: 220 },
      product: { x: 805, y: 150, w: 230 },
      categories: { x: 805, y: 400, w: 220 },
    },
    edges: [
      { id: 'ord-u', fromTable: 'orders', fromCol: 'user_id', toTable: 'users', toCol: 'user_id', route: 'right-to-left', laneOffset: 26 },
      { id: 'ord-p', fromTable: 'orders', fromCol: 'product_id', toTable: 'product', toCol: 'product_id', route: 'top-bridge', laneOffset: 16 },
      { id: 'add-u', fromTable: 'address', fromCol: 'user_id', toTable: 'users', toCol: 'user_id', route: 'left-loop', laneOffset: 24 },
      { id: 'pay-ord', fromTable: 'payment', fromCol: 'order_id', toTable: 'orders', toCol: 'order_id', route: 'left-loop', laneOffset: 28 },
      { id: 'pay-u', fromTable: 'payment', fromCol: 'user_id', toTable: 'users', toCol: 'user_id', route: 'right-to-left', laneOffset: 44 },
      { id: 'rev-u', fromTable: 'reviews', fromCol: 'user_id', toTable: 'users', toCol: 'user_id', route: 'left-loop', laneOffset: 36 },
      { id: 'rev-p', fromTable: 'reviews', fromCol: 'product_id', toTable: 'product', toCol: 'product_id', route: 'right-to-left', laneOffset: 24 },
      { id: 'prod-c', fromTable: 'product', fromCol: 'category_id', toTable: 'categories', toCol: 'category_id', route: 'right-loop', laneOffset: 28 },
    ],
  },
};

function tableHeight(table: TableSchema): number {
  return HEADER_H + table.columns.length * ROW_H;
}

function colCenterY(pos: TablePos, table: TableSchema, colName: string): number {
  const idx = table.columns.findIndex((c) => c.name.toLowerCase() === colName.toLowerCase());
  const safeIdx = idx >= 0 ? idx : 0;
  return pos.y + HEADER_H + safeIdx * ROW_H + ROW_H / 2;
}

/**
 * Compactly lays out a subset of tables (preserving left-to-right & top-to-bottom order
 * from the full schema) so inline question diagrams stay tight with crisp connecting arrows.
 */
function buildCompactSubsetLayout(
  base: LayoutConfig,
  subsetTables: TableSchema[],
  tableMap: Map<string, TableSchema>,
): { width: number; height: number; tables: Record<string, TablePos>; edges: (EdgeDef & { d: string })[] } {
  const nameSet = new Set(subsetTables.map((t) => t.name));
  const activeEdges = base.edges.filter(
    (e) => nameSet.has(e.fromTable) && nameSet.has(e.toTable),
  );

  // Bucket tables by base x coordinate (within 60px -> same column)
  const sortedByX = [...subsetTables].sort(
    (a, b) => (base.tables[a.name]?.x ?? 0) - (base.tables[b.name]?.x ?? 0),
  );
  const columns: TableSchema[][] = [];
  for (const tbl of sortedByX) {
    const bx = base.tables[tbl.name]?.x ?? 0;
    const lastCol = columns[columns.length - 1];
    if (lastCol && Math.abs((base.tables[lastCol[0].name]?.x ?? 0) - bx) <= 60) {
      lastCol.push(tbl);
    } else {
      columns.push([tbl]);
    }
  }

  const COL_GAP = 72;
  const ROW_GAP = 22;
  const PAD_LEFT = 38;
  const PAD_RIGHT = 38;
  const PAD_TOP = 24;
  const PAD_BOTTOM = 24;

  const placed: Record<string, TablePos> = {};
  let curX = PAD_LEFT;
  let maxBottom = 0;

  for (const col of columns) {
    col.sort((a, b) => (base.tables[a.name]?.y ?? 0) - (base.tables[b.name]?.y ?? 0));
    const colW = Math.max(...col.map((t) => Math.min(base.tables[t.name]?.w ?? 215, 225)));
    let curY = PAD_TOP;
    for (const tbl of col) {
      placed[tbl.name] = { x: curX, y: curY, w: colW };
      curY += tableHeight(tbl) + ROW_GAP;
    }
    maxBottom = Math.max(maxBottom, curY - ROW_GAP);
    curX += colW + COL_GAP;
  }

  const totalW = Math.max(260, curX - COL_GAP + PAD_RIGHT);
  const totalH = Math.max(120, maxBottom + PAD_BOTTOM);

  // Route edges cleanly in the compacted coordinates
  let leftLoopIdx = 0;
  let rightLoopIdx = 0;
  let laneCounter = 0;

  const routed = activeEdges
    .map((edge) => {
      const fp = placed[edge.fromTable];
      const tp = placed[edge.toTable];
      const ft = tableMap.get(edge.fromTable);
      const tt = tableMap.get(edge.toTable);
      if (!fp || !tp || !ft || !tt) return null;

      const y1 = colCenterY(fp, ft, edge.fromCol);
      const y2 = colCenterY(tp, tt, edge.toCol);

      // Same column -> side loop
      if (Math.abs(fp.x - tp.x) < 10) {
        const isLeftCol = fp.x < totalW / 2;
        if (isLeftCol) {
          const offset = 16 + leftLoopIdx * 11;
          leftLoopIdx += 1;
          const lx = Math.max(8, fp.x - offset);
          const d = `M ${fp.x} ${y1} L ${lx} ${y1} L ${lx} ${y2} L ${tp.x} ${y2}`;
          return { ...edge, d };
        }
        const offset = 16 + rightLoopIdx * 11;
        rightLoopIdx += 1;
        const rx = Math.min(totalW - 8, fp.x + fp.w + offset);
        const d = `M ${fp.x + fp.w} ${y1} L ${rx} ${y1} L ${rx} ${y2} L ${tp.x + tp.w} ${y2}`;
        return { ...edge, d };
      }

      // Target is to the right
      if (tp.x > fp.x) {
        const x1 = fp.x + fp.w;
        const x2 = tp.x;
        const gap = x2 - x1;
        // Skip-column edge? Route cleanly over the top
        if (gap > COL_GAP + 40) {
          const by = 10 + (laneCounter % 2) * 7;
          laneCounter += 1;
          const sx = x1 + 14;
          const ex = x2 - 14;
          const d = `M ${x1} ${y1} L ${sx} ${y1} L ${sx} ${by} L ${ex} ${by} L ${ex} ${y2} L ${x2} ${y2}`;
          return { ...edge, d };
        }
        const lane = (laneCounter % 4) * 10 - 15;
        laneCounter += 1;
        const mx = Math.max(x1 + 12, Math.min(x2 - 12, (x1 + x2) / 2 + lane));
        const d = `M ${x1} ${y1} L ${mx} ${y1} L ${mx} ${y2} L ${x2} ${y2}`;
        return { ...edge, d };
      }

      // Target is to the left
      const x1 = fp.x;
      const x2 = tp.x + tp.w;
      const gap = x1 - x2;
      if (gap > COL_GAP + 40) {
        const by = 10 + (laneCounter % 2) * 7;
        laneCounter += 1;
        const sx = x1 - 14;
        const ex = x2 + 14;
        const d = `M ${x1} ${y1} L ${sx} ${y1} L ${sx} ${by} L ${ex} ${by} L ${ex} ${y2} L ${x2} ${y2}`;
        return { ...edge, d };
      }
      const lane = (laneCounter % 4) * 10 - 15;
      laneCounter += 1;
      const mx = Math.max(x2 + 12, Math.min(x1 - 12, (x1 + x2) / 2 + lane));
      const d = `M ${x1} ${y1} L ${mx} ${y1} L ${mx} ${y2} L ${x2} ${y2}`;
      return { ...edge, d };
    })
    .filter((e): e is EdgeDef & { d: string } => Boolean(e));

  return { width: totalW, height: totalH, tables: placed, edges: routed };
}

function buildFullPath(
  edge: EdgeDef,
  fromPos: TablePos,
  toPos: TablePos,
  fromTable: TableSchema,
  toTable: TableSchema,
): string {
  const y1 = colCenterY(fromPos, fromTable, edge.fromCol);
  const y2 = colCenterY(toPos, toTable, edge.toCol);

  if (edge.route === 'right-to-left') {
    const x1 = fromPos.x + fromPos.w;
    const x2 = toPos.x;
    const midX = x1 + Math.min(edge.laneOffset, Math.max(24, x2 - x1 - 14));
    if (x2 > x1) {
      const mx = edge.laneOffset > x2 - x1 - 14 ? (x1 + x2) / 2 : midX;
      return `M ${x1} ${y1} L ${mx} ${y1} L ${mx} ${y2} L ${x2} ${y2}`;
    }
    const rx = Math.max(x1, toPos.x + toPos.w) + edge.laneOffset;
    return `M ${x1} ${y1} L ${rx} ${y1} L ${rx} ${y2} L ${toPos.x + toPos.w} ${y2}`;
  }

  if (edge.route === 'left-to-right') {
    const x1 = fromPos.x;
    const x2 = toPos.x + toPos.w;
    const mx = x1 + edge.laneOffset;
    return `M ${x1} ${y1} L ${mx} ${y1} L ${mx} ${y2} L ${x2} ${y2}`;
  }

  if (edge.route === 'left-loop') {
    const x1 = fromPos.x;
    const x2 = toPos.x;
    const lx = Math.min(x1, x2) - edge.laneOffset;
    return `M ${x1} ${y1} L ${lx} ${y1} L ${lx} ${y2} L ${x2} ${y2}`;
  }

  if (edge.route === 'right-loop') {
    const x1 = fromPos.x + fromPos.w;
    const x2 = toPos.x + toPos.w;
    const rx = Math.max(x1, x2) + edge.laneOffset;
    return `M ${x1} ${y1} L ${rx} ${y1} L ${rx} ${y2} L ${x2} ${y2}`;
  }

  const x1 = fromPos.x + fromPos.w;
  const x2 = toPos.x;
  const by = edge.laneOffset;
  const sx = x1 + 18;
  const ex = x2 - 18;
  return `M ${x1} ${y1} L ${sx} ${y1} L ${sx} ${by} L ${ex} ${by} L ${ex} ${y2} L ${x2} ${y2}`;
}

interface SchemaDiagramProps {
  databaseId: DatabaseId;
  /** If provided, draws a compact inline ER diagram for just these tables with their FK arrows. */
  visibleTables?: string[];
  onPreview?: (tableName: string) => void;
  compactControls?: boolean;
  onExpandFull?: () => void;
}

export function SchemaDiagram({
  databaseId,
  visibleTables,
  onPreview,
  compactControls = false,
  onExpandFull,
}: SchemaDiagramProps) {
  const isSubset = Boolean(visibleTables && visibleTables.length > 0);
  const [zoom, setZoom] = useState(1);
  const [hoveredTable, setHoveredTable] = useState<string | null>(null);
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null);

  const db = DATABASES[databaseId];
  const baseLayout = LAYOUTS[databaseId];

  const tableMap = useMemo(() => {
    const m = new Map<string, TableSchema>();
    for (const t of db.tables) m.set(t.name, t);
    return m;
  }, [db.tables]);

  const activeDiagram = useMemo(() => {
    if (isSubset && visibleTables) {
      const set = new Set(visibleTables.map((n) => n.toLowerCase()));
      const subset = db.tables.filter((t) => set.has(t.name.toLowerCase()));
      const used = subset.length > 0 ? subset : db.tables;
      return {
        tablesToRender: used,
        ...buildCompactSubsetLayout(baseLayout, used, tableMap),
      };
    }

    const edges = baseLayout.edges
      .map((edge) => {
        const fp = baseLayout.tables[edge.fromTable];
        const tp = baseLayout.tables[edge.toTable];
        const ft = tableMap.get(edge.fromTable);
        const tt = tableMap.get(edge.toTable);
        if (!fp || !tp || !ft || !tt) return null;
        return { ...edge, d: buildFullPath(edge, fp, tp, ft, tt) };
      })
      .filter((e): e is EdgeDef & { d: string } => Boolean(e));

    return {
      tablesToRender: db.tables,
      width: baseLayout.width,
      height: baseLayout.height,
      tables: baseLayout.tables,
      edges,
    };
  }, [isSubset, visibleTables, db.tables, baseLayout, tableMap]);

  const activeEdgeInfo = hoveredEdge
    ? activeDiagram.edges.find((e) => e.id === hoveredEdge)
    : null;

  const markerId = isSubset ? `er-mini-${databaseId}` : `er-arrow-${databaseId}`;
  const markerActiveId = isSubset
    ? `er-mini-active-${databaseId}`
    : `er-arrow-active-${databaseId}`;

  return (
    <div className="overflow-hidden rounded border border-neutral-300 bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-neutral-700">
          <span className="font-mono font-semibold text-neutral-950">
            {isSubset ? `Schema (${db.shortLabel})` : db.id}
          </span>
          <span className="text-neutral-400">·</span>
          <span className="text-[11px] text-neutral-600">
            {activeDiagram.tablesToRender.length} table
            {activeDiagram.tablesToRender.length === 1 ? '' : 's'}
            {activeDiagram.edges.length > 0 &&
              `, ${activeDiagram.edges.length} arrow${activeDiagram.edges.length === 1 ? '' : 's'}`}
          </span>
          {activeEdgeInfo && (
            <span className="rounded bg-neutral-950 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
              {activeEdgeInfo.fromTable}.{activeEdgeInfo.fromCol} → {activeEdgeInfo.toTable}.
              {activeEdgeInfo.toCol}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {!isSubset && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.55, Math.round((z - 0.1) * 10) / 10))}
                className="rounded border border-neutral-300 bg-white p-1 text-neutral-800 hover:bg-neutral-100"
                title="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-center font-mono text-[11px] text-neutral-700">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.4, Math.round((z + 0.1) * 10) / 10))}
                className="rounded border border-neutral-300 bg-white p-1 text-neutral-800 hover:bg-neutral-100"
                title="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              {!compactControls && (
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="rounded border border-neutral-300 bg-white p-1 text-neutral-800 hover:bg-neutral-100"
                  title="Reset zoom"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </>
          )}
          {onExpandFull && (
            <button
              type="button"
              onClick={onExpandFull}
              className="rounded border border-neutral-300 bg-white px-2 py-0.5 text-[10.5px] font-medium text-neutral-900 hover:bg-neutral-100"
            >
              Full ER
            </button>
          )}
        </div>
      </div>

      {/* Scrollable ER Canvas */}
      <div className={`overflow-auto bg-white ${isSubset ? 'p-3' : 'p-4'}`}>
        <div
          className="relative origin-top-left"
          style={{
            width: activeDiagram.width,
            height: activeDiagram.height,
            transform: `scale(${zoom})`,
            marginBottom: zoom < 1 ? -(activeDiagram.height * (1 - zoom)) : 0,
            marginRight: zoom < 1 ? -(activeDiagram.width * (1 - zoom)) : 0,
          }}
        >
          {/* SVG Relationship Arrows Layer */}
          <svg
            width={activeDiagram.width}
            height={activeDiagram.height}
            className="pointer-events-none absolute inset-0"
            style={{ overflow: 'visible' }}
          >
            <defs>
              <marker
                id={markerId}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-neutral-700)" />
              </marker>
              <marker
                id={markerActiveId}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="7.5"
                markerHeight="7.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-neutral-950)" />
              </marker>
            </defs>

            {activeDiagram.edges.map((edge) => {
              const isActive =
                hoveredEdge === edge.id ||
                hoveredTable === edge.fromTable ||
                hoveredTable === edge.toTable;
              const isDimmed = (hoveredTable !== null || hoveredEdge !== null) && !isActive;

              return (
                <g key={edge.id}>
                  <path
                    d={edge.d}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={12}
                    style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredEdge(edge.id)}
                    onMouseLeave={() => setHoveredEdge(null)}
                  />
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={isActive ? 'var(--color-neutral-950)' : 'var(--color-neutral-600)'}
                    strokeWidth={isActive ? 2.2 : 1.45}
                    strokeOpacity={isDimmed ? 0.2 : 1}
                    strokeLinejoin="round"
                    markerEnd={isActive ? `url(#${markerActiveId})` : `url(#${markerId})`}
                    className="transition-all duration-150"
                  />
                </g>
              );
            })}
          </svg>

          {/* Table Boxes Layer */}
          {activeDiagram.tablesToRender.map((table) => {
            const pos = activeDiagram.tables[table.name];
            if (!pos) return null;
            const isHighlighted = hoveredTable === table.name;

            return (
              <div
                key={table.name}
                onMouseEnter={() => setHoveredTable(table.name)}
                onMouseLeave={() => setHoveredTable(null)}
                style={{ left: pos.x, top: pos.y, width: pos.w }}
                className={`absolute overflow-hidden rounded border bg-white transition-shadow ${
                  isHighlighted
                    ? 'border-neutral-950 shadow-md ring-1 ring-neutral-950'
                    : 'border-neutral-400'
                }`}
              >
                <div
                  style={{ height: HEADER_H }}
                  className="flex items-center justify-between bg-neutral-950 px-2.5 text-white"
                >
                  <span className="truncate font-mono text-[12px] font-bold tracking-tight">
                    {table.name}
                  </span>
                  {onPreview && (
                    <button
                      type="button"
                      onClick={() => onPreview(table.name)}
                      className="inline-flex items-center gap-1 rounded border border-white/30 px-1.5 py-0.5 text-[9px] font-medium text-white transition hover:bg-white hover:text-neutral-950"
                    >
                      <Eye className="h-2.5 w-2.5" />
                      Rows
                    </button>
                  )}
                </div>

                <div className="divide-y divide-neutral-200">
                  {table.columns.map((col) => (
                    <div
                      key={col.name}
                      style={{ height: ROW_H }}
                      className="flex items-center justify-between gap-2 px-2.5 text-[11px]"
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span
                          className={`inline-block w-4 shrink-0 font-mono text-[9px] font-bold ${
                            col.pk ? 'text-neutral-950' : col.fk ? 'text-neutral-500' : 'text-transparent'
                          }`}
                        >
                          {col.pk ? 'PK' : col.fk ? 'FK' : ''}
                        </span>
                        <span
                          className={`truncate font-mono ${
                            col.pk ? 'font-bold text-neutral-950' : 'text-neutral-800'
                          }`}
                        >
                          {col.name}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[9.5px] text-neutral-500">
                        {col.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!isSubset && (
        <div className="flex flex-wrap items-center gap-4 border-t border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[10.5px] text-neutral-600">
          <span>
            <strong className="font-mono text-neutral-950">PK</strong> Primary Key
          </span>
          <span>
            <strong className="font-mono text-neutral-700">FK</strong> Foreign Key
          </span>
          <span>Hover any table or arrow to highlight relationships</span>
        </div>
      )}
    </div>
  );
}
