import {
  Chart,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  ScatterController,
  Title,
  Tooltip,
} from 'chart.js';

Chart.register(
  ScatterController,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title
);

export function createLinearCharts(mainCanvas, historyCanvas, labels) {
  let mainChart = null;
  let historyChart = null;

  function renderEmptyMain(varX, varY) {
    if (mainChart) {
      mainChart.destroy();
    }
    const ctx = mainCanvas.getContext('2d');
    if (!ctx) return;

    mainChart = new Chart(ctx, {
      type: 'scatter',
      data: { datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { title: { display: true, text: varX }, min: 0, max: 10 },
          y: { title: { display: true, text: varY }, min: 0, max: 10 },
        },
      },
    });
  }

  function renderMain(points, calculatedPoint, varX, varY) {
    if (mainChart) {
      mainChart.destroy();
    }
    const ctx = mainCanvas.getContext('2d');
    if (!ctx) return;

    mainChart = new Chart(ctx, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: labels.baseline,
            data: points,
            borderColor: '#2c3e50',
            backgroundColor: '#2c3e50',
            showLine: true,
            borderWidth: 2,
          },
          {
            label: labels.calculatedPoint,
            data: [calculatedPoint],
            borderColor: '#e74c3c',
            backgroundColor: '#e74c3c',
            pointRadius: 8,
            pointStyle: 'rectRot',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { title: { display: true, text: varX } },
          y: { title: { display: true, text: varY } },
        },
      },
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

  function renderHistory(points, calculatedPoint, histVarX, histVarY) {
    if (historyChart) {
      historyChart.destroy();
    }
    const ctx = historyCanvas.getContext('2d');
    if (!ctx) return;

    historyChart = new Chart(ctx, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: labels.historicalLine,
            data: points,
            borderColor: '#7f8c8d',
            backgroundColor: '#7f8c8d',
            showLine: true,
            borderWidth: 2,
            borderDash: [5, 5],
          },
          {
            label: labels.calculatedPoint,
            data: [calculatedPoint],
            borderColor: '#f39c12',
            backgroundColor: '#f39c12',
            pointRadius: 8,
            pointStyle: 'rectRot',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { title: { display: true, text: histVarX } },
          y: { title: { display: true, text: histVarY } },
        },
        plugins: {
          title: {
            display: true,
            text: labels.historyReviewTitle,
          },
        },
      },
    });
  }

  function destroyHistory() {
    if (historyChart) {
      historyChart.destroy();
      historyChart = null;
    }
  }

  return {
    renderEmptyMain,
    renderMain,
    updateMainAxisLabels,
    renderHistory,
    destroyHistory,
  };
}
