
import { useEffect, useState } from 'react'
import API from '../api/axios'
import Navbar from '../components/Navbar'
import ActivityItem from '../components/ActivityItem'

function ActivityPage() {
    const [activities, setActivities] = useState([])
    const [entity, setEntity] = useState('')
    const [from, setFrom] = useState('')
    const [to, setTo] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchActivities = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await API.get('/activity', {
                params: {
                    ...(entity && { entity }),
                    ...(from && { from }),
                    ...(to && { to })
                }
            })

            setActivities(response.data.activities || [])
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load activity history'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchActivities()
    }, [entity, from, to])

    return (
        <>
            <Navbar />

            <style>{`
                .activity-page {
                    width: 100%;
                    max-width: 1200px;
                    min-width: 0;
                    min-height: 100vh;
                    margin: 0 auto;
                    padding: 42px 45px;
                    box-sizing: border-box;
                    color: #F0EAF7;
                    overflow-wrap: break-word;
                    background:
                        radial-gradient(circle at 85% 5%, rgba(167,139,250,0.10), transparent 30%),
                        radial-gradient(circle at 10% 80%, rgba(242,139,157,0.07), transparent 28%);
                }

                .activity-page *,
                .activity-page *::before,
                .activity-page *::after {
                    box-sizing: border-box;
                }

                .activity-page-header {
                    display: flex;
                    width: 100%;
                    min-width: 0;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 30px;
                }

                .activity-page-header h1 {
                    display: block;
                    visibility: visible;
                    margin: 0 0 9px;
                    font-size: 30px;
                    font-weight: 750;
                    letter-spacing: -0.8px;
                    color: #F5EEFF;
                    line-height: 1.4;
                    overflow-wrap: break-word;
                }

                .activity-page-header p {
                    margin: 0;
                    color: #B9ADC9;
                    font-size: 14px;
                }

                .activity-filters {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
                    align-items: end;
                    gap: 16px;
                    width: 100%;
                    min-width: 0;
                    padding: 22px;
                    margin-bottom: 25px;
                    border: 1px solid rgba(184,160,232,0.17);
                    border-radius: 18px;
                    background: linear-gradient(135deg, rgba(48,40,63,0.92), rgba(35,29,48,0.96));
                    box-shadow: 0 12px 35px rgba(0,0,0,0.16);
                }

                .activity-filters > div {
                    display: flex;
                    min-width: 0;
                    flex-direction: column;
                    gap: 9px;
                }

                .activity-filters label {
                    color: #C9BCE0;
                    font-size: 12px;
                    font-weight: 650;
                    letter-spacing: 0.4px;
                }

                .activity-filters select,
                .activity-filters input {
                    width: 100%;
                    min-width: 0;
                    height: 43px;
                    padding: 0 12px;
                    border: 1px solid rgba(184,160,232,0.22);
                    border-radius: 10px;
                    outline: none;
                    background: #211B32;
                    color: #F0EAF7;
                    font: inherit;
                    font-size: 13px;
                    color-scheme: dark;
                }

                .activity-filters select:focus,
                .activity-filters input:focus {
                    border-color: #A78BFA;
                    box-shadow: 0 0 0 3px rgba(167,139,250,0.12);
                }

                .activity-filters button {
                    min-width: 0;
                    height: 43px;
                    padding: 0 17px;
                    border: 1px solid rgba(242,139,157,0.35);
                    border-radius: 10px;
                    background: rgba(242,139,157,0.09);
                    color: #F5A8B6;
                    font-size: 13px;
                    font-weight: 650;
                    cursor: pointer;
                    transition: 0.2s ease;
                    white-space: nowrap;
                }

                .activity-filters button:hover {
                    background: rgba(242,139,157,0.18);
                    border-color: #F28B9D;
                }

                .activity-list {
                    width: 100%;
                    min-width: 0;
                    padding: 25px;
                    border: 1px solid rgba(184,160,232,0.17);
                    border-radius: 18px;
                    background: linear-gradient(145deg, rgba(48,40,63,0.88), rgba(35,29,48,0.96));
                    box-shadow: 0 12px 35px rgba(0,0,0,0.14);
                }

                .activity-item {
                    position: relative;
                    display: flex;
                    gap: 17px;
                    min-width: 0;
                    padding: 18px 0;
                    border-bottom: 1px solid rgba(184,160,232,0.12);
                }

                .activity-item:first-child {
                    padding-top: 5px;
                }

                .activity-item:last-child {
                    padding-bottom: 5px;
                    border-bottom: none;
                }

                .activity-dot {
                    flex-shrink: 0;
                    width: 11px;
                    height: 11px;
                    margin-top: 6px;
                    border-radius: 50%;
                    box-shadow: 0 0 13px currentColor;
                }

                .activity-content {
                    flex: 1;
                    min-width: 0;
                }

                .activity-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .activity-heading strong {
                    color: #E9DFFF;
                    font-size: 14px;
                    text-transform: capitalize;
                }

                .activity-heading span {
                    color: #A99BBE;
                    font-size: 12px;
                }

                .activity-changes {
                    margin-top: 12px;
                    padding: 12px 15px;
                    border: 1px solid rgba(184,160,232,0.12);
                    border-radius: 10px;
                    background: rgba(24,20,36,0.55);
                }

                .activity-changes p {
                    margin: 5px 0;
                    color: #C9BCE0;
                    font-size: 13px;
                    overflow-wrap: anywhere;
                }

                .activity-changes p strong {
                    color: #C4B5FD;
                    text-transform: capitalize;
                }

                .activity-changes p span {
                    color: #B9ADC9;
                }

                .activity-message {
                    padding: 45px 15px;
                    margin: 0;
                    text-align: center;
                    color: #B9ADC9;
                    font-size: 14px;
                }

                .activity-error {
                    padding: 30px 15px;
                    margin: 0;
                    text-align: center;
                    color: #F5A8B6;
                    font-size: 14px;
                }

                @media (max-width: 900px) {
                    .activity-page {
                        max-width: 100%;
                        padding: 90px 24px 35px;
                    }

                    .activity-page-header {
                        display: block;
                        margin-bottom: 25px;
                    }

                    .activity-page-header h1 {
                        display: block;
                        visibility: visible;
                        font-size: 27px;
                    }

                    .activity-filters {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @media (max-width: 560px) {
                    .activity-page {
                        width: 100%;
                        padding: 90px 15px 28px;
                    }

                    .activity-page-header {
                        display: block;
                        width: 100%;
                        margin-bottom: 22px;
                    }

                    .activity-page-header h1 {
                        display: block;
                        visibility: visible;
                        font-size: 24px;
                        line-height: 1.4;
                        margin-bottom: 8px;
                    }

                    .activity-page-header p {
                        font-size: 13px;
                    }

                    .activity-filters {
                        grid-template-columns: minmax(0, 1fr);
                        padding: 17px;
                        gap: 14px;
                    }

                    .activity-filters button {
                        width: 100%;
                    }

                    .activity-list {
                        padding: 18px 14px;
                    }

                    .activity-heading {
                        align-items: flex-start;
                        flex-direction: column;
                    }

                    .activity-item {
                        gap: 12px;
                    }

                    .activity-changes {
                        padding: 11px;
                    }
                }

                @media (max-width: 360px) {
                    .activity-page {
                        padding-left: 12px;
                        padding-right: 12px;
                    }

                    .activity-page-header h1 {
                        font-size: 22px;
                    }

                    .activity-list {
                        padding: 15px 11px;
                    }
                }
            `}</style>

            <div className="activity-page">
                <div className="activity-page-header">
                    <div>
                        <h1>Activity History</h1>
                        <p>Track your changes and progress in one place.</p>
                    </div>
                </div>

                <div className="activity-filters">
                    <div>
                        <label>Activity Type</label>
                        <select
                            value={entity}
                            onChange={(e) => setEntity(e.target.value)}
                        >
                            <option value="">All Activities</option>
                            <option value="company">Companies</option>
                            <option value="question">Questions</option>
                            <option value="application">Applications</option>
                            <option value="resume">Resumes</option>
                        </select>
                    </div>

                    <div>
                        <label>From Date</label>
                        <input
                            type="date"
                            value={from}
                            max={to || undefined}
                            onChange={(e) => setFrom(e.target.value)}
                        />
                    </div>

                    <div>
                        <label>To Date</label>
                        <input
                            type="date"
                            value={to}
                            min={from || undefined}
                            onChange={(e) => setTo(e.target.value)}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setEntity('')
                            setFrom('')
                            setTo('')
                        }}
                    >
                        Clear Filters
                    </button>
                </div>

                <div className="activity-list">
                    {loading ? (
                        <p className="activity-message">
                            Loading activity history...
                        </p>
                    ) : error ? (
                        <p className="activity-error">{error}</p>
                    ) : activities.length === 0 ? (
                        <p className="activity-message">
                            No activity found.
                        </p>
                    ) : (
                        activities.map((activity) => (
                            <ActivityItem
                                key={activity._id}
                                activity={activity}
                            />
                        ))
                    )}
                </div>
            </div>
        </>
    )
}

export default ActivityPage
