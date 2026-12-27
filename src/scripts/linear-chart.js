import {
  Chart,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  ScatterController,
  Tooltip,
} from 'chart.js';

Chart.register(
  ScatterController,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

function readCssVar(styles, name, fallback) {
  const value = styles.getPropertyValue(name).trim();
  return value || fallback;
}

function readChartTheme() {
  const styles = getComputedStyle(document.documentElement);
  return {
    grid: readCssVar(styles, '--chart-grid', 'rgba(148, 163, 184, 0.25)'),
    axisBorder: readCssVar(styles, '--chart-axis-border', '#cbd5e1'),
    tick: readCssVar(styles, '--chart-tick', '#475569'),
    axisTitle: readCssVar(styles, '--chart-axis-title', '#0f172a'),
    legend: readCssVar(styles, '--chart-legend', '#334155'),
    lineKnown: readCssVar(styles, '--chart-line-known', '#2563eb'),
    lineExtrap: readCssVar(styles, '--chart-line-extrap', '#d97706'),
    pointKnown: readCssVar(styles, '--chart-point-known', '#2563eb'),
    pointCalc: readCssVar(styles, '--chart-point-calc', '#059669'),
    pointExtrap: readCssVar(styles, '--chart-point-extrap', '#d97706'),
    tooltipBg: readCssVar(styles, '--chart-tooltip-bg', '#0f172a'),
    tooltipText: readCssVar(styles, '--chart-tooltip-text', '#f8fafc'),
    tooltipBorder: readCssVar(styles, '--chart-tooltip-border', '#334155'),
  };
}

function buildDatasets(calculation, labels, theme) {
  const datasets = [
    {
      label: labels.knownSegment,
      data: calculation.knownPoints,
      borderColor: theme.lineKnown,
      backgroundColor: theme.pointKnown,
      showLine: true,
      borderWidth: 2.25,
      pointRadius: 5,
      pointHoverRadius: 7,
      order: 2,
      role: 'known',
    },
  ];

  if (calculation.isExtrapolation && calculation.extrapolationSegment) {
    datasets.push({
      label: labels.extrapolatedSegment,
      data: calculation.extrapolationSegment,
      borderColor: theme.lineExtrap,
      backgroundColor: theme.lineExtrap,
      showLine: true,
      borderWidth: 2,
      borderDash: [6, 5],
      pointRadius: 0,
      pointHoverRadius: 0,
      order: 3,
      role: 'extrapolation',
    });
  }

  const calcColor = calculation.isExtrapolation
    ? theme.pointExtrap
    : theme.pointCalc;

  datasets.push({
    label: labels.calculatedPoint,
    data: [calculation.calculatedPoint],
    borderColor: calcColor,
    backgroundColor: calcColor,
    pointRadius: 7.5,
    pointHoverRadius: 9.5,
    pointStyle: 'rectRot',
    order: 1,
    role: calculation.isExtrapolation ? 'calc-extrap' : 'calc-interp',
  });

  return datasets;
}

function buildOptions(varX, varY, theme, isEmpty) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 180 },
    scales: {
      x: {
        type: 'linear',
        min: isEmpty ? 0 : undefined,
        max: isEmpty ? 10 : undefined,
        grace: isEmpty ? undefined : '8%',
        border: { color: theme.axisBorder },
        grid: { color: theme.grid },
        ticks: { color: theme.tick },
        title: {
          display: true,
          text: varX,
          color: theme.axisTitle,
          font: { weight: '600', size: 12 },
        },
      },
      y: {
        type: 'linear',
        min: isEmpty ? 0 : undefined,
        max: isEmpty ? 10 : undefined,
        grace: isEmpty ? undefined : '8%',
        border: { color: theme.axisBorder },
        grid: { color: theme.grid },
        ticks: { color: theme.tick },
        title: {
          display: true,
          text: varY,
          color: theme.axisTitle,
          font: { weight: '600', size: 12 },
        },
      },
    },
    plugins: {
      legend: {
        display: !isEmpty,
        labels: {
          color: theme.legend,
          usePointStyle: true,
          boxWidth: 8,
          boxHeight: 8,
          padding: 12,
          font: { size: 11, weight: '600' },
        },
      },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        titleColor: theme.tooltipText,
        bodyColor: theme.tooltipText,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        padding: 9,
        displayColors: true,
      },
    },
  };
}

