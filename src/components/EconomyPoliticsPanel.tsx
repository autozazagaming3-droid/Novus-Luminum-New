import React, { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Coins,
  Crown,
  Landmark,
  Scale,
  ScrollText,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  computeEffectiveCommodityPrice,
  getCurrentRealmAndSubLocation,
  getEffectiveTaxRate,
} from '../utils/simulationEngine';
import type { SessionState } from '../types';

interface EconomyPoliticsPanelProps {
  session: SessionState;
  onTradeCommodity: (commodityId: string, action: 'buy' | 'sell', qty: number) => void;
  onInvest: (enterpriseName: string, amount: number) => void;
  onPoliticalAction: (
    factionId: string,
    actionType: 'patronage' | 'negotiate' | 'intel_leak' | 'repeal_edict',
    edictId?: string,
  ) => void;
}

const METER_COLORS: Record<string, string> = {
  accent: 'var(--nl-accent)',
  rose: '#f43f5e',
  amber: '#f59e0b',
  emerald: '#10b981',
  sky: '#38bdf8',
};

export const EconomyPoliticsPanel: React.FC<EconomyPoliticsPanelProps> = ({
  session,
  onTradeCommodity,
  onInvest,
  onPoliticalAction,
}) => {
  const [enterpriseName, setEnterpriseName] = useState('');
  const [investAmount, setInvestAmount] = useState(40);
  const [activeSection, setActiveSection] = useState<'both' | 'economy' | 'politics'>('both');

  const economy = session.economy;
  const politics = session.politics;
  const { currentNode, currentRealm, currentSubLocation } = getCurrentRealmAndSubLocation(session);
  const effectiveTax = getEffectiveTaxRate(economy, politics, currentRealm);
  const locationMultiplier =
    Math.round(
      (currentNode?.marketModifier || 1) * (currentSubLocation?.priceMultiplier || 1) * 100,
    ) / 100;

  const handleInvestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enterpriseName.trim()) return;
    onInvest(enterpriseName.trim(), investAmount);
    setEnterpriseName('');
  };

  return (
    <div className="space-y-6">
      {/* Unified Cross-Coupled Overview Strip */}
      <section className="rounded-2xl bg-[var(--nl-surface)] border border-[var(--nl-border)] p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-white flex items-center gap-2">
              <Landmark className="w-4 h-4 text-[var(--nl-secondary)]" />
              <span>ศูนย์จำลองเศรษฐกิจและการเมือง (Connected Economy & Politics)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              ราคาสินค้าและภาษีอิงตามพื้นที่ {currentRealm?.name || 'แดนหลัก'} ·{' '}
              {currentSubLocation?.name || currentNode?.name || session.location} และกฎหมายที่มีผลบังคับใช้จริงในเนื้อเรื่อง
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--nl-bg)] border border-white/10 shrink-0">
            {(
              [
                { id: 'both', label: 'ภาพรวมทั้งหมด' },
                { id: 'economy', label: 'ตลาดและการค้า' },
                { id: 'politics', label: 'การเมืองและกฎหมาย' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  activeSection === tab.id
                    ? 'bg-[var(--nl-accent)] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-3">
            <div className="text-[11px] text-slate-400">เงินสดติดตัว (Wallet)</div>
            <div className="text-base font-bold font-mono tabular-nums text-amber-300 mt-1">
              {session.rpg.gold} {economy?.currencyName || 'G'}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-3">
            <div className="text-[11px] text-slate-400">มูลค่าทรัพย์สินสุทธิ (Net Worth)</div>
            <div className="text-base font-bold font-mono tabular-nums text-emerald-300 mt-1">
              {economy?.netWorth ?? session.rpg.gold} {economy?.currencyName || 'G'}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-3">
            <div className="text-[11px] text-slate-400">อัตราภาษีพื้นที่ปัจจุบัน</div>
            <div className="text-base font-bold font-mono tabular-nums text-rose-300 mt-1">
              {effectiveTax}%
            </div>
          </div>
          <div className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-3">
            <div className="text-[11px] text-slate-400">ตัวคูณราคาทำเล + เงินเฟ้อ</div>
            <div className="text-base font-bold font-mono tabular-nums text-[var(--nl-secondary)] mt-1">
              ×{locationMultiplier} · Inf {(economy?.inflationIndex || 1).toFixed(2)}
            </div>
          </div>
        </div>
      </section>

      {/* ECONOMY SECTION */}
      {economy && (activeSection === 'both' || activeSection === 'economy') && (
        <section className="rounded-2xl bg-[var(--nl-surface)] border border-white/10 p-5 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-300" />
              <span>ตลาดสินค้าภูมิภาค & การลงทุน (Regional Market)</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              สินค้าในตลาด: {economy.tradeCommodities.length} รายการ
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {economy.tradeCommodities.map((comm) => {
              const livePrice = computeEffectiveCommodityPrice(
                comm,
                economy,
                politics,
                currentNode,
                currentSubLocation,
                currentRealm,
              );
              const priceDiffPct = Math.round(((livePrice - comm.basePrice) / Math.max(1, comm.basePrice)) * 100);
              return (
                <div
                  key={comm.id}
                  className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-3.5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-white">{comm.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                        หมวด {comm.category} · คงคลังตลาด {comm.supply} · คุณถือครอง {comm.playerQty}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold font-mono tabular-nums text-amber-300">
                        {livePrice} {economy.currencyName}
                      </div>
                      <div
                        className={`text-[11px] font-mono tabular-nums inline-flex items-center gap-0.5 ${
                          priceDiffPct >= 0 ? 'text-rose-300' : 'text-emerald-300'
                        }`}
                      >
                        {priceDiffPct >= 0 ? (
                          <ArrowUpRight className="w-3 h-3" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3" />
                        )}
                        {priceDiffPct >= 0 ? `+${priceDiffPct}%` : `${priceDiffPct}%`} จากฐาน
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/8">
                    <button
                      type="button"
                      disabled={session.rpg.gold < livePrice || comm.supply < 1}
                      onClick={() => onTradeCommodity(comm.id, 'buy', 1)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-medium text-white disabled:opacity-40"
                    >
                      ซื้อ 1
                    </button>
                    <button
                      type="button"
                      disabled={session.rpg.gold < livePrice * 5 || comm.supply < 5}
                      onClick={() => onTradeCommodity(comm.id, 'buy', 5)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 disabled:opacity-40"
                    >
                      ซื้อ 5
                    </button>
                    <button
                      type="button"
                      disabled={comm.playerQty < 1}
                      onClick={() => onTradeCommodity(comm.id, 'sell', 1)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-xs text-emerald-200 disabled:opacity-40"
                    >
                      ขาย 1
                    </button>
                    {comm.playerQty > 1 && (
                      <button
                        type="button"
                        onClick={() => onTradeCommodity(comm.id, 'sell', comm.playerQty)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-xs text-emerald-200"
                      >
                        ขายทั้งหมด ({comm.playerQty})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Investments + Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <div className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-4 space-y-3">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[var(--nl-secondary)]" />
                <span>ลงทุนกิจการรับปันผลทุกเทิร์น</span>
              </div>
              <form onSubmit={handleInvestSubmit} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={enterpriseName}
                  onChange={(e) => setEnterpriseName(e.target.value)}
                  placeholder="ชื่อกิจการ (เช่น กองคาราวาน, โรงหลอม)..."
                  className="flex-1 min-w-[160px] rounded-lg bg-[var(--nl-surface)] border border-white/12 px-3 py-1.5 text-xs text-white"
                />
                <input
                  type="number"
                  min={15}
                  step={5}
                  value={investAmount}
                  onChange={(e) => setInvestAmount(Math.max(15, Number(e.target.value) || 15))}
                  className="w-20 rounded-lg bg-[var(--nl-surface)] border border-white/12 px-2.5 py-1.5 text-xs font-mono text-white"
                />
                <button
                  type="submit"
                  disabled={!enterpriseName.trim() || session.rpg.gold < investAmount}
                  className="px-3 py-1.5 rounded-lg bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-medium text-white disabled:opacity-45"
                >
                  ลงทุน
                </button>
              </form>

              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {economy.investments.length === 0 ? (
                  <p className="text-[11px] text-slate-500">ยังไม่มีพอร์ตการลงทุน</p>
                ) : (
                  economy.investments.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-[var(--nl-surface)] border border-white/8"
                    >
                      <span className="text-slate-200 truncate">{inv.name}</span>
                      <span className="font-mono tabular-nums text-emerald-300 shrink-0">
                        +{inv.incomePerTurn}/เทิร์น (ทุน {inv.investedAmount})
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-4 space-y-2.5">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <ScrollText className="w-3.5 h-3.5 text-amber-300" />
                <span>บัญชีรายรับ-รายจ่ายล่าสุด (Financial Ledger)</span>
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {economy.ledgerLogs.length === 0 ? (
                  <p className="text-[11px] text-slate-500">ยังไม่มีรายการเดินบัญชี</p>
                ) : (
                  economy.ledgerLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-2 text-[11px] py-1.5 px-2.5 rounded-lg bg-[var(--nl-surface)] border border-white/8"
                    >
                      <span className="text-slate-300 truncate">
                        #{log.turn} · {log.label}
                      </span>
                      <span
                        className={`font-mono tabular-nums shrink-0 ${
                          log.amountDelta >= 0 ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {log.amountDelta >= 0 ? `+${log.amountDelta}` : log.amountDelta}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* POLITICS SECTION */}
      {politics && (activeSection === 'both' || activeSection === 'politics') && (
        <section className="rounded-2xl bg-[var(--nl-surface)] border border-white/10 p-5 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Crown className="w-4 h-4 text-rose-300" />
              <span>ดุลอำนาจการเมือง กฎหมาย และกลุ่มอิทธิพล (Political Dynamics)</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {politics.factions.length} กลุ่มอำนาจ · {politics.activeEdicts.filter((e) => e.active).length} กฎหมายบังคับใช้
            </span>
          </div>

          {/* Factions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {politics.factions.map((fac) => (
              <div
                key={fac.id}
                className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-white">{fac.name}</div>
                      <div className="text-[11px] text-slate-400">{fac.ideology}</div>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--nl-secondary)] shrink-0">
                      {fac.diplomaticStatus}
                    </span>
                  </div>

                  <div className="space-y-1 text-[11px] font-mono tabular-nums">
                    <div className="flex items-center justify-between text-slate-300">
                      <span>สัดส่วนอำนาจ</span>
                      <span>{fac.powerShare}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.min(100, fac.powerShare)}%`, backgroundColor: fac.colorHex }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-slate-300 pt-1">
                      <span>ความสัมพันธ์กับคุณ (Standing)</span>
                      <span className={fac.playerStanding >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                        {fac.playerStanding >= 0 ? `+${fac.playerStanding}` : fac.playerStanding}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/8">
                  <button
                    type="button"
                    disabled={session.rpg.gold < 20}
                    onClick={() => onPoliticalAction(fac.id, 'patronage')}
                    className="px-2 py-1 rounded-lg bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-[11px] text-white disabled:opacity-40"
                  >
                    หนุนทุน (20)
                  </button>
                  <button
                    type="button"
                    onClick={() => onPoliticalAction(fac.id, 'negotiate')}
                    className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-200"
                  >
                    เจรจาการทูต
                  </button>
                  <button
                    type="button"
                    onClick={() => onPoliticalAction(fac.id, 'intel_leak')}
                    className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-[11px] text-rose-200"
                  >
                    ปล่อยข่าวกรอง
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Active Edicts */}
          <div className="space-y-2.5 pt-2 border-t border-white/10">
            <div className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-amber-300" />
              <span>กฎหมายและประกาศที่มีผลต่อภาษีและพื้นที่ (Active Edicts)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {politics.activeEdicts.map((edict) => (
                <div
                  key={edict.id}
                  className={`rounded-xl bg-[var(--nl-bg)] border p-3.5 flex items-start justify-between gap-3 ${
                    edict.active ? 'border-amber-400/35' : 'border-white/8 opacity-55'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span>{edict.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-300">{edict.effectSummary}</p>
                    <div className="text-[11px] font-mono tabular-nums text-slate-400">
                      ภาษี {edict.taxDelta >= 0 ? `+${edict.taxDelta}%` : `${edict.taxDelta}%`} · ราคาสินค้า{' '}
                      {edict.priceImpactPercent >= 0
                        ? `+${edict.priceImpactPercent}%`
                        : `${edict.priceImpactPercent}%`}
                      {!edict.active && ' · ยกเลิกแล้ว'}
                    </div>
                  </div>
                  {edict.active && (
                    <button
                      type="button"
                      onClick={() =>
                        onPoliticalAction(edict.issuerFactionId, 'repeal_edict', edict.id)
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/12 text-[11px] text-amber-200 whitespace-nowrap shrink-0"
                    >
                      ยื่นยกเลิก (25 หรือ CHA 15+)
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic World Trackers */}
          {(session.worldMeters || []).length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[var(--nl-secondary)]" />
                <span>Dynamic World Trackers (เกิดใหม่ได้ตามการกระทำของผู้เล่น)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(session.worldMeters || []).map((meter) => {
                  const pct = Math.max(
                    0,
                    Math.min(
                      100,
                      Math.round(((meter.value - meter.min) / Math.max(1, meter.max - meter.min)) * 100),
                    ),
                  );
                  return (
                    <div
                      key={meter.id}
                      className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-white font-medium flex items-center gap-1.5 truncate">
                          {meter.isDynamic && <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />}
                          <span className="truncate">{meter.label}</span>
                        </span>
                        <span className="font-mono tabular-nums text-slate-200 shrink-0">
                          {meter.value}/{meter.max}
                          {typeof meter.lastDelta === 'number' && meter.lastDelta !== 0 && (
                            <span
                              className={`ml-1.5 ${
                                meter.lastDelta > 0 ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              ({meter.lastDelta > 0 ? `+${meter.lastDelta}` : meter.lastDelta})
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: METER_COLORS[meter.tone] || 'var(--nl-accent)',
                          }}
                        />
                      </div>
                      {meter.originReason && (
                        <div className="text-[11px] text-slate-400 truncate">
                          ที่มา: {meter.originReason}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
