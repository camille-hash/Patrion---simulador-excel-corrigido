"use client";

import React, { useMemo, useState } from "react";

type Prazo = 222 | 202 | 182;

type LinhaTabela = {
  credito: number;
  reduzida222: number;
  cheia222: number;
  reduzida202: number;
  cheia202: number;
  reduzida182: number;
  cheia182: number;
};

const CARTA: LinhaTabela[] = [
  { credito: 260000, reduzida222: 1040, cheia222: 1625.62, reduzida202: 1116.54, cheia202: 1760.36, reduzida182: 1210.14, cheia182: 1924.73 },
  { credito: 280000, reduzida222: 1120, cheia222: 1750.67, reduzida202: 1202.43, cheia202: 1895.77, reduzida182: 1303.23, cheia182: 2072.78 },
  { credito: 300000, reduzida222: 1200, cheia222: 1875.72, reduzida202: 1288.32, cheia202: 2031.18, reduzida182: 1396.32, cheia182: 2220.84 },
  { credito: 320000, reduzida222: 1280, cheia222: 2000.77, reduzida202: 1374.21, cheia202: 2166.59, reduzida182: 1489.41, cheia182: 2368.90 },
  { credito: 340000, reduzida222: 1360, cheia222: 2125.82, reduzida202: 1460.10, cheia202: 2302.00, reduzida182: 1582.50, cheia182: 2516.95 },
  { credito: 360000, reduzida222: 1440, cheia222: 2250.86, reduzida202: 1545.99, cheia202: 2437.42, reduzida182: 1675.58, cheia182: 2665.01 },
  { credito: 380000, reduzida222: 1520, cheia222: 2375.91, reduzida202: 1631.87, cheia202: 2572.83, reduzida182: 1768.67, cheia182: 2813.06 },
  { credito: 400000, reduzida222: 1600, cheia222: 2500.96, reduzida202: 1717.76, cheia202: 2708.24, reduzida182: 1861.76, cheia182: 2961.12 },
  { credito: 420000, reduzida222: 1680, cheia222: 2626.01, reduzida202: 1803.65, cheia202: 2843.65, reduzida182: 1954.85, cheia182: 3109.18 },
  { credito: 440000, reduzida222: 1760, cheia222: 2751.06, reduzida202: 1889.54, cheia202: 2979.06, reduzida182: 2047.94, cheia182: 3257.23 },
  { credito: 460000, reduzida222: 1840, cheia222: 2876.10, reduzida202: 1975.42, cheia202: 3114.48, reduzida182: 2141.02, cheia182: 3405.29 },
  { credito: 480000, reduzida222: 1920, cheia222: 3001.15, reduzida202: 2061.31, cheia202: 3249.89, reduzida182: 2234.11, cheia182: 3553.34 },
];

const TAXA_ADM: Record<Prazo, number> = { 222: 0.28, 202: 0.27, 182: 0.26 };
const SEGURO = 0.00038;

function brl(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function pct(value: number) {
  return `${(value * 100).toFixed(2).replace(".", ",")}%`;
}

function buscarTabela(totalCartas: number, prazo: Prazo, tipo: "reduzida" | "cheia") {
  const linha = CARTA.find((r) => r.credito === totalCartas);
  if (!linha) return 0;
  if (prazo === 222 && tipo === "reduzida") return linha.reduzida222;
  if (prazo === 222 && tipo === "cheia") return linha.cheia222;
  if (prazo === 202 && tipo === "reduzida") return linha.reduzida202;
  if (prazo === 202 && tipo === "cheia") return linha.cheia202;
  if (prazo === 182 && tipo === "reduzida") return linha.reduzida182;
  return linha.cheia182;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <label style={{ fontSize: 14, fontWeight: 600, color: "#f8fafc" }}>{label}</label>
      {children}
    </div>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section style={{
      background: "rgba(15,23,42,0.92)",
      border: "1px solid rgba(245,215,160,0.15)",
      borderRadius: 20,
      padding: 24,
      boxShadow: "0 20px 50px rgba(0,0,0,0.28)",
    }}>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#f8fafc" }}>{title}</div>
        {subtitle ? <div style={{ marginTop: 6, color: "#94a3b8", fontSize: 14 }}>{subtitle}</div> : null}
      </div>
      {children}
    </section>
  );
}

function Metric({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div style={{ background: "#020617", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 16 }}>
      <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: positive === undefined ? "#f8fafc" : positive ? "#86efac" : "#fda4af" }}>{value}</div>
    </div>
  );
}

