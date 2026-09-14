import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { AdvisoryResponse } from '../types';
import { ShieldAlert, Waves, PhoneCall } from 'lucide-react';

export const WeatherAdvisories: React.FC = () => {
  const [advisoriesData, setAdvisoriesData] = useState<AdvisoryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAdvisories().then((data) => {
      setAdvisoriesData(data);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  return (
    <div className="bg-[#0b1836] border border-white/10 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>Regional Safety & Weather Advisories</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time status of waterfall flow currents, safari gates, and monsoon alerts across Jharkhand circuits.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          All Circuits Operational
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 rounded-xl bg-[#07132a] border border-white/5 space-y-2">
              <div className="h-4 skeleton w-1/3 rounded" />
              <div className="h-3 skeleton w-full rounded" />
              <div className="h-3 skeleton w-2/3 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {advisoriesData?.advisories.map((adv, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#07132a] border border-white/10 hover:border-blue-500/30 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{adv.icon}</span>
                    <span className="text-xs font-bold text-white">{adv.region}</span>
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                    {adv.temp}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {adv.advisory}
                </p>

                <div className="space-y-1.5 text-[11px] pt-2 border-t border-white/5">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="flex items-center gap-1">
                      <Waves className="w-3 h-3 text-blue-400" />
                      Waterfall Index:
                    </span>
                    <span className="text-emerald-400 font-medium">{adv.waterfallSafetyIndex}</span>
                  </div>

                  {adv.safariStatus !== 'N/A' && (
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Safari Shift:</span>
                      <span className="text-amber-400 font-medium">{adv.safariStatus}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Helpdesk:</span>
                <a
                  href={`tel:${adv.emergencyContact.split(' ')[0]}`}
                  className="text-emerald-400 hover:text-emerald-300 font-mono font-medium flex items-center gap-1"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>{adv.emergencyContact}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
