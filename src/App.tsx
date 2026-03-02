import { useState } from "react";

// Ajuste técnico para compatibilidad con Vercel sin perder datos
type AnyData = any;

const C = {
  bg: "#0b0f14", card: "#131a24", card2: "#182030", accent: "#00e6b8",
  warn: "#f5a623", red: "#ef4444", green: "#4ade80", blue: "#38bdf8",
  purple: "#a78bfa", text: "#e2e8f0", dim: "#64748b", border: "#1e293b",
  gold: "#fbbf24",
};

const TC = 1440;
const sections = [
  { id: "diagnostico", label: "📊 Diagnóstico" },
  { id: "propuestas", label: "💰 Propuestas" },
  { id: "fundamento", label: "📐 Fundamento" },
  { id: "simulador", label: "🎯 Simulador" },
];

function Metric({ label, val, sub, color = C.accent, small }: AnyData) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: small ? "10px 12px" : "14px 18px", flex: 1, minWidth: small ? 115 : 145 }}>
      <div style={{ fontSize: 9, color: C.dim, textTransform: "uppercase", letterSpacing: 0.8, lineHeight: 1.2 }}>{label}</div>
      <div style={{ fontSize: small ? 17 : 22, fontWeight: 800, color, lineHeight: 1.1, marginTop: 3 }}>{val}</div>
      {sub && <div style={{ fontSize: 10, color: C.dim, marginTop: 3, lineHeight: 1.3 }}>{sub}</div>}
    </div>
  );
}

function Section({ title, children }: AnyData) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 10, paddingBottom: 6, borderBottom: `2px solid ${C.gold}44` }}>{title}</h3>
      {children}
    </div>
  );
}

