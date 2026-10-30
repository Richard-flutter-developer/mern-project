import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, ArrowUpRight, Plus, CheckCircle2, Clock, Check, AlertCircle } from 'lucide-react';
import { formatINR, formatDate } from '../../utils/formatters';

export const QuotationsFeedCard = ({ quotationsData = {} }) => {
  const navigate = useNavigate();
  const {
    totalQuotations = 0,
    pendingQuotesCount = 0,
    acceptedQuotesCount = 0,
    quotationPipelineValue = 0,
    recentQuotations = [],
  } = quotationsData;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            <Check className="w-3 h-3 stroke-[2.5]" />
            Accepted
          </span>
        );
      case 'Sent':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
            <Clock className="w-3 h-3" />
            Sent to Client
          </span>
        );
      case 'Draft':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded-full border border-neutral-200">
            Draft
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded-full">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-4 sm:p-5 flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-700 border border-blue-100 shrink-0">
              <FileText className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
                Quotations & Proposals Module
              </h3>
              <p className="text-[11px] text-neutral-400 font-medium">
                {pendingQuotesCount} pending quotes ({formatINR(quotationPipelineValue)} pipeline)
              </p>
            </div>
          </div>
          <Link
            to="/quotations"
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <span>All Quotes</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Metric Summary Ribbon */}
        <div className="grid grid-cols-3 gap-2 my-3">
          <div className="bg-neutral-50 rounded-xl p-2.5 border border-neutral-100 text-center">
            <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block">Total Quotes</span>
            <span className="text-base font-extrabold text-neutral-900 font-sans mt-0.5 block">{totalQuotations}</span>
          </div>
          <div className="bg-blue-50/60 rounded-xl p-2.5 border border-blue-100 text-center">
            <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Pending</span>
            <span className="text-base font-extrabold text-blue-900 font-sans mt-0.5 block">{pendingQuotesCount}</span>
          </div>
          <div className="bg-emerald-50/60 rounded-xl p-2.5 border border-emerald-100 text-center">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Accepted</span>
            <span className="text-base font-extrabold text-emerald-900 font-sans mt-0.5 block">{acceptedQuotesCount}</span>
          </div>
        </div>

        {/* Recent Quotes List */}
        <div className="space-y-2 mt-3">
          {recentQuotations.length === 0 ? (
            <div className="py-6 text-center text-xs text-neutral-400">
              No quotations created yet.
            </div>
          ) : (
            recentQuotations.slice(0, 4).map((q) => (
              <div
                key={q._id || q.id}
                onClick={() => navigate(`/quotations/${q._id || q.id}`)}
                className="p-3 rounded-xl bg-neutral-50/60 hover:bg-neutral-100/70 border border-neutral-100 hover:border-neutral-200 transition-all cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-neutral-800 group-hover:text-blue-600 transition-colors">
                      {q.quotationNumber}
                    </span>
                    <span className="text-neutral-300">•</span>
                    <span className="text-xs font-semibold text-neutral-700 truncate">
                      {q.customerId?.name || 'Customer'}
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-400 flex items-center gap-2 mt-0.5 truncate">
                    <span>{q.propertyType || 'Residential'}</span>
                    <span>•</span>
                    <span>{formatDate(q.createdAt)}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-extrabold text-neutral-900 font-sans">
                    {formatINR(q.grandTotal || 0)}
                  </div>
                  <div className="mt-1">
                    {getStatusBadge(q.status)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between">
        <span className="text-[11px] text-neutral-400 font-medium">0% Tax-Free Estimation</span>
        <button
          onClick={() => navigate('/quotations')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Quotation</span>
        </button>
      </div>
    </div>
  );
};

