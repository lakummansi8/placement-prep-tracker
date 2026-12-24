
import { Doughnut } from 'react-chartjs-2'
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

const ReadinessGauge = ({ score = 0 }) => {
    const readinessScore = Math.min(100, Math.max(0, Number(score) || 0))

    const chartData = {
        datasets: [
            {
                data: [readinessScore, 100 - readinessScore],
                backgroundColor: ['#B8A0E8', 'rgba(184,160,232,0.12)'],
                borderWidth: 0,
                circumference: 180,
                rotation: 270,
                cutout: '82%',
                borderRadius: 8
            }
        ]
    }

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                enabled: false
            }
        }
    }

    return (
        <div
            style={{
                background: '#30283F',
                border: '1px solid rgba(184,160,232,0.18)',
                borderRadius: '16px',
                padding: '25px',
                textAlign: 'center'
            }}
        >
            <h3 style={{
                color: '#F0EAF7',
                margin: '0 0 20px',
                fontSize: '17px'
            }}>
                Company Readiness Score
            </h3>

            <div style={{
                position: 'relative',
                width: '100%',
                maxWidth: '300px',
                height: '165px',
                margin: '0 auto'
            }}>
                <Doughnut
                    data={chartData}
                    options={chartOptions}
                />

                <div style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: '5px',
                    textAlign: 'center'
                }}>
                    <h1 style={{
                        color: '#D8C8F2',
                        fontSize: '38px',
                        margin: 0
                    }}>
                        {readinessScore}%
                    </h1>

                    <p style={{
                        color: '#BDB0D0',
                        fontSize: '12px',
                        margin: '5px 0 0'
                    }}>
                        Overall Readiness
                    </p>
                </div>
            </div>

            <p style={{
                color: '#A99CB8',
                fontSize: '12px',
                margin: '15px 0 0'
            }}>
                Based on your topic strengths and company requirements.
            </p>
        </div>
    )
}

export default ReadinessGauge