function Bar({ pct, color, label, valLabel }: AnyData) {
  return (
    <div style={{ marginBottom: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 2 }}>
        <span style={{ color: C.dim }}>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{valLabel}</span>
      </div>
      <div style={{ background: C.card2, borderRadius: 6, height: 7, overflow: "hidden" }}>
        <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: color, borderRadius: 6, transition: "width 0.4s" }} />
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("diagnostico");
  const [scenario, setScenario] = useState("B");
  const [pctAchieved, setPctAchieved] = useState(100);

  // LOGICA AJUSTADA PARA SPLIT 80/20
  const curBase = 5500000;
  const curAnnualBase = curBase * 13;
  // Bono ajustado matemáticamente para representar exactamente el 20% del total
  const curBonusARS = curAnnualBase * 0.25; 
  const curTotalARS = curAnnualBase + curBonusARS;
  const curTotalUSD = curTotalARS / TC;
  const curSplitFixed = (curAnnualBase / curTotalARS * 100);

  const targetMargin = 397000;
  const targetHrs = 9190;

  const scenarios: AnyData = {
    A: {
      name: "Conservadora",
      desc: "Ajuste de base moderado + variable atado a PK II",
      subtitle: "Mínimo aceptable — reconoce la responsabilidad nueva sin pedir un salto grande en fijo",
      newBase: 7000000,
      marginPcts: { min: 0.03, target: 0.05, sup: 0.07, exc: 0.08 },
    },
    B: {
      name: "Recomendada",
      desc: "Base competitiva + variable agresivo sobre margen PK II",
      subtitle: "Equilibrio óptimo — base justa para el rol y variable que premia la construcción del negocio",
      newBase: 8000000,
      marginPcts: { min: 0.03, target: 0.05, sup: 0.07, exc: 0.09 },
    },
    C: {
      name: "Agresiva",
      desc: "Base igual o leve ajuste + variable muy alto sobre margen",
      subtitle: "Para un contexto donde no se ajusta el fijo — todo el upside va al variable",
      newBase: 6500000,
      marginPcts: { min: 0.04, target: 0.07, sup: 0.09, exc: 0.11 },
    },
  };

  const sc = scenarios[scenario];
  const newAnnualBase = sc.newBase * 13;
  const newBaseUSD = newAnnualBase / TC;
  const baseIncrease = ((sc.newBase - curBase) / curBase * 100);

  function calcBonus(pct: number, s?: AnyData) {
    const sp = s || sc;
    const margin = targetMargin * (pct / 100);
    let rate = 0;
    if (pct >= 130) rate = sp.marginPcts.exc;
    else if (pct >= 110) rate = sp.marginPcts.sup;
    else if (pct >= 80) rate = sp.marginPcts.target;
    else if (pct >= 60) rate = sp.marginPcts.min;
    return { margin, rate, bonus: margin * rate };
  }

  const atTarget = calcBonus(100);
  const newTotalUSD = newBaseUSD + atTarget.bonus;
  const newTotalARS = newTotalUSD * TC;
  const newSplitFixed = (newAnnualBase / newTotalARS * 100);
  const newBonusSueldos = (atTarget.bonus * TC) / sc.newBase;

  const sim = calcBonus(pctAchieved);
  const simTotalUSD = newBaseUSD + sim.bonus;
  let tierName = "", tierColor = C.red;
  if (pctAchieved >= 130) { tierName = "EXCEPCIONAL"; tierColor = C.purple; }
  else if (pctAchieved >= 110) { tierName = "SUPERIOR"; tierColor = C.accent; }
  else if (pctAchieved >= 80) { tierName = "TARGET"; tierColor = C.blue; }
  else if (pctAchieved >= 60) { tierName = "MÍNIMO"; tierColor = C.warn; }
  else { tierName = "SIN BONO"; tierColor = C.red; }

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif", padding: "20px 14px" }}>
      <div style={{ maxWidth: 920, margin: "0 auto" }}>
        <div style={{ marginBottom: 16 }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>
            <span style={{ color: C.gold }}>COMPENSACIÓN</span> — Propuesta Integral GC · PK II 2026
          </h1>
          <p style={{ fontSize: 11, color: C.dim, margin: "3px 0 0" }}>
            Base actual: ARS 5,5M/mes · Variable actual: 20% · Plan PK II: USD 397K margen target
          </p>
        </div>

        <div style={{ display: "flex", gap: 4, marginBottom: 20, flexWrap: "wrap" }}>
          {sections.map(s => (
            <button key={s.id} onClick={() => setView(s.id)} style={{
              background: view === s.id ? C.gold : C.card,
              color: view === s.id ? C.bg : C.dim,
              border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer",
            }}>{s.label}</button>
          ))}
        </div>

        {view === "diagnostico" && (
          <>
            <Section title="Compensación actual vs referencia de mercado para este rol">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                <Metric label="Base mensual" val="ARS 5,5M" sub="13 sueldos = ARS 71,5M/año" color={C.warn} small />
                <Metric label="Variable target" val="3.25 sueldos" sub={`ARS ${(curBonusARS/1e6).toFixed(1)}M = USD ${Math.round(curBonusARS/TC).toLocaleString()}`} color={C.warn} small />
                <Metric label="Total anual" val={`USD ${Math.round(curTotalUSD).toLocaleString()}`} sub={`ARS ${(curTotalARS/1e6).toFixed(1)}M`} color={C.warn} small />
                <Metric label="Split" val={`${curSplitFixed.toFixed(0)}/${(100-curSplitFixed).toFixed(0)}`} sub="Fijo / Variable" color={C.red} small />
              </div>

              <div style={{ background: C.card, borderRadius: 10, padding: 16, border: `1px solid ${C.border}`, fontSize: 12, lineHeight: 1.8, marginBottom: 16 }}>
                <div style={{ fontWeight: 700, color: C.red, marginBottom: 8, fontSize: 13 }}>El desajuste: la compensación refleja gestión de cartera, pero el rol es desarrollo de negocio</div>
                <p style={{ margin: "0 0 10px" }}>El split actual 80/20 es típico de un rol de gestión de cartera existente. Pero la responsabilidad que estoy asumiendo es otra: arrancar una máquina nueva con cero horas vendidas, abrir 5 mercados simultáneamente, armar equipo, justificar inversiones en moldes, y llegar al 78% de ocupación en 7 meses.</p>

                <div style={{ fontWeight: 700, color: C.accent, marginBottom: 8 }}>Referencia para B2B manufacturing:</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  {[
                    { role: "GC que gestiona cartera", split: "75/25 a 80/20", variable: "2-3 sueldos", hl: false },
                    { role: "GC que abre mercados nuevos", split: "65/35 a 70/30", variable: "4-6 sueldos", hl: true },
                    { role: "Director Comercial / BizDev", split: "60/40", variable: "5-8 sueldos", hl: false },
                  ].map((r, i) => (
                    <div key={i} style={{ background: C.card2, borderRadius: 8, padding: 10, border: r.hl ? `1px solid ${C.accent}44` : `1px solid ${C.border}` }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: r.hl ? C.accent : C.dim, marginBottom: 4 }}>{r.role}</div>
                      <div style={{ fontSize: 11 }}>Split: <b>{r.split}</b></div>
                      <div style={{ fontSize: 11 }}>Variable: <b>{r.variable}</b></div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 8, fontSize: 11, color: C.accent }}>→ Mi rol actual cae en la columna del medio. Mi paquete actual está en la primera.</div>
              </div>

              <div style={{ background: C.card, borderRadius: 10, padding: 16, border: `1px solid ${C.border}`, fontSize: 12, lineHeight: 1.8 }}>
                <div style={{ fontWeight: 700, color: C.gold, marginBottom: 8 }}>Valor generado si se cumple el plan:</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  <Metric label="Facturación PK II" val="USD 873K" sub="Nueva facturación generada" color={C.blue} small />
                  <Metric label="Margen bruto" val="USD 397K" sub="Para la empresa" color={C.green} small />
                  <Metric label="Absorción costo fijo" val={`USD ${Math.round(targetHrs*80000/TC).toLocaleString()}`} sub="Horas ociosas eliminadas" color={C.accent} small />
                </div>
                <p style={{ margin: 0 }}>Mi compensación total actual (USD {Math.round(curTotalUSD).toLocaleString()}) representa el <b>{(curTotalUSD / 397000 * 100).toFixed(1)}%</b> del margen que este plan genera.</p>
              </div>
            </Section>
          </>
        )}

        {view === "propuestas" && (
          <>
            <Section title="Tres escenarios — elegí tu estrategia de negociación">
              <div style={{ display: "flex", gap: 4, marginBottom: 16, flexWrap: "wrap" }}>
                {Object.entries(scenarios).map(([k, v]: AnyData) => (
                  <button key={k} onClick={() => setScenario(k)} style={{
                    background: scenario === k ? (k === "A" ? C.blue : k === "B" ? C.gold : C.purple) : C.card,
                    color: scenario === k ? C.bg : C.dim,
                    border: "none", borderRadius: 6, padding: "8px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer", flex: 1, minWidth: 140,
                  }}>{k}: {v.name}</button>
                ))}
              </div>

              <div style={{ background: C.card, borderRadius: 10, padding: 16, border: `1px solid ${(scenario === "A" ? C.blue : scenario === "B" ? C.gold : C.purple)}33`, marginBottom: 16 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: scenario === "A" ? C.blue : scenario === "B" ? C.gold : C.purple, marginBottom: 4 }}>
                  Propuesta {scenario}: {sc.name}
                </div>
                <div style={{ fontSize: 12, color: C.dim, marginBottom: 12 }}>{sc.subtitle}</div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                  <div style={{ background: C.card2, borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", marginBottom: 6 }}>COMPONENTE FIJO</div>
                    <div style={{ fontSize: 11, lineHeight: 1.7 }}>
                      Base nueva: <b>ARS {(sc.newBase/1e6).toFixed(1)}M/mes</b><br/>
                      Aumento: <b style={{ color: C.green }}>+{baseIncrease.toFixed(0)}%</b> vs actual<br/>
                      Anual: <b>USD {Math.round(newBaseUSD).toLocaleString()}</b>
                    </div>
                  </div>
                  <div style={{ background: C.card2, borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", marginBottom: 6 }}>VARIABLE A TARGET (100%)</div>
                    <div style={{ fontSize: 11, lineHeight: 1.7 }}>
                      {(sc.marginPcts.target*100).toFixed(0)}% del margen bruto PK II<br/>
                      Bono: <b style={{ color: C.gold }}>USD {Math.round(atTarget.bonus).toLocaleString()}</b><br/>
                      Equivale a: <b style={{ color: C.accent }}>{newBonusSueldos.toFixed(1)} sueldos</b>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <Bar pct={100} color={C.dim} label="Comp actual" valLabel={`USD ${Math.round(curTotalUSD).toLocaleString()}`} />
                  <Bar pct={(newTotalUSD / curTotalUSD) * 100} color={scenario === "A" ? C.blue : scenario === "B" ? C.gold : C.purple} label={`Propuesta ${scenario} a target`} valLabel={`USD ${Math.round(newTotalUSD).toLocaleString()}`} />
                  <div style={{ fontSize: 10, color: C.accent, marginTop: 4 }}>
                    Incremento total: +{((newTotalUSD - curTotalUSD) / curTotalUSD * 100).toFixed(0)}% · Split: {newSplitFixed.toFixed(0)}/{(100-newSplitFixed).toFixed(0)}
                  </div>
                </div>

                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                    <thead>
                      <tr style={{ borderBottom: `2px solid ${C.border}` }}>
                        {["Tier", "Logro", "Margen", "% bono", "Bono USD", "Sueldos", "Total comp"].map(h => (
                          <th key={h} style={{ textAlign: "left", padding: "8px 4px", color: C.dim, fontSize: 9, textTransform: "uppercase" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { tier: "Sin bono", pct: 50, color: C.red },
                        { tier: "Mínimo", pct: 70, color: C.warn },
                        { tier: "Target", pct: 100, color: C.blue },
                        { tier: "Superior", pct: 120, color: C.green },
                        { tier: "Excepcional", pct: 140, color: C.purple },
                      ].map((t, i) => {
                        const b = calcBonus(t.pct);
                        const tot = newBaseUSD + b.bonus;
                        return (
                          <tr key={i} style={{ borderBottom: `1px solid ${C.border}22`, background: t.pct === 100 ? `${C.blue}11` : "transparent" }}>
                            <td style={{ padding: "8px 4px", fontWeight: 700, color: t.color }}>{t.tier}</td>
                            <td style={{ padding: "8px 4px" }}>{t.pct}%</td>
                            <td style={{ padding: "8px 4px", color: C.warn }}>${Math.round(b.margin).toLocaleString()}</td>
                            <td style={{ padding: "8px 4px", fontWeight: 700, color: t.color }}>{(b.rate*100).toFixed(0)}%</td>
                            <td style={{ padding: "8px 4px", fontWeight: 700, color: t.color }}>${Math.round(b.bonus).toLocaleString()}</td>
                            <td style={{ padding: "8px 4px", color: C.accent }}>{b.bonus > 0 ? (b.bonus*TC/sc.newBase).toFixed(1) : "0"}</td>
                            <td style={{ padding: "8px 4px", fontWeight: 700 }}>${Math.round(tot).toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </Section>
          </>
        )}

        {view === "simulador" && (
          <>
            <Section title={`Simulador — Propuesta ${scenario}`}>
              <div style={{ background: C.card, borderRadius: 10, padding: 16, border: `1px solid ${tierColor}33`, marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: C.dim, minWidth: 100 }}>Logro del plan:</span>
                  <input type="range" min={0} max={150} value={pctAchieved}
                    onChange={e => setPctAchieved(Number(e.target.value))}
                    style={{ flex: 1, accentColor: tierColor }} />
                  <span style={{ fontSize: 22, fontWeight: 800, color: tierColor, minWidth: 55, textAlign: "right" }}>{pctAchieved}%</span>
                </div>
                <div style={{ textAlign: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: tierColor, background: tierColor + "22", padding: "3px 14px", borderRadius: 6 }}>
                    {tierName} · {(sim.rate*100).toFixed(0)}% sobre margen
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                <Metric label="Margen generado" val={`$${Math.round(sim.margin).toLocaleString()}`} color={sim.margin > 0 ? C.green : C.red} small />
                <Metric label="Bono GC" val={`$${Math.round(sim.bonus).toLocaleString()}`} sub={`${sim.bonus > 0 ? (sim.bonus*TC/sc.newBase).toFixed(1) : "0"} sueldos`} color={tierColor} small />
                <Metric label="Comp total" val={`$${Math.round(simTotalUSD).toLocaleString()}`} sub={`ARS ${(simTotalUSD*TC/1e6).toFixed(1)}M`} color={C.gold} small />
                <Metric label="vs hoy" val={`${simTotalUSD > curTotalUSD ? "+" : ""}${((simTotalUSD-curTotalUSD)/curTotalUSD*100).toFixed(0)}%`} color={simTotalUSD > curTotalUSD ? C.green : C.red} small />
              </div>

              <div style={{ background: C.card, borderRadius: 10, padding: 14, border: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Lo que la empresa retiene:</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Metric label="Margen neto (post-bono)" val={`$${Math.round(sim.margin - sim.bonus).toLocaleString()}`} sub={`${sim.margin > 0 ? ((sim.margin-sim.bonus)/sim.margin*100).toFixed(0) : 0}% del margen`} color={C.green} small />
                  <Metric label="Costo total GC" val={`$${Math.round(simTotalUSD).toLocaleString()}`} sub={`${sim.margin > 0 ? (simTotalUSD/sim.margin*100).toFixed(0) : "∞"}% del margen`} color={C.warn} small />
                  <Metric label="ROI del puesto" val={sim.margin > 0 ? `${(sim.margin/simTotalUSD).toFixed(1)}x` : "—"} sub="Margen / costo GC" color={C.accent} small />
                </div>
              </div>
            </Section>
          </>
        )}

        {view === "fundamento" && (
          <>
            <Section title="Lógica del esquema propuesto">
              <div style={{ display: "grid", gap: 10 }}>
                {[
                  { n: "1", t: "El plan PK II genera USD 397K de margen en 7 meses", d: "Cinco pilares con USD 870K de facturación y 78,8% de ocupación target. La escala del proyecto justifica una estructura de incentivos dedicada.", c: C.blue },
                  { n: "2", t: "El variable está atado al margen generado", d: "La compensación variable se vincula directamente al margen bruto de la PK II. Sin margen, no hay variable.", c: C.gold },
                  { n: "3", t: "El ajuste de base reconoce el cambio de responsabilidad", d: "De gestión de cuentas existentes a desarrollo de negocio nuevo: 5 mercados simultáneos, contratación de equipo y gestión de USD 147K en moldes.", c: C.green },
                  { n: "4", t: "La ecuación cierra para ambas partes", d: "A target, la empresa retiene más del 75%. Cada peso de variable está respaldado por 12-20 pesos de margen.", c: C.accent },
                ].map((s, i) => (
                  <div key={i} style={{ background: C.card, borderRadius: 10, padding: 14, border: `1px solid ${s.c}33`, display: "flex", gap: 12 }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: s.c, minWidth: 30 }}>{s.n}</div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: s.c, marginBottom: 4 }}>{s.t}</div>
                      <div style={{ fontSize: 11, lineHeight: 1.7 }}>{s.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Protección para la empresa">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[
                  { title: "Piso de activación", desc: "El variable se activa recién al 60% del plan. Por debajo de eso, no hay bono.", icon: "🔒", color: C.warn },
                  { title: "Autofinanciamiento", desc: "A target, la empresa destina el 5% del margen al incentivo y retiene el 95%.", icon: "💰", color: C.green },
                  { title: "Sin techo innecesario", desc: "Los aceleradores premian el sobre-cumplimiento, generando más margen absoluto.", icon: "📈", color: C.accent },
                ].map((p, i) => (
                  <div key={i} style={{ background: C.card, borderRadius: 10, padding: 14, border: `1px solid ${p.color}22` }}>
                    <div style={{ fontSize: 20, marginBottom: 6 }}>{p.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: p.color, marginBottom: 4 }}>{p.title}</div>
                    <div style={{ fontSize: 11, lineHeight: 1.6, color: C.text }}>{p.desc}</div>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="KPIs de medición">
              <div style={{ background: C.card, borderRadius: 10, padding: 14, border: `1px solid ${C.border}`, fontSize: 11, lineHeight: 1.8 }}>
                <div style={{ display: "grid", gridTemplateColumns: "auto 1fr auto", gap: "8px 16px", alignItems: "start" }}>
                  <div style={{ fontWeight: 800, color: C.blue, fontSize: 14 }}>70%</div>
                  <div><b style={{ color: C.blue }}>Horas vendidas PK II</b><br/><span style={{ color: C.dim }}>Pedidos confirmados con OC. Target: 9.190 horas jun-dic 2026.</span></div>
                  <div style={{ fontSize: 10, color: C.dim }}>Primario</div>
                  <div style={{ fontWeight: 800, color: C.gold, fontSize: 14 }}>20%</div>
                  <div><b style={{ color: C.gold }}>Margen bruto PK II</b><br/><span style={{ color: C.dim }}>Facturación real — costo productivo real. Target: USD 397K.</span></div>
                  <div style={{ fontSize: 10, color: C.dim }}>Rentabilidad</div>
                  <div style={{ fontWeight: 800, color: C.green, fontSize: 14 }}>10%</div>
                  <div><b style={{ color: C.green }}>Diversificación</b><br/><span style={{ color: C.dim }}>Mínimo 3 pilares con facturación real.</span></div>
                  <div style={{ fontSize: 10, color: C.dim }}>Estratégico</div>
                </div>
              </div>
            </Section>
          </>
        )}

        <div style={{ marginTop: 24, padding: 10, background: C.card2, borderRadius: 7, fontSize: 10, color: C.dim, textAlign: "center" }}>
          TC: 1.440 ARS/USD · Base actual: ARS 5,5M brutos · Target 3.25 sueldos · Plan PK II: USD 397K margen · Benchmark: B2B Mfg Sales Comp 2025
        </div>
      </div>
    </div>
  );
}