
const LeaderboardTable = ({ leaderboard = [], currentUserId }) => {
    const getProgress = (solved, goal) => {
        if (!goal || goal <= 0) return 0
        return Math.min(Math.round((solved / goal) * 100), 100)
    }

    if (leaderboard.length === 0) {
        return (
            <div className="group-empty-state">
                <div className="group-empty-icon">♧</div>
                <h3>No leaderboard data yet</h3>
                <p>Group members' weekly progress will appear here.</p>
            </div>
        )
    }

    return (
        <>
            <style>
                {`
                    .leaderboard-table-wrapper {
                        width: 100%;
                        overflow-x: auto;
                        border: 1px solid rgba(184,160,232,0.15);
                        border-radius: 13px;
                        background: rgba(255,255,255,0.025);
                    }

                    .leaderboard-table {
                        width: 100%;
                        min-width: 700px;
                        border-collapse: collapse;
                        table-layout: fixed;
                        color: #F0EAF7;
                    }

                    .leaderboard-table th {
                        padding: 17px 14px;
                        text-align: left;
                        white-space: nowrap;
                        color: #BDB0D0;
                        font-size: 12px;
                        font-weight: 700;
                        text-transform: uppercase;
                        letter-spacing: 0.6px;
                        background: rgba(184,160,232,0.07);
                        border-bottom: 1px solid rgba(184,160,232,0.16);
                    }

                    .leaderboard-table td {
                        padding: 17px 14px;
                        border-bottom: 1px solid rgba(184,160,232,0.10);
                        font-size: 13px;
                        vertical-align: middle;
                    }

                    .leaderboard-table tbody tr:last-child td {
                        border-bottom: none;
                    }

                    .leaderboard-table tbody tr:hover {
                        background: rgba(184,160,232,0.055);
                    }

                    .leaderboard-table th:nth-child(1),
                    .leaderboard-table td:nth-child(1) {
                        width: 10%;
                        text-align: center;
                    }

                    .leaderboard-table th:nth-child(2),
                    .leaderboard-table td:nth-child(2) {
                        width: 29%;
                    }

                    .leaderboard-table th:nth-child(3),
                    .leaderboard-table td:nth-child(3) {
                        width: 19%;
                        text-align: center;
                    }

                    .leaderboard-table th:nth-child(4),
                    .leaderboard-table td:nth-child(4) {
                        width: 19%;
                        text-align: center;
                    }

                    .leaderboard-table th:nth-child(5),
                    .leaderboard-table td:nth-child(5) {
                        width: 23%;
                    }

                    .leaderboard-rank {
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        min-width: 32px;
                        height: 32px;
                        font-size: 15px;
                        font-weight: 700;
                        color: #D8C8F2;
                    }

                    .leaderboard-member {
                        display: flex;
                        align-items: center;
                        gap: 11px;
                        min-width: 0;
                    }

                    .leaderboard-avatar {
                        width: 36px;
                        height: 36px;
                        flex-shrink: 0;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 11px;
                        background: rgba(184,160,232,0.16);
                        color: #D8C8F2;
                        font-size: 14px;
                        font-weight: 700;
                    }

                    .leaderboard-member-details {
                        display: flex;
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 5px;
                        min-width: 0;
                    }

                    .leaderboard-member-name {
                        color: #F0EAF7;
                        font-size: 13px;
                        font-weight: 600;
                        overflow-wrap: anywhere;
                    }

                    .leaderboard-you {
                        display: inline-block;
                        padding: 3px 7px;
                        border-radius: 5px;
                        background: rgba(168,216,203,0.13);
                        color: #A8D8CB;
                        font-size: 9px;
                        font-weight: 800;
                        letter-spacing: 0.7px;
                    }

                    .leaderboard-count {
                        color: #D8C8F2;
                        font-size: 19px;
                        font-weight: 700;
                    }

                    .leaderboard-goal {
                        color: #C9BDD9;
                        white-space: nowrap;
                    }

                    .leaderboard-progress {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        min-width: 0;
                    }

                    .leaderboard-progress-track {
                        height: 7px;
                        flex: 1;
                        min-width: 35px;
                        overflow: hidden;
                        border-radius: 20px;
                        background: rgba(255,255,255,0.09);
                    }

                    .leaderboard-progress-fill {
                        height: 100%;
                        border-radius: 20px;
                        background: linear-gradient(90deg, #B8A0E8, #A8D8CB);
                        transition: width 0.3s ease;
                    }

                    .leaderboard-progress span {
                        min-width: 35px;
                        color: #A8D8CB;
                        font-size: 12px;
                        font-weight: 700;
                        text-align: right;
                    }

                    .leaderboard-table .current-user-row {
                        background: rgba(184,160,232,0.075);
                    }

                    @media (max-width: 600px) {
                        .leaderboard-table {
                            min-width: 680px;
                        }
                    }
                `}
            </style>

            <div className="leaderboard-table-wrapper">
                <table className="leaderboard-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Member</th>
                            <th>Questions Solved</th>
                            <th>Weekly Goal</th>
                            <th>Progress</th>
                        </tr>
                    </thead>

                    <tbody>
                        {leaderboard.map((member) => {
                            const isCurrentUser =
                                member.userId?.toString() === currentUserId?.toString()

                            const progress = getProgress(
                                member.solvedCount,
                                member.weeklyGoal
                            )

                            return (
                                <tr
                                    key={member.userId}
                                    className={isCurrentUser ? 'current-user-row' : ''}
                                >
                                    <td>
                                        <span className="leaderboard-rank">
                                            {member.rank <= 3
                                                ? ['🥇', '🥈', '🥉'][member.rank - 1]
                                                : `#${member.rank}`}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="leaderboard-member">
                                            <div className="leaderboard-avatar">
                                                {(member.name || 'S')
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>

                                            <div className="leaderboard-member-details">
                                                <span className="leaderboard-member-name">
                                                    {member.name}
                                                </span>

                                                {isCurrentUser && (
                                                    <span className="leaderboard-you">
                                                        YOU
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </td>

                                    <td>
                                        <strong className="leaderboard-count">
                                            {member.solvedCount}
                                        </strong>
                                    </td>

                                    <td>
                                        <span className="leaderboard-goal">
                                            {member.weeklyGoal} questions
                                        </span>
                                    </td>

                                    <td>
                                        <div className="leaderboard-progress">
                                            <div className="leaderboard-progress-track">
                                                <div
                                                    className="leaderboard-progress-fill"
                                                    style={{ width: `${progress}%` }}
                                                />
                                            </div>

                                            <span>{progress}%</span>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </>
    )
}

export default LeaderboardTable
