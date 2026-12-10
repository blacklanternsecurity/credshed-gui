import { Chart, registerables } from 'chart.js'
import { get_pie_green, get_bar_green } from './colors.js'

Chart.register(...registerables)

// Given a JSON object, creates a canvas element
// and returns the labels and values for the chart
// Used for both Pie and Bar charts
function prep_chart(json_data, limit=10, canvas_id=null) {

  var data_sorted = [];

  for (const [label, count] of Object.entries(json_data)) {
    data_sorted.push([label, count]);
  }

  // sort data
  data_sorted.sort(function(a,b) {return b[1] - a[1]});

  var labels = data_sorted.map(i => i[0]).slice(0, limit);
  var counts = data_sorted.map(i => i[1]).slice(0, limit);

  var canvas = document.getElementById(canvas_id)
  var ctx = canvas.getContext('2d');

  return [ctx, labels, counts];

}

// Chart.js 4 configuration for the pie chart
export function pie_config(chart_label, labels, counts) {
  return {
    type: 'pie',
    data: {
      labels: labels.map(i => [i]),
      datasets: [{
        title: chart_label,
        data: counts,
        backgroundColor: get_pie_green(labels.length),
      }]
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: chart_label,
          color: "white",
          font: { size: 22 },
        },
        legend: {
          position: 'bottom',
          align: 'start',
          labels: {
            color: "white",
            font: { size: 18 },
          }
        },
      },
    }
  }
}

// Chart.js 4 configuration for the bar chart
export function bar_config(chart_label, labels, counts, key_label, value_label) {
  return {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        data: counts,
        backgroundColor: get_bar_green(labels.length),
      }]
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: chart_label,
          color: "white",
          font: { size: 22 },
        },
        legend: {
          display: false
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: value_label,
            color: "white",
            font: { size: 18 },
          },
          ticks: {
            color: "white",
          }
        },
        x: {
          beginAtZero: true,
          title: {
            display: true,
            text: key_label,
            color: "white",
            font: { size: 18 },
          },
          ticks: {
            color: "white",
          }
        }
      }
    }
  }
}

export function show_pie(chart_label, json_data, limit=10, canvas_id=null) {

  var [ctx, labels, counts] = prep_chart(json_data, limit, canvas_id)
  var pie_chart = new Chart(ctx, pie_config(chart_label, labels, counts));
  return pie_chart
}


export function show_bar(chart_label, json_data, key_label, value_label, limit=10, canvas_id=null) {

  var [ctx, labels, counts] = prep_chart(json_data, limit, canvas_id);

  var bar_chart = new Chart(ctx, bar_config(chart_label, labels, counts, key_label, value_label));
  return bar_chart;
}
