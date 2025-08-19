import React, { useEffect, useMemo, useState } from "react";
// Descomenta estas dos líneas si instalas framer-motion:
// import { motion } from "framer-motion";
import { Loader2, RefreshCw, Plus, Search, Car, CheckCircle2, AlertTriangle } from "lucide-react";

const API =
  (import.meta as any).env?.VITE_API_BASE
    ? `${(import.meta as any).env.VITE_API_BASE}/api`
    : `/api`;

type Vehicle = {
  id: number;
  marca: string;
  modelo: string;
  anio: number;
  precio: string | number;
  estado: "Disponible" | "Vendido" | "En mantenimiento";
  kilometraje: number;
  color: string;
  created_at?: string;
  updated_at?: string;
};

type PaginationMeta = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type VehiclesResponse = {
  data: Vehicle[];
  meta: PaginationMeta;
  links: any;
};

const estados = ["Disponible", "Vendido", "En mantenimiento"] as const;

function toQuery(params: Record<string, any>) {
  const s = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") s.append(k, String(v));
  });
  return s.toString();
}

export default function App() {
  const [pingOk, setPingOk] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // filtros
  const [marca, setMarca] = useState("");
  const [estado, setEstado] = useState<string>("");
  const [anio, setAnio] = useState<string>("");
  const [perPage, setPerPage] = useState<number>(15);
  const [page, setPage] = useState<number>(1);

  // datos
  const [rows, setRows] = useState<Vehicle[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);

  // crear
  const [openCreate, setOpenCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState<Record<string, string[]>>({});
  const [form, setForm] = useState<Omit<Vehicle, "id">>({
    marca: "",
    modelo: "",
    anio: new Date().getFullYear(),
    precio: 0,
    estado: "Disponible",
    kilometraje: 0,
    color: "",
  });

  // detalle
  const [detail, setDetail] = useState<Vehicle | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // ping
  useEffect(() => {
    fetch(`${API}/ping`)
      .then(async (r) => {
        try {
          const j = await r.json();
          setPingOk(!!j?.pong);
        } catch {
          setPingOk(false);
        }
      })
      .catch(() => setPingOk(false));
  }, []);

  // cargar lista
  const load = async (goToPage?: number) => {
    setLoading(true);
    setError(null);
    try {
      const query = toQuery({
        marca: marca.trim(),
        estado: estado || undefined,
        anio: anio ? Number(anio) : undefined,
        per_page: perPage,
        page: goToPage ?? page,
      });
      const res = await fetch(`${API}/vehicles?${query}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: VehiclesResponse = await res.json();
      setRows(json.data ?? []);
      setMeta(json.meta ?? null);
      if (goToPage) setPage(goToPage);
    } catch (e: any) {
      setError(e?.message ?? "Error cargando vehículos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perPage]);

  const resetFilters = () => {
    setMarca("");
    setEstado("");
    setAnio("");
    setPage(1);
    load(1);
  };

  const canPrev = useMemo(() => (meta ? meta.current_page > 1 : false), [meta]);
  const canNext = useMemo(() => (meta ? meta.current_page < meta.last_page : false), [meta]);

  const submitCreate = async () => {
    setCreating(true);
    setCreateErr({});
    try {
      const res = await fetch(`${API}/vehicles`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          marca: form.marca,
          modelo: form.modelo,
          anio: Number(form.anio),
          precio: Number(form.precio),
          estado: form.estado,
          kilometraje: Number(form.kilometraje),
          color: form.color,
        }),
      });
      if (res.status === 201) {
        setOpenCreate(false);
        setForm({
          marca: "",
          modelo: "",
          anio: new Date().getFullYear(),
          precio: 0,
          estado: "Disponible",
          kilometraje: 0,
          color: "",
        });
        await load(1);
        return;
      }
      if (res.status === 422) {
        const j = await res.json();
        setCreateErr(j?.errors ?? { general: ["Datos inválidos"] });
        return;
      }
      throw new Error(`HTTP ${res.status}`);
    } catch (e: any) {
      setCreateErr({ general: [e?.message ?? "Error creando vehículo"] });
    } finally {
      setCreating(false);
    }
  };

  const openDetail = async (id: number) => {
    setDetail(null);
    setDetailLoading(true);
    try {
      const res = await fetch(`${API}/vehicles/${id}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j: Vehicle = await res.json();
      setDetail(j);
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  // Si instalaste framer-motion, puedes envolver el contenido en <motion.div ...> ... </motion.div>
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      {/* <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mx-auto max-w-7xl space-y-6"> */}
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Car className="h-7 w-7" />
            <h1 className="text-2xl font-semibold">Gestión de Vehículos</h1>
          </div>
          <div className="flex items-center gap-3">
            {pingOk === null ? (
              <span className="inline-flex items-center text-sm text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verificando API…
              </span>
            ) : pingOk ? (
              <span className="inline-flex items-center text-sm text-emerald-600">
                <CheckCircle2 className="mr-1 h-4 w-4" /> API OK
              </span>
            ) : (
              <span className="inline-flex items-center text-sm text-rose-600">
                <AlertTriangle className="mr-1 h-4 w-4" /> API fuera de línea
              </span>
            )}
            <button
              onClick={() => load(page)}
              className="inline-flex items-center gap-2 rounded border px-3 py-2 text-sm hover:bg-slate-100"
            >
              <RefreshCw className="h-4 w-4" /> Recargar
            </button>
            <button
              onClick={() => setOpenCreate(true)}
              className="inline-flex items-center gap-2 rounded bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" /> Nuevo vehículo
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="rounded-2xl border bg-white shadow-sm">
          <div className="border-b p-4">
            <h2 className="text-lg font-medium">Filtros</h2>
          </div>
          <div className="space-y-4 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm text-slate-600">Marca</label>
                <input
                  className="w-full rounded border px-3 py-2"
                  placeholder="Toyota, Mazda…"
                  value={marca}
                  onChange={(e) => setMarca(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm text-slate-600">Estado</label>
                <select
                  className="w-full rounded border px-3 py-2"
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                >
                  <option value="">Todos</option>
                  {estados.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-600">Año</label>
                <input
                  type="number"
                  className="w-full rounded border px-3 py-2"
                  placeholder="2024"
                  value={anio}
                  onChange={(e) => setAnio(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => load(1)}
                  className="inline-flex items-center gap-2 rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-800"
                >
                  <Search className="h-4 w-4" /> Buscar
                </button>
                <button
                  onClick={resetFilters}
                  className="rounded border px-4 py-2 hover:bg-slate-100"
                >
                  Limpiar
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">Por página</span>
                <select
                  className="w-24 rounded border px-2 py-2"
                  value={String(perPage)}
                  onChange={(e) => setPerPage(Number(e.target.value))}
                >
                  {[10, 15, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Tabla */}
        <div className="rounded-2xl border bg-white shadow-sm">
          <div className="border-b p-4">
            <h2 className="text-lg font-medium">Listado</h2>
          </div>
          <div className="p-4">
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="border-b p-2">ID</th>
                    <th className="border-b p-2">Marca</th>
                    <th className="border-b p-2">Modelo</th>
                    <th className="border-b p-2">Año</th>
                    <th className="border-b p-2">Precio</th>
                    <th className="border-b p-2">Estado</th>
                    <th className="border-b p-2">Kilometraje</th>
                    <th className="border-b p-2">Color</th>
                    <th className="border-b p-2">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={9} className="p-6 text-center text-slate-500">
                        <Loader2 className="mr-2 inline h-4 w-4 animate-spin" /> Cargando…
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={9} className="p-6 text-center text-rose-600">{error}</td>
                    </tr>
                  ) : rows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-6 text-center text-slate-500">Sin resultados.</td>
                    </tr>
                  ) : (
                    rows.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50">
                        <td className="border-b p-2">{v.id}</td>
                        <td className="border-b p-2">{v.marca}</td>
                        <td className="border-b p-2">{v.modelo}</td>
                        <td className="border-b p-2">{v.anio}</td>
                        <td className="border-b p-2">
                          {Number(v.precio).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="border-b p-2">{v.estado}</td>
                        <td className="border-b p-2">{v.kilometraje.toLocaleString()}</td>
                        <td className="border-b p-2">{v.color}</td>
                        <td className="border-b p-2">
                          <button
                            className="rounded border px-3 py-1 text-xs hover:bg-slate-100"
                            onClick={() => openDetail(v.id)}
                          >
                            Ver
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            <div className="mt-4 flex items-center justify-between text-sm">
              <div>
                {meta && (
                  <span>
                    Página <strong>{meta.current_page}</strong> de{" "}
                    <strong>{meta.last_page}</strong> · Total:{" "}
                    <strong>{meta.total}</strong>
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  className="rounded border px-3 py-1 hover:bg-slate-100 disabled:opacity-50"
                  disabled={!canPrev}
                  onClick={() => load(page - 1)}
                >
                  Anterior
                </button>
                <button
                  className="rounded border px-3 py-1 hover:bg-slate-100 disabled:opacity-50"
                  disabled={!canNext}
                  onClick={() => load(page + 1)}
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Crear */}
        {openCreate && (
          <Modal onClose={() => setOpenCreate(false)} title="Crear vehículo">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Marca">
                <input
                  className="w-full rounded border px-3 py-2"
                  value={form.marca}
                  onChange={(e) => setForm({ ...form, marca: e.target.value })}
                />
                <Err msg={createErr.marca?.[0]} />
              </Field>
              <Field label="Modelo">
                <input
                  className="w-full rounded border px-3 py-2"
                  value={form.modelo}
                  onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                />
                <Err msg={createErr.modelo?.[0]} />
              </Field>
              <Field label="Año">
                <input
                  type="number"
                  className="w-full rounded border px-3 py-2"
                  value={form.anio}
                  onChange={(e) =>
                    setForm({ ...form, anio: Number(e.target.value) })
                  }
                />
                <Err msg={createErr.anio?.[0]} />
              </Field>
              <Field label="Precio">
                <input
                  type="number"
                  step="0.01"
                  className="w-full rounded border px-3 py-2"
                  value={form.precio as any}
                  onChange={(e) =>
                    setForm({ ...form, precio: Number(e.target.value) })
                  }
                />
                <Err msg={createErr.precio?.[0]} />
              </Field>
              <Field label="Estado">
                <select
                  className="w-full rounded border px-3 py-2"
                  value={form.estado}
                  onChange={(e) =>
                    setForm({ ...form, estado: e.target.value as any })
                  }
                >
                  {estados.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
                <Err msg={createErr.estado?.[0]} />
              </Field>
              <Field label="Kilometraje">
                <input
                  type="number"
                  className="w-full rounded border px-3 py-2"
                  value={form.kilometraje}
                  onChange={(e) =>
                    setForm({ ...form, kilometraje: Number(e.target.value) })
                  }
                />
                <Err msg={createErr.kilometraje?.[0]} />
              </Field>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm text-slate-600">Color</label>
                <input
                  className="w-full rounded border px-3 py-2"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                />
                <Err msg={createErr.color?.[0]} />
              </div>
              {createErr.general && (
                <div className="sm:col-span-2 rounded border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                  {createErr.general[0]}
                </div>
              )}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="rounded border px-4 py-2 hover:bg-slate-100"
                onClick={() => setOpenCreate(false)}
              >
                Cancelar
              </button>
              <button
                className="inline-flex items-center gap-2 rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
                onClick={submitCreate}
                disabled={creating}
              >
                <Loader2 className={`h-4 w-4 ${creating ? "animate-spin" : "hidden"}`} />
                Guardar
              </button>
            </div>
          </Modal>
        )}

        {/* Modal Detalle */}
        {(detailLoading || detail) && (
          <Modal onClose={() => setDetail(null)} title="Detalle del vehículo">
            {detailLoading ? (
              <div className="p-6 text-center text-slate-500">
                <Loader2 className="mr-2 inline h-4 w-4 animate-spin" /> Cargando…
              </div>
            ) : detail ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <StaticField label="ID" value={detail.id} />
                <StaticField label="Marca" value={detail.marca} />
                <StaticField label="Modelo" value={detail.modelo} />
                <StaticField label="Año" value={detail.anio} />
                <StaticField
                  label="Precio"
                  value={Number(detail.precio).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                />
                <StaticField label="Estado" value={detail.estado} />
                <StaticField
                  label="Kilometraje"
                  value={detail.kilometraje.toLocaleString()}
                />
                <StaticField label="Color" value={detail.color} />
                <div className="sm:col-span-2 mt-2">
                  <label className="text-xs text-slate-500">JSON crudo</label>
                  <pre className="mt-1 max-h-48 overflow-auto rounded bg-slate-950 p-3 text-xs text-slate-50">
                    {JSON.stringify(detail, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="p-6 text-sm text-slate-500">No disponible.</div>
            )}
          </Modal>
        )}
      </div>
      {/* </motion.div> */}
    </div>
  );
}

function StaticField({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-slate-500">{label}</label>
      <div className="rounded border bg-white p-2 text-sm">{value}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-sm text-slate-600">{label}</label>
      {children}
    </div>
  );
}

function Err({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-sm text-rose-600">{msg}</p>;
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-medium">{title}</h3>
          <button
            onClick={onClose}
            className="rounded border px-2 py-1 text-sm hover:bg-slate-100"
          >
            Cerrar
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
