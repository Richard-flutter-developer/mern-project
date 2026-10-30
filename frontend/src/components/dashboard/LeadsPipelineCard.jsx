import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Target, ArrowUpRight, Phone, MessageSquare, Plus, Clock, CheckCircle2 } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export const LeadsPipelineCard = ({ leadsData = {} }) => {
  const navigate = useNavigate();
  const {
    enquiriesMonth = 0,
    conversionRate = 0,
    leadsByStage = {},
    followUpsDueToday = [],
    recentLeads = [],
  } = leadsData;

  const stageKeys = [
    { key: 'New', label: 'New', color: 'bg-blue-500' },
    { key: 'Site Visit Scheduled', label: 'Site Visit', color: 'bg-amber-500' },
    { key: 'Estimate Sent', label: 'Quote Sent', color: 'bg-purple-500' },
    { key: 'Negotiation', label: 'Negotiation', color: 'bg-indigo-500' },
    { key: 'Won', label: 'Won', color: 'bg-emerald-500' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-4 sm:p-5 flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700 border border-emerald-100 shrink-0">
              <Target className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
                Commercial Leads & Sales CRM
              </h3>
              <p className="text-[11px] text-neutral-400 font-medium">
                {enquiriesMonth} enquiries this month • {conversionRate}% closing win rate
              </p>
            </div>
          </div>
          <Link
            to="/leads"
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
          >
            <span>Pipeline</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Pipeline Stage Distribution Strip */}
        <div className="my-3">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
            Pipeline Distribution
          </span>
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {stageKeys.map((st) => {
              const count = leadsByStage[st.key] || 0;
              return (
                <div key={st.key} className="bg-neutral-50 rounded-xl p-2 border border-neutral-100">
                  <span className="text-[10px] font-bold text-neutral-500 truncate block">{st.label}</span>
                  <span className="text-sm font-extrabold text-neutral-900 font-sans mt-0.5 block">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Follow-ups Due Today */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Sales Follow-ups Due Today ({followUpsDueToday.length})
            </p>
            {followUpsDueToday.length > 0 && (
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                Action Required
              </span>
            )}
          </div>

          <div className="space-y-2">
            {followUpsDueToday.length === 0 ? (
              <div className="p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-200/50 flex items-center gap-2 text-xs text-emerald-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Zero pending client calls or inspections overdue for today.</span>
              </div>
            ) : (
              followUpsDueToday.slice(0, 3).map((lead) => (
                <div
                  key={lead._id || lead.id}
                  className="p-2.5 rounded-xl bg-neutral-50/60 hover:bg-neutral-100/70 border border-neutral-100 hover:border-neutral-200 transition-all flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-neutral-900 truncate">
                        {lead.customerName}
                      </span>
                      <span className="text-[10px] font-bold text-neutral-500 bg-neutral-200/60 px-1.5 py-0.2 rounded shrink-0">
                        {lead.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                      {lead.siteAddress?.area || 'Trichy'} • {lead.estimatedBudget ? formatINR(lead.estimatedBudget) : 'Budget TBD'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {lead.phone && (
                      <>
                        <a
                          href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(lead.customerName)},%20this%20is%20Richard%20from%20Trichy%20Royal%20Painting%20Contractors.`}
                          target="_blank"
                          rel="noreferrer"
                          className="w-7 h-7 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-colors shadow-2xs"
                          title="WhatsApp Client"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={`tel:${lead.phone}`}
                          className="w-7 h-7 rounded-lg bg-neutral-900 hover:bg-black text-white flex items-center justify-center transition-colors shadow-2xs"
                          title="Call Client"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between">
        <span className="text-[11px] text-neutral-400 font-medium">Enquiries & site visits</span>
        <button
          onClick={() => navigate('/leads')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Lead</span>
        </button>
      </div>
    </div>
  );
};