function repaintChartTheme(chart, theme) {
  if (!chart) return;

  const { x, y } = chart.options.scales || {};
  for (const axis of [x, y]) {
    if (!axis) continue;
    if (axis.border) axis.border.color = theme.axisBorder;
    if (axis.grid) axis.grid.color = theme.grid;
    if (axis.ticks) axis.ticks.color = theme.tick;
    if (axis.title) axis.title.color = theme.axisTitle;
  }

  if (chart.options.plugins?.legend?.labels) {
    chart.options.plugins.legend.labels.color = theme.legend;
  }
  if (chart.options.plugins?.tooltip) {
    chart.options.plugins.tooltip.backgroundColor = theme.tooltipBg;
    chart.options.plugins.tooltip.titleColor = theme.tooltipText;
    chart.options.plugins.tooltip.bodyColor = theme.tooltipText;
    chart.options.plugins.tooltip.borderColor = theme.tooltipBorder;
  }

  for (const ds of chart.data.datasets) {
    if (ds.role === 'known') {
      ds.borderColor = theme.lineKnown;
      ds.backgroundColor = theme.pointKnown;
    } else if (ds.role === 'extrapolation') {
      ds.borderColor = theme.lineExtrap;
      ds.backgroundColor = theme.lineExtrap;
    } else if (ds.role === 'calc-interp') {
      ds.borderColor = theme.pointCalc;
      ds.backgroundColor = theme.pointCalc;
    } else if (ds.role === 'calc-extrap') {
      ds.borderColor = theme.pointExtrap;
      ds.backgroundColor = theme.pointExtrap;
    }
  }

  chart.update('none');
}

export function createLinearCharts(mainCanvas, historyCanvas, labels) {
  let mainChart = null;
  let historyChart = null;

  function renderEmptyMain(varX, varY) {
    if (mainChart) mainChart.destroy();
    const ctx = mainCanvas.getContext('2d');
    if (!ctx) return;

    const theme = readChartTheme();
    mainChart = new Chart(ctx, {
      type: 'scatter',
      data: { datasets: [] },
      options: buildOptions(varX, varY, theme, true),
    });
  }

  function renderMain(calculation, varX, varY) {
    if (mainChart) mainChart.destroy();
    const ctx = mainCanvas.getContext('2d');
    if (!ctx) return;

    const theme = readChartTheme();
    mainChart = new Chart(ctx, {
      type: 'scatter',
      data: { datasets: buildDatasets(calculation, labels, theme) },
      options: buildOptions(varX, varY, theme, false),
    });
  }

  function updateMainAxisLabels(varX, varY) {
    if (!mainChart) return;
    if (mainChart.options.scales?.x?.title) {
      mainChart.options.scales.x.title.text = varX;
    }
    if (mainChart.options.scales?.y?.title) {
      mainChart.options.scales.y.title.text = varY;
    }
    mainChart.update('none');
  }

  function renderHistory(calculation, histVarX, histVarY) {
    if (historyChart) historyChart.destroy();
    const ctx = historyCanvas.getContext('2d');
    if (!ctx) return;

    const theme = readChartTheme();
    historyChart = new Chart(ctx, {
      type: 'scatter',
      data: { datasets: buildDatasets(calculation, labels, theme) },
      options: buildOptions(histVarX, histVarY, theme, false),
    });
  }

  function destroyHistory() {
    if (historyChart) {
      historyChart.destroy();
      historyChart = null;
    }
  }

  function refreshTheme() {
    const theme = readChartTheme();
    repaintChartTheme(mainChart, theme);
    repaintChartTheme(historyChart, theme);
  }

  return {
    renderEmptyMain,
    renderMain,
    updateMainAxisLabels,
    renderHistory,
    destroyHistory,
    refreshTheme,
  };
}
