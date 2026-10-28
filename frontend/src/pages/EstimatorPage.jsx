import React from 'react';
import { AreaPaintEstimator } from '../components/estimator/AreaPaintEstimator';
import { PageHeader } from '../components/common/PageHeader';

export const EstimatorPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Paint & Surface Area Estimator"
        subtitle="Automated room dimension calculation, door/window deductions, and theoretical coverage engine for Trichy residential & commercial contracts."
        breadcrumbs={[{ label: 'Estimator' }]}
      />
      <AreaPaintEstimator />
    </div>
  );
};

export default EstimatorPage;
