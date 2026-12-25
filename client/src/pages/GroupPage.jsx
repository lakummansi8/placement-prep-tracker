
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import LeaderboardTable from '../components/LeaderboardTable'
import { useAuth } from '../context/AuthContext'

function GroupPage() {
    const { user } = useAuth()

    const [groups, setGroups] = useState([])
    const [selectedGroupId, setSelectedGroupId] = useState('')

    const [groupName, setGroupName] = useState('')
    const [weeklyGoal, setWeeklyGoal] = useState(20)
    const [joinCode, setJoinCode] = useState('')

    const [leaderboard, setLeaderboard] = useState([])
    const [selectedGroup, setSelectedGroup] = useState(null)

    const [loading, setLoading] = useState(true)
    const [leaderboardLoading, setLeaderboardLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [leaving, setLeaving] = useState(false)
    const [error, setError] = useState('')

    const [showCreateForm, setShowCreateForm] = useState(false)
    const [showJoinForm, setShowJoinForm] = useState(false)

    // Fetch all groups of logged-in user
    const fetchGroups = async (preferredId = '') => {
        try {
            setLoading(true)
            setError('')

            const response = await API.get('/groups')
            const userGroups = response.data.groups || []

            setGroups(userGroups)

            if (preferredId) {
                setSelectedGroupId(preferredId)
            } else if (userGroups.length > 0) {
                setSelectedGroupId(currentId => {
                    const stillExists = userGroups.some(
                        group => group._id === currentId
                    )

                    return stillExists ? currentId : userGroups[0]._id
                })
            } else {
                setSelectedGroupId('')
                setSelectedGroup(null)
                setLeaderboard([])
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load your study groups.'
            )
        } finally {
            setLoading(false)
        }
    }

    // Fetch group leaderboard
    const fetchLeaderboard = async (groupId) => {
        if (!groupId) return

        try {
            setLeaderboardLoading(true)
            setError('')

            const response = await API.get(
                `/groups/${groupId}/leaderboard`
            )

            setLeaderboard(response.data.leaderboard || [])
            setSelectedGroup(response.data.group)

        } catch (err) {
            setLeaderboard([])
            setSelectedGroup(null)

            setError(
                err.response?.data?.message ||
                'Failed to load leaderboard.'
            )
        } finally {
            setLeaderboardLoading(false)
        }
    }

    useEffect(() => {
        fetchGroups()
    }, [])

    useEffect(() => {
        if (selectedGroupId) {
            fetchLeaderboard(selectedGroupId)
        }
    }, [selectedGroupId])

    // Create a new group
    const handleCreateGroup = async (e) => {
        e.preventDefault()

        if (groupName.trim().length < 3) {
            toast.error('Group name must have at least 3 characters.')
            return
        }

        if (!Number.isInteger(Number(weeklyGoal)) || Number(weeklyGoal) < 1) {
            toast.error('Enter a valid weekly goal.')
            return
        }

        try {
            setSaving(true)

            const response = await API.post('/groups', {
                name: groupName.trim(),
                weeklyGoal: Number(weeklyGoal)
            })

            const newGroup = response.data.group

            toast.success('Study group created successfully!')

            setGroupName('')
            setWeeklyGoal(20)
            setShowCreateForm(false)

            await fetchGroups(newGroup._id)

        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Failed to create study group.'
            )
        } finally {
            setSaving(false)
        }
    }

    // Join an existing group
    const handleJoinGroup = async (e) => {
        e.preventDefault()

        if (!joinCode.trim()) {
            toast.error('Please enter a group code.')
            return
        }

        try {
            setSaving(true)

            const response = await API.post('/groups/join', {
                code: joinCode.trim().toUpperCase()
            })

            const joinedGroup = response.data.group

            toast.success('Joined study group successfully!')

            setJoinCode('')
            setShowJoinForm(false)

            await fetchGroups(joinedGroup._id)

        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Failed to join study group.'
            )
        } finally {
            setSaving(false)
        }
    }

    // Leave selected group
    const handleLeaveGroup = async () => {
        if (!activeGroup || leaving) return

        const confirmed = window.confirm(
            `Are you sure you want to leave "${activeGroup.name}"?`
        )

        if (!confirmed) return

        try {
            setLeaving(true)

            await API.delete(`/groups/${activeGroup._id}/leave`)

            toast.success('You left the study group successfully!')

            setSelectedGroup(null)
            setLeaderboard([])

            await fetchGroups()

        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Failed to leave study group.'
            )
        } finally {
            setLeaving(false)
        }
    }

    // Copy invitation code
    const handleCopyCode = async () => {
        if (!selectedGroup?.id) return

        const group = groups.find(
            item => item._id === selectedGroup.id
        )

        if (!group?.code) return

        try {
            await navigator.clipboard.writeText(group.code)
            toast.success('Group code copied!')
        } catch {
            toast.error('Unable to copy group code.')
        }
    }

    // Format weekly date
    const formatDate = (date) => {
        if (!date) return ''

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }

    const inputStyle = {
        width: '100%',
        padding: '12px 14px',
        borderRadius: '10px',
        border: '1px solid rgba(184,160,232,0.25)',
        background: 'rgba(255,255,255,0.045)',
        color: '#F0EAF7',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box'
    }

    const labelStyle = {
        display: 'block',
        marginBottom: '8px',
        color: '#D5C9E8',
        fontSize: '13px',
        fontWeight: '600'
    }

    const buttonStyle = {
        borderRadius: '9px',
        padding: '10px 16px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
    }

    const currentUserId = user?._id || user?.id

    const activeGroup = groups.find(
        group => group._id === selectedGroupId
    )

    const currentUserEntry = leaderboard.find(
        member => member.userId?.toString() === currentUserId?.toString()
    )

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div style={{ maxWidth: '1080px', margin: '0 auto' }}>

                    {/* Page Heading */}
                    <div style={{ marginBottom: '30px' }}>
                        <p className="dashboard-eyebrow">
                            COLLABORATIVE LEARNING
                        </p>

                        <h1 style={{
                            fontSize: '32px',
                            fontWeight: '700',
                            color: '#F0EAF7',
                            margin: '8px 0',
                            letterSpacing: '-0.8px'
                        }}>
                            Study Groups
                        </h1>

                        <p style={{
                            color: '#BDB0D0',
                            fontSize: '14px',
                            margin: 0
                        }}>
                            Study together, achieve weekly goals, and compete
                            with your friends.
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        flexWrap: 'wrap',
                        gap: '12px',
                        marginBottom: '24px'
                    }}>
                        <button
                            onClick={() => {
                                setShowCreateForm(!showCreateForm)
                                setShowJoinForm(false)
                            }}
                            style={{
                                ...buttonStyle,
                                border: 'none',
                                background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                                color: '#211B32'
                            }}
                        >
                            {showCreateForm ? '✕ Close' : '+ Create Group'}
                        </button>

                        <button
                            onClick={() => {
                                setShowJoinForm(!showJoinForm)
                                setShowCreateForm(false)
                            }}
                            style={{
                                ...buttonStyle,
                                border: '1px solid rgba(184,160,232,0.3)',
                                background: 'rgba(184,160,232,0.1)',
                                color: '#D8C8F2'
                            }}
                        >
                            {showJoinForm ? '✕ Close' : '↗ Join Group'}
                        </button>
                    </div>

                    {/* Create Group Form */}
                    {showCreateForm && (
                        <section
                            className="aurora-panel"
                            style={{
                                padding: '25px',
                                marginBottom: '22px',
                                borderRadius: '16px'
                            }}
                        >
                            <p className="dashboard-eyebrow">
                                START A COMMUNITY
                            </p>

                            <h2 style={{
                                color: '#F0EAF7',
                                marginBottom: '22px'
                            }}>
                                Create Your Study Group
                            </h2>

                            <form onSubmit={handleCreateGroup}>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                    gap: '18px'
                                }}>
                                    <div>
                                        <label style={labelStyle}>
                                            Group Name
                                        </label>

                                        <input
                                            style={inputStyle}
                                            type="text"
                                            placeholder="e.g. BCA Placement Warriors"
                                            value={groupName}
                                            onChange={(e) => setGroupName(e.target.value)}
                                            minLength={3}
                                            maxLength={50}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label style={labelStyle}>
                                            Weekly Question Goal
                                        </label>

                                        <input
                                            style={inputStyle}
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={weeklyGoal}
                                            onChange={(e) => setWeeklyGoal(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <p style={{
                                    color: '#A99CB8',
                                    fontSize: '12px',
                                    marginTop: '12px'
                                }}>
                                    Every member will have the same weekly
                                    question target.
                                </p>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    style={{
                                        ...buttonStyle,
                                        marginTop: '18px',
                                        border: 'none',
                                        background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                                        color: '#211B32',
                                        opacity: saving ? 0.6 : 1
                                    }}
                                >
                                    {saving ? 'Creating...' : 'Create Study Group'}
                                </button>
                            </form>
                        </section>
                    )}

                    {/* Join Group Form */}
                    {showJoinForm && (
                        <section
                            className="aurora-panel"
                            style={{
                                padding: '25px',
                                marginBottom: '22px',
                                borderRadius: '16px'
                            }}
                        >
                            <p className="dashboard-eyebrow">
                                JOIN YOUR FRIENDS
                            </p>

                            <h2 style={{
                                color: '#F0EAF7',
                                marginBottom: '20px'
                            }}>
                                Join an Existing Group
                            </h2>

                            <form onSubmit={handleJoinGroup}>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'minmax(0, 1fr) auto',
                                    gap: '12px',
                                    alignItems: 'end'
                                }}>
                                    <div>
                                        <label style={labelStyle}>
                                            Invitation Code
                                        </label>

                                        <input
                                            style={inputStyle}
                                            type="text"
                                            placeholder="Enter 6-character group code"
                                            value={joinCode}
                                            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                                            maxLength={6}
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        style={{
                                            ...buttonStyle,
                                            border: 'none',
                                            background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                                            color: '#211B32',
                                            opacity: saving ? 0.6 : 1
                                        }}
                                    >
                                        {saving ? 'Joining...' : 'Join Group'}
                                    </button>
                                </div>
                            </form>
                        </section>
                    )}

                    {/* Loading Groups */}
                    {loading && (
                        <section
                            className="aurora-panel"
                            style={{
                                padding: '30px',
                                textAlign: 'center',
                                borderRadius: '16px'
                            }}
                        >
                            <p className="aurora-loading">
                                Loading your study groups...
                            </p>
                        </section>
                    )}

                    {/* Error */}
                    {!loading && error && !selectedGroup && (
                        <section
                            className="aurora-panel"
                            style={{
                                padding: '22px',
                                borderRadius: '16px',
                                marginBottom: '22px'
                            }}
                        >
                            <p className="dashboard-error">
                                {error}
                            </p>

                            <button
                                onClick={() => fetchGroups()}
                                style={{
                                    ...buttonStyle,
                                    marginTop: '10px',
                                    border: '1px solid rgba(184,160,232,0.3)',
                                    background: 'transparent',
                                    color: '#D8C8F2'
                                }}
                            >
                                Try Again
                            </button>
                        </section>
                    )}

                    {/* Empty Groups */}
                    {!loading && !error && groups.length === 0 && (
                        <section
                            className="aurora-panel"
                            style={{
                                padding: '45px 25px',
                                textAlign: 'center',
                                borderRadius: '16px'
                            }}
                        >
                            <div style={{
                                fontSize: '42px',
                                marginBottom: '12px'
                            }}>
                                ♧
                            </div>

                            <h2 style={{
                                color: '#F0EAF7',
                                margin: '0 0 10px'
                            }}>
                                No Study Groups Yet
                            </h2>

                            <p style={{
                                color: '#BDB0D0',
                                fontSize: '14px',
                                maxWidth: '430px',
                                margin: '0 auto',
                                lineHeight: 1.7
                            }}>
                                Create your own study group or join your
                                friend's group using an invitation code.
                                Start learning together!
                            </p>
                        </section>
                    )}

                    {/* My Groups */}
                    {!loading && groups.length > 0 && (
                        <>
                            <section
                                className="aurora-panel"
                                style={{
                                    padding: '25px',
                                    borderRadius: '16px',
                                    marginBottom: '22px'
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: '12px',
                                    marginBottom: '20px'
                                }}>
                                    <div>
                                        <p className="dashboard-eyebrow">
                                            YOUR COMMUNITIES
                                        </p>

                                        <h2 style={{
                                            color: '#F0EAF7',
                                            margin: '7px 0 0'
                                        }}>
                                            My Study Groups
                                        </h2>
                                    </div>

                                    <span style={{
                                        color: '#B8A0E8',
                                        fontSize: '13px'
                                    }}>
                                        {groups.length} Groups
                                    </span>
                                </div>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                    gap: '14px'
                                }}>
                                    {groups.map(group => {
                                        const active = selectedGroupId === group._id

                                        return (
                                            <button
                                                key={group._id}
                                                onClick={() => setSelectedGroupId(group._id)}
                                                style={{
                                                    textAlign: 'left',
                                                    padding: '18px',
                                                    borderRadius: '13px',
                                                    border: active
                                                        ? '1px solid #B8A0E8'
                                                        : '1px solid rgba(184,160,232,0.18)',
                                                    background: active
                                                        ? 'rgba(184,160,232,0.13)'
                                                        : 'rgba(255,255,255,0.035)',
                                                    cursor: 'pointer',
                                                    color: '#F0EAF7'
                                                }}
                                            >
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    gap: '8px'
                                                }}>
                                                    <span style={{
                                                        fontSize: '16px',
                                                        fontWeight: '700'
                                                    }}>
                                                        {group.name}
                                                    </span>

                                                    {active && (
                                                        <span style={{
                                                            color: '#A8D8CB',
                                                            fontSize: '11px',
                                                            fontWeight: '700'
                                                        }}>
                                                            SELECTED
                                                        </span>
                                                    )}
                                                </div>

                                                <p style={{
                                                    color: '#BDB0D0',
                                                    fontSize: '12px',
                                                    margin: '12px 0 0'
                                                }}>
                                                    {group.members?.length || 0} Members
                                                </p>

                                                <p style={{
                                                    color: '#B8A0E8',
                                                    fontSize: '12px',
                                                    margin: '6px 0 0'
                                                }}>
                                                    Weekly goal: {group.weeklyGoal} questions
                                                </p>
                                            </button>
                                        )
                                    })}
                                </div>
                            </section>

                            {/* Selected Group */}
                            <section
                                className="aurora-panel"
                                style={{
                                    padding: '25px',
                                    borderRadius: '16px'
                                }}
                            >
                                {activeGroup && (
                                    <>
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            flexWrap: 'wrap',
                                            gap: '18px',
                                            marginBottom: '25px'
                                        }}>
                                            <div>
                                                <p className="dashboard-eyebrow">
                                                    GROUP LEADERBOARD
                                                </p>

                                                <h2 style={{
                                                    color: '#F0EAF7',
                                                    margin: '7px 0'
                                                }}>
                                                    {selectedGroup?.name || activeGroup.name}
                                                </h2>

                                                <p style={{
                                                    color: '#BDB0D0',
                                                    fontSize: '13px',
                                                    margin: 0
                                                }}>
                                                    Weekly target: {selectedGroup?.weeklyGoal || activeGroup.weeklyGoal} questions per member
                                                </p>
                                            </div>

                                            <div style={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                gap: '10px'
                                            }}>
                                                <button
                                                    onClick={handleCopyCode}
                                                    style={{
                                                        ...buttonStyle,
                                                        border: '1px solid rgba(184,160,232,0.3)',
                                                        background: 'rgba(184,160,232,0.1)',
                                                        color: '#D8C8F2'
                                                    }}
                                                >
                                                    Copy Invite Code ↗
                                                </button>

                                                <button
                                                    onClick={handleLeaveGroup}
                                                    disabled={leaving}
                                                    style={{
                                                        ...buttonStyle,
                                                        border: '1px solid rgba(239,110,130,0.4)',
                                                        background: 'rgba(239,110,130,0.10)',
                                                        color: '#F2A5B2',
                                                        opacity: leaving ? 0.6 : 1,
                                                        cursor: leaving ? 'not-allowed' : 'pointer'
                                                    }}
                                                >
                                                    {leaving ? 'Leaving...' : 'Leave Group'}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Invitation Code */}
                                        <div style={{
                                            padding: '16px 18px',
                                            borderRadius: '12px',
                                            background: 'rgba(184,160,232,0.07)',
                                            border: '1px solid rgba(184,160,232,0.16)',
                                            marginBottom: '22px'
                                        }}>
                                            <p style={{
                                                color: '#BDB0D0',
                                                fontSize: '12px',
                                                margin: '0 0 7px'
                                            }}>
                                                SHARE THIS CODE WITH YOUR FRIENDS
                                            </p>

                                            <strong style={{
                                                color: '#D8C8F2',
                                                fontSize: '23px',
                                                letterSpacing: '4px'
                                            }}>
                                                {activeGroup.code}
                                            </strong>
                                        </div>

                                        {/* Weekly Summary */}
                                        {!leaderboardLoading && currentUserEntry && (
                                            <div style={{
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                                gap: '14px',
                                                marginBottom: '24px'
                                            }}>
                                                <div style={{
                                                    padding: '18px',
                                                    borderRadius: '13px',
                                                    background: 'rgba(184,160,232,0.09)',
                                                    border: '1px solid rgba(184,160,232,0.15)'
                                                }}>
                                                    <p style={{
                                                        color: '#BDB0D0',
                                                        fontSize: '12px',
                                                        margin: 0
                                                    }}>
                                                        YOUR QUESTIONS
                                                    </p>

                                                    <h2 style={{
                                                        color: '#D8C8F2',
                                                        fontSize: '28px',
                                                        margin: '8px 0 0'
                                                    }}>
                                                        {currentUserEntry.solvedCount}
                                                    </h2>
                                                </div>

                                                <div style={{
                                                    padding: '18px',
                                                    borderRadius: '13px',
                                                    background: 'rgba(168,216,203,0.07)',
                                                    border: '1px solid rgba(168,216,203,0.15)'
                                                }}>
                                                    <p style={{
                                                        color: '#BDB0D0',
                                                        fontSize: '12px',
                                                        margin: 0
                                                    }}>
                                                        WEEKLY GOAL
                                                    </p>

                                                    <h2 style={{
                                                        color: '#A8D8CB',
                                                        fontSize: '28px',
                                                        margin: '8px 0 0'
                                                    }}>
                                                        {currentUserEntry.weeklyGoal}
                                                    </h2>
                                                </div>

                                                <div style={{
                                                    padding: '18px',
                                                    borderRadius: '13px',
                                                    background: 'rgba(213,165,203,0.07)',
                                                    border: '1px solid rgba(213,165,203,0.15)'
                                                }}>
                                                    <p style={{
                                                        color: '#BDB0D0',
                                                        fontSize: '12px',
                                                        margin: 0
                                                    }}>
                                                        YOUR RANK
                                                    </p>

                                                    <h2 style={{
                                                        color: '#D5A5CB',
                                                        fontSize: '28px',
                                                        margin: '8px 0 0'
                                                    }}>
                                                        #{currentUserEntry.rank}
                                                    </h2>
                                                </div>
                                            </div>
                                        )}

                                        {/* Leaderboard */}
                                        <div style={{ marginTop: '10px' }}>
                                            <h3 style={{
                                                color: '#F0EAF7',
                                                marginBottom: '18px'
                                            }}>
                                                Weekly Rankings
                                            </h3>

                                            {leaderboardLoading && (
                                                <p className="aurora-loading">
                                                    Loading leaderboard...
                                                </p>
                                            )}

                                            {!leaderboardLoading && error && (
                                                <p className="dashboard-error">
                                                    {error}
                                                </p>
                                            )}

                                            {!leaderboardLoading && !error && (
                                                <LeaderboardTable
                                                    leaderboard={leaderboard}
                                                    currentUserId={currentUserId}
                                                />
                                            )}
                                        </div>

                                        <p style={{
                                            color: '#A99CB8',
                                            fontSize: '11px',
                                            marginTop: '22px'
                                        }}>
                                            Weekly progress resets every Monday
                                            at 12:00 AM IST.
                                        </p>
                                    </>
                                )}

                                {!activeGroup && (
                                    <p className="aurora-loading">
                                        Select a group to view its leaderboard.
                                    </p>
                                )}
                            </section>
                        </>
                    )}

                </div>
            </main>
        </div>
    )
}

export default GroupPage