export default function Home() {
  const [valorCarta, setValorCarta] = useState(400000);
  const [quantidadeCotas, setQuantidadeCotas] = useState(1);
  const [prazo, setPrazo] = useState<Prazo>(222);
  const [inccAnual, setInccAnual] = useState(0.06);
  const [mesContemplacao, setMesContemplacao] = useState(13);
  const [percVendaCarta, setPercVendaCarta] = useState(0.20);
  const [lanceDinheiro, setLanceDinheiro] = useState(0);
  const [percLanceEmbutido, setPercLanceEmbutido] = useState(0);

  const totalCartas = valorCarta * quantidadeCotas;
  const taxaAdmPct = TAXA_ADM[prazo];
  const taxaAdmValor = totalCartas * taxaAdmPct;
  const seguroInicial = totalCartas * SEGURO;
  const lanceEmbutido = totalCartas * percLanceEmbutido;
  const saldoDevedorPosLance = totalCartas - lanceDinheiro - lanceEmbutido;

  const parcelaReduzida = buscarTabela(totalCartas, prazo, "reduzida");
  const parcelaCheia = buscarTabela(totalCartas, prazo, "cheia");

  const saidas = useMemo(() => {
    if (!parcelaReduzida || !parcelaCheia || !prazo || mesContemplacao < 1) {
      return {
        parcelaMesContemplacao: 0,
        creditoReceber: 0,
        valorInvestido: 0,
        parcelaPosContemplacao: 0,
      };
    }

    let valorMaisIncc = parcelaReduzida;
    let cheiaMaisIncc = parcelaCheia;
    let creditoCorrigido = totalCartas;
    let valorInvestido = parcelaReduzida;
    let diferencaAcumulada = parcelaCheia - parcelaReduzida;

    for (let mes = 1; mes <= prazo; mes++) {
      if (mes === mesContemplacao) {
        valorMaisIncc = valorMaisIncc * (1 + inccAnual);
        cheiaMaisIncc = cheiaMaisIncc * (1 + inccAnual);
        creditoCorrigido = creditoCorrigido * (1 + inccAnual);
      }

      if (mes > 1) {
        valorInvestido += valorMaisIncc;
        diferencaAcumulada += (cheiaMaisIncc - valorMaisIncc);
      }

      const parcelaPosContemplacao = mes < prazo
        ? diferencaAcumulada / (prazo - mes) + cheiaMaisIncc
        : cheiaMaisIncc;

      if (mes === mesContemplacao) {
        return {
          parcelaMesContemplacao: valorMaisIncc,
          creditoReceber: creditoCorrigido,
          valorInvestido,
          parcelaPosContemplacao: (() => {
            const proxMes = mes + 1;
            const proxParcela = proxMes <= prazo
              ? diferencaAcumulada / (prazo - mes) + cheiaMaisIncc
              : cheiaMaisIncc;
            return proxParcela;
          })(),
        };
      }
    }

    return {
      parcelaMesContemplacao: 0,
      creditoReceber: 0,
      valorInvestido: 0,
      parcelaPosContemplacao: 0,
    };
  }, [parcelaReduzida, parcelaCheia, prazo, mesContemplacao, inccAnual, totalCartas]);

  const valorVendaCarta = saidas.creditoReceber * percVendaCarta;
  const lucro = valorVendaCarta - saidas.valorInvestido;
  const lucroPct = saidas.valorInvestido > 0 ? lucro / saidas.valorInvestido : 0;

  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "#020617",
    color: "#f8fafc",
    border: "1px solid rgba(148,163,184,0.22)",
    borderRadius: 12,
    padding: "12px 14px",
    fontSize: 15,
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <main style={{ minHeight: "100vh", background: "radial-gradient(circle at top, #0f172a 0%, #020617 55%)", color: "#fff", fontFamily: "Inter, Arial, sans-serif", padding: 24 }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gap: 24 }}>
        <section style={{ border: "1px solid rgba(245,215,160,0.18)", borderRadius: 24, padding: 28, background: "linear-gradient(135deg, rgba(15,23,42,0.95), rgba(2,6,23,0.95))", boxShadow: "0 24px 60px rgba(0,0,0,0.32)" }}>
          <div style={{ color: "#f5d7a0", fontSize: 13, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase" }}>Patrion Asset • Etapa corrigida</div>
          <h1 style={{ fontSize: 40, lineHeight: 1.08, margin: "12px 0 10px" }}>Entrada + saídas principais fiéis ao Excel</h1>
          <p style={{ margin: 0, color: "#cbd5e1", fontSize: 18, maxWidth: 980 }}>
            Esta versão foca apenas nas entradas e nas saídas principais, seguindo a lógica do Excel do Bruno para parcela reduzida, parcela cheia, mês da contemplação, crédito a receber, valor investido e parcela pós contemplação.
          </p>
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 24 }}>
          <Card title="Entradas" subtitle="Use exatamente os valores do Excel para validar.">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="Valor da carta">
                <input style={inputStyle} type="number" value={valorCarta} onChange={(e) => setValorCarta(Number(e.target.value || 0))} />
              </Field>
              <Field label="Quantidade de cotas">
                <input style={inputStyle} type="number" value={quantidadeCotas} onChange={(e) => setQuantidadeCotas(Number(e.target.value || 0))} />
              </Field>
              <Field label="Prazo">
                <select style={inputStyle} value={prazo} onChange={(e) => setPrazo(Number(e.target.value) as Prazo)}>
                  <option value={222}>222</option>
                  <option value={202}>202</option>
                  <option value={182}>182</option>
                </select>
              </Field>
              <Field label="Correção INCC anual">
                <input style={inputStyle} type="number" step="0.01" value={inccAnual} onChange={(e) => setInccAnual(Number(e.target.value || 0))} />
              </Field>
              <Field label="Mês da contemplação">
                <input style={inputStyle} type="number" value={mesContemplacao} onChange={(e) => setMesContemplacao(Number(e.target.value || 0))} />
              </Field>
              <Field label="% venda da carta">
                <input style={inputStyle} type="number" step="0.01" value={percVendaCarta} onChange={(e) => setPercVendaCarta(Number(e.target.value || 0))} />
              </Field>
              <Field label="Lance ofertado em dinheiro (R$)">
                <input style={inputStyle} type="number" value={lanceDinheiro} onChange={(e) => setLanceDinheiro(Number(e.target.value || 0))} />
              </Field>
              <Field label="% lance embutido">
                <input style={inputStyle} type="number" step="0.01" value={percLanceEmbutido} onChange={(e) => setPercLanceEmbutido(Number(e.target.value || 0))} />
              </Field>
            </div>
          </Card>

          <Card title="Saídas principais" subtitle="Essas são as saídas que precisam bater com o Excel.">
            <div style={{ display: "grid", gap: 14 }}>
              <Metric label="Total de cartas" value={brl(totalCartas)} />
              <Metric label="Parcela reduzida" value={brl(parcelaReduzida)} />
              <Metric label="Parcela cheia" value={brl(parcelaCheia)} />
              <Metric label="Parcela no mês da contemplação" value={brl(saidas.parcelaMesContemplacao)} />
              <Metric label="Crédito a receber" value={brl(saidas.creditoReceber)} />
              <Metric label="Valor investido" value={brl(saidas.valorInvestido)} />
              <Metric label="Parcela pós contemplação" value={brl(saidas.parcelaPosContemplacao)} />
            </div>
          </Card>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 24 }}>
          <Card title="Tabela e taxas" subtitle="Base da aba de entrada.">
            <div style={{ display: "grid", gap: 12 }}>
              <Metric label="Taxa adm (%)" value={pct(taxaAdmPct)} />
              <Metric label="Taxa adm (R$)" value={brl(taxaAdmValor)} />
              <Metric label="Seguro inicial" value={brl(seguroInicial)} />
            </div>
          </Card>

          <Card title="Lances" subtitle="Leitura de entrada comercial.">
            <div style={{ display: "grid", gap: 12 }}>
              <Metric label="Lance em dinheiro" value={brl(lanceDinheiro)} />
              <Metric label="Lance embutido" value={brl(lanceEmbutido)} />
              <Metric label="Saldo devedor após lance" value={brl(saldoDevedorPosLance)} />
            </div>
          </Card>

          <Card title="Venda da carta" subtitle="Leitura da saída comercial.">
            <div style={{ display: "grid", gap: 12 }}>
              <Metric label="Valor de venda da carta" value={brl(valorVendaCarta)} />
              <Metric label="Lucro estimado" value={brl(lucro)} positive={lucro >= 0} />
              <Metric label="Lucro (%)" value={pct(lucroPct)} positive={lucroPct >= 0} />
            </div>
          </Card>

          <Card title="Validação" subtitle="Cenário padrão do Excel.">
            <div style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.8 }}>
              <div>- Carta: R$ 400.000</div>
              <div>- Prazo: 222</div>
              <div>- INCC: 6%</div>
              <div>- Mês contemplação: 13</div>
              <div>- Parcela reduzida esperada: R$ 1.600,00</div>
              <div>- Parcela cheia esperada: R$ 2.500,96</div>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}
