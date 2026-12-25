
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
} from 'chart.js'

import { Bar } from 'react-chartjs-2'

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
)

function TopicAccuracyChart({ topicScores = [] }) {
    if (!topicScores.length) {
        return (
            <div style={{
                background: 'rgba(48, 40, 63, 0.85)',
                border: '1px solid rgba(184,160,232,0.18)',
                borderRadius: '18px',
                padding: '25px',
                color: '#B9AEC9'
            }}>
                <h3 style={{
                    color: '#F0EAF7',
                    fontSize: '18px',
                    marginBottom: '12px'
                }}>
                    Topic-wise Accuracy
                </h3>

                <p style={{ fontSize: '14px', lineHeight: 1.6 }}>
                    No topic accuracy data available yet. Complete an aptitude
                    test to see your performance here.
                </p>
            </div>
        )
    }

    const data = {
        labels: topicScores.map(item => item.topic),
        datasets: [
            {
                label: 'Accuracy',
                data: topicScores.map(item => item.accuracy),
                backgroundColor: 'rgba(184, 160, 232, 0.75)',
                borderColor: '#B8A0E8',
                borderWidth: 1,
                borderRadius: 8,
                maxBarThickness: 45
            }
        ]
    }

    const options = {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                callbacks: {
                    label: context => `Accuracy: ${context.parsed.x}%`
                }
            }
        },
        scales: {
            x: {
                beginAtZero: true,
                max: 100,
                ticks: {
                    color: '#B9AEC9',
                    callback: value => `${value}%`
                },
                grid: {
                    color: 'rgba(184,160,232,0.10)'
                }
            },
            y: {
                ticks: {
                    color: '#F0EAF7'
                },
                grid: {
                    display: false
                }
            }
        }
    }

    return (
        <div style={{
            background: 'rgba(48, 40, 63, 0.85)',
            border: '1px solid rgba(184,160,232,0.18)',
            borderRadius: '18px',
            padding: '25px',
            color: '#F0EAF7'
        }}>
            <h3 style={{
                fontSize: '18px',
                marginBottom: '22px'
            }}>
                Topic-wise Accuracy
            </h3>

            <div style={{
                height: `${Math.max(250, topicScores.length * 55)}px`,
                position: 'relative'
            }}>
                <Bar data={data} options={options} />
            </div>

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '10px',
                marginTop: '15px',
                color: '#B9AEC9',
                fontSize: '12px'
            }}>
                <span>0% = Needs improvement</span>
                <span>100% = Perfect accuracy</span>
            </div>
        </div>
    )
}

export default TopicAccuracyChart
