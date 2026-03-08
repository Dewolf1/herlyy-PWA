interface ExportData {
  userName: string;
  cycleEntries: any[];
  weightEntries: any[];
  assessments: any[];
  healthProfile: any;
  stats: any;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function generateHealthReportHTML(data: ExportData): string {
  const { userName, cycleEntries, weightEntries, assessments, healthProfile, stats } = data;
  const now = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const latestAssessment = assessments[0];
  const recentCycles = cycleEntries.slice(0, 10);
  const recentWeights = weightEntries.slice(0, 10);

  const bmi = healthProfile?.weight && healthProfile?.height
    ? (healthProfile.weight / ((healthProfile.height / 100) ** 2)).toFixed(1)
    : null;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Health Report - ${userName}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1a1a2e; background: #fff; padding: 40px; max-width: 800px; margin: 0 auto; }
    .header { text-align: center; border-bottom: 3px solid #e8b4b8; padding-bottom: 20px; margin-bottom: 30px; }
    .header h1 { color: #c06c84; font-size: 28px; margin-bottom: 4px; }
    .header p { color: #666; font-size: 14px; }
    .section { margin-bottom: 30px; }
    .section h2 { color: #c06c84; font-size: 18px; margin-bottom: 15px; padding-bottom: 8px; border-bottom: 1px solid #f0f0f0; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 15px; }
    .stat-card { background: #fdf2f8; border-radius: 12px; padding: 16px; }
    .stat-card .label { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
    .stat-card .value { font-size: 24px; font-weight: 700; color: #1a1a2e; margin-top: 4px; }
    .stat-card .sub { font-size: 11px; color: #999; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { text-align: left; padding: 10px 12px; font-size: 13px; }
    th { background: #fdf2f8; color: #c06c84; font-weight: 600; }
    tr:nth-child(even) { background: #fafafa; }
    tr { border-bottom: 1px solid #f0f0f0; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
    .badge-low { background: #d4edda; color: #155724; }
    .badge-moderate { background: #fff3cd; color: #856404; }
    .badge-high { background: #f8d7da; color: #721c24; }
    .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #f0f0f0; color: #999; font-size: 12px; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>🌸 Herlyy Health Report</h1>
    <p>${userName} · Generated on ${now}</p>
  </div>

  <div class="section">
    <h2>📊 Health Overview</h2>
    <div class="grid">
      <div class="stat-card">
        <div class="label">Average Cycle</div>
        <div class="value">${stats.avgCycleLength} days</div>
      </div>
      <div class="stat-card">
        <div class="label">Current Weight</div>
        <div class="value">${healthProfile?.weight || stats.currentWeight || '—'} kg</div>
      </div>
      ${bmi ? `<div class="stat-card"><div class="label">BMI</div><div class="value">${bmi}</div></div>` : ''}
      <div class="stat-card">
        <div class="label">Days Tracked</div>
        <div class="value">${stats.daysTracked}</div>
      </div>
    </div>
  </div>

  ${healthProfile && Object.keys(healthProfile).length > 0 ? `
  <div class="section">
    <h2>👤 Health Profile</h2>
    <div class="grid">
      ${healthProfile.age ? `<div class="stat-card"><div class="label">Age</div><div class="value">${healthProfile.age}</div></div>` : ''}
      ${healthProfile.hasPCOS ? `<div class="stat-card"><div class="label">PCOS Status</div><div class="value">${healthProfile.hasPCOS === 'yes' ? 'Diagnosed' : healthProfile.hasPCOS === 'no' ? 'No' : 'Uncertain'}</div></div>` : ''}
      ${healthProfile.cycleRegularity ? `<div class="stat-card"><div class="label">Cycle Regularity</div><div class="value">${healthProfile.cycleRegularity}</div></div>` : ''}
      ${healthProfile.concerns?.length ? `<div class="stat-card"><div class="label">Concerns</div><div class="value" style="font-size:14px">${healthProfile.concerns.join(', ')}</div></div>` : ''}
    </div>
  </div>` : ''}

  ${latestAssessment ? `
  <div class="section">
    <h2>🩺 Latest Assessment</h2>
    <div class="grid">
      <div class="stat-card"><div class="label">Score</div><div class="value">${latestAssessment.score}/${latestAssessment.maxScore}</div></div>
      <div class="stat-card"><div class="label">Risk Level</div><div class="value"><span class="badge badge-${latestAssessment.riskLevel}">${latestAssessment.riskLevel}</span></div></div>
      <div class="stat-card"><div class="label">Date</div><div class="value" style="font-size:14px">${formatDate(latestAssessment.date)}</div></div>
      <div class="stat-card"><div class="label">Percentage</div><div class="value">${Math.round(latestAssessment.percentage)}%</div></div>
    </div>
  </div>` : ''}

  ${recentWeights.length > 0 ? `
  <div class="section">
    <h2>⚖️ Weight History</h2>
    <table>
      <tr><th>Date</th><th>Weight (kg)</th><th>Time</th></tr>
      ${recentWeights.map(w => `<tr><td>${formatDate(w.date)}</td><td>${w.weight}</td><td>${w.time}</td></tr>`).join('')}
    </table>
  </div>` : ''}

  ${recentCycles.length > 0 ? `
  <div class="section">
    <h2>📅 Cycle Log (Recent)</h2>
    <table>
      <tr><th>Date</th><th>Period</th><th>Mood</th><th>Symptoms</th></tr>
      ${recentCycles.map(c => `<tr><td>${formatDate(c.date)}</td><td>${c.isPeriod ? '🩸 Yes' : 'No'}</td><td>${c.mood || '—'}</td><td>${c.symptoms?.join(', ') || '—'}</td></tr>`).join('')}
    </table>
  </div>` : ''}

  <div class="footer">
    <p>Generated by Herlyy · This report is for personal tracking and informational purposes only.</p>
    <p>Always consult your healthcare provider for medical advice.</p>
  </div>
</body>
</html>`;
}

export function downloadHealthReport(data: ExportData) {
  const html = generateHealthReportHTML(data);
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Herlyy_Health_Report_${new Date().toISOString().split('T')[0]}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printHealthReport(data: ExportData) {
  const html = generateHealthReportHTML(data);
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 500);
  }
}
