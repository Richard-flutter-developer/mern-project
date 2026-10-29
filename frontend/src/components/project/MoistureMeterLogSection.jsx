import React, { useState, useEffect } from 'react';
import {
  Droplets,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Plus,
  Trash2,
  Camera,
  MapPin,
  Info,
  Wand2,
} from 'lucide-react';
import { Button } from '../common/Button';
import { AiSubstrateDiagnosticModal } from './AiSubstrateDiagnosticModal';
import { projectsApi } from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import { formatDate } from '../../utils/formatters';

export const MoistureMeterLogSection = ({
  project,
  onProjectUpdated,
}) => {
  const { addToast } = useNotification();
  const [readings, setReadings] = useState(project?.moistureReadings || []);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAiDiagnostic, setShowAiDiagnostic] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (project?.moistureReadings) {
      setReadings(project.moistureReadings);
    }
  }, [project?.moistureReadings]);

  // New Reading Form State
  const [location, setLocation] = useState('');
  const [surfaceType, setSurfaceType] = useState('Interior Plaster');
  const [moisturePercentage, setMoisturePercentage] = useState(11);
  const [notes, setNotes] = useState('');

  // Assessment calculation
  const getRisk = (pct) => {
    if (pct > 15) {
      return {
        level: 'Critical',
        badge: 'Critical Dampness (>15%)',
        color: 'text-rose-700 bg-rose-50 border-rose-200',
        treatment: 'Active moisture! Hold painting. Treat with Asian Paints SmartCare Hydroloc / Damp Block.',
      };
    }
    if (pct >= 12) {
      return {
        level: 'Caution',
        badge: 'Moderate Moisture (12-15%)',
        color: 'text-amber-700 bg-amber-50 border-amber-200',
        treatment: 'Surface requires 48-hr drying or 1 coat SmartCare Damp Sheath before primer.',
      };
    }
    return {
      level: 'Safe',
      badge: 'Safe Surface (<12%)',
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      treatment: 'Optimal dryness. Safe for Birla Putty, Decoprime primer, and luxury emulsions.',
    };
  };

  const handleAddReading = async (e) => {
    e.preventDefault();
    if (!location.trim()) {
      addToast('Please specify the room / wall location', 'error');
      return;
    }

    const numPct = Number(moisturePercentage);
    const risk = getRisk(numPct);

    const newReading = {
      location: location.trim(),
      surfaceType,
      moisturePercentage: numPct,
      riskLevel: risk.level,
      recommendedTreatment: risk.treatment,
      notes: notes.trim(),
      inspectedAt: new Date(),
      inspectedBy: 'Site Supervisor',
    };

    const updated = [newReading, ...readings];
    setIsSaving(true);
    try {
      await projectsApi.update(project._id, { moistureReadings: updated });
      setReadings(updated);
      setShowAddForm(false);
      setLocation('');
      setNotes('');
      setMoisturePercentage(11);
      addToast('Moisture reading recorded successfully!');
      if (onProjectUpdated) onProjectUpdated();
    } catch (err) {
      addToast(err.message || 'Failed to save moisture reading', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteReading = async (idx) => {
    const updated = readings.filter((_, i) => i !== idx);
    try {
      await projectsApi.update(project._id, { moistureReadings: updated });
      setReadings(updated);
      addToast('Moisture record removed');
      if (onProjectUpdated) onProjectUpdated();
    } catch (err) {
      addToast(err.message || 'Failed to remove moisture record', 'error');
    }
  };

  const handleAiSaveReading = async (readingData) => {
    const updated = [readingData, ...readings];
    try {
      await projectsApi.update(project._id, { moistureReadings: updated });
      setReadings(updated);
      if (onProjectUpdated) onProjectUpdated();
    } catch (err) {
      addToast(err.message || 'Failed to save diagnostic reading to project', 'error');
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-100/90 shadow-card-clean p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-50 border border-cyan-200/60 flex items-center justify-center text-cyan-600 shadow-2xs">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-neutral-900 tracking-tight">
                Pre-Painting Wall Moisture & Dampness Audit
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                Asian Paints SmartCare Standard
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Digital moisture testing records to prevent efflorescence, paint bubbling, and contractor disputes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <Button
            variant="primary"
            size="sm"
            icon={Wand2}
            onClick={() => setShowAiDiagnostic(true)}
            className="bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs shadow-sm"
          >
            🤖 AI Dampness Doctor
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={Plus}
            onClick={() => setShowAddForm(!showAddForm)}
            className="text-xs"
          >
            {showAddForm ? 'Cancel Entry' : 'Log Moisture Reading'}
          </Button>
        </div>
      </div>

      {/* Add Reading Inline Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddReading}
          className="my-6 p-5 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-4 animate-in fade-in duration-200 text-xs"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-neutral-900 text-sm">Record Surface Moisture Reading</h4>
            <span className="text-[10px] text-neutral-400">Values tested with Protimeter / Asian Paints Damp Meter</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-neutral-700 block mb-1">Room / Wall Location *</label>
              <input
                type="text"
                required
                placeholder="e.g. Master Bedroom - North Wall"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 text-neutral-900 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="font-bold text-neutral-700 block mb-1">Surface Type</label>
              <select
                value={surfaceType}
                onChange={(e) => setSurfaceType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 text-neutral-800 font-medium focus:outline-none"
              >
                <option value="Interior Plaster">Interior Plaster Wall</option>
                <option value="Exterior Plaster">Exterior Plaster Facade</option>
                <option value="Terrace Slab">Terrace Slab / Parapet</option>
                <option value="Bathroom Adjacent Wall">Bathroom Adjacent Wall</option>
                <option value="Ceiling">Ceiling Slab</option>
                <option value="Basement Wall">Basement Wall</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-neutral-700 block mb-1">
                Moisture % Reading: <span className="font-mono text-cyan-700 font-bold">{moisturePercentage}%</span>
              </label>
              <input
                type="number"
                min="1"
                max="99"
                step="0.5"
                required
                value={moisturePercentage}
                onChange={(e) => setMoisturePercentage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 font-mono font-bold text-neutral-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-neutral-700 block mb-1">Observations / Inspector Notes</label>
            <input
              type="text"
              placeholder="e.g. Minor salt deposit observed near skirting; recommended wire brushing."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 text-neutral-900 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${getRisk(Number(moisturePercentage)).color}`}>
              {getRisk(Number(moisturePercentage)).badge}: {getRisk(Number(moisturePercentage)).treatment}
            </span>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSaving}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
            >
              Save Moisture Reading
            </Button>
          </div>
        </form>
      )}

      {/* Moisture Readings List */}
      <div className="mt-6 space-y-3">
        {readings.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-neutral-50 border border-dashed border-neutral-200">
            <Droplets className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-neutral-700">No Moisture Readings Logged Yet</p>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Click &quot;Log Moisture Reading&quot; above to record wall dampness percentages before commencing surface prep.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-neutral-200 rounded-2xl overflow-hidden">
              <thead className="bg-neutral-900 text-[11px] font-bold text-white uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Location & Surface</th>
                  <th className="px-3 py-3 text-center">Moisture %</th>
                  <th className="px-3 py-3">SmartCare Risk Assessment</th>
                  <th className="px-4 py-3">Recommended Treatment</th>
                  <th className="px-3 py-3 text-neutral-400">Date Logged</th>
                  <th className="px-3 py-3 text-center w-12">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 bg-white">
                {readings.map((reading, idx) => {
                  const risk = getRisk(reading.moisturePercentage);
                  return (
                    <tr key={idx} className="hover:bg-neutral-50/60">
                      <td className="px-4 py-3">
                        <div className="font-bold text-neutral-900">{reading.location}</div>
                        <div className="text-[10px] text-neutral-400">{reading.surfaceType}</div>
                      </td>
                      <td className="px-3 py-3 text-center font-mono font-black text-sm text-neutral-900">
                        {reading.moisturePercentage}%
                      </td>
                      <td className="px-3 py-3">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${risk.color}`}>
                          {risk.badge}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-neutral-600 leading-snug">
                        {reading.recommendedTreatment || risk.treatment}
                        {reading.notes && (
                          <span className="block text-[10px] text-neutral-400 italic mt-0.5">
                            Note: {reading.notes}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-neutral-400 text-[11px] whitespace-nowrap">
                        {formatDate(reading.inspectedAt)}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <button
                          onClick={() => handleDeleteReading(idx)}
                          className="p-1 rounded-lg text-neutral-300 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Remove reading"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* AI Substrate & Dampness Diagnostic Assistant Modal */}
      {showAiDiagnostic && (
        <AiSubstrateDiagnosticModal
          isOpen={showAiDiagnostic}
          onClose={() => setShowAiDiagnostic(false)}
          project={project}
          onSaveReading={handleAiSaveReading}
        />
      )}
    </div>
  );
};

