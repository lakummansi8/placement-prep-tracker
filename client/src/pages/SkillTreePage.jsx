
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import Navbar from '../components/Navbar'
import TreeLines from '../components/TreeLines'
import {
    getSkillTree,
    saveSkillNode
} from '../api/skillTreeApi'

function SkillTreePage() {
    const [nodes, setNodes] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    const [topic, setTopic] = useState('')
    const [needs, setNeeds] = useState('')
    const [targetCount, setTargetCount] = useState('5')
    const [editingTopic, setEditingTopic] = useState(null)

    const formRef = useRef(null)

    // Load skill tree data.
    const fetchSkillTree = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await getSkillTree()

            setNodes(
                Array.isArray(response.skillTree)
                    ? response.skillTree
                    : []
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load your skill tree.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchSkillTree()
    }, [])

    // Load topic details into the form.
    const handleEdit = (node) => {
        setEditingTopic(node.topic)
        setTopic(node.topic)

        setNeeds(
            Array.isArray(node.needs)
                ? node.needs.join(', ')
                : ''
        )

        setTargetCount(String(node.targetCount || 5))

        formRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        })
    }

    // Cancel editing.
    const handleCancelEdit = () => {
        setEditingTopic(null)
        setTopic('')
        setNeeds('')
        setTargetCount('5')
    }

    // Save or update a topic.
    const handleSubmit = async (e) => {
        e.preventDefault()

        const cleanTopic = topic.trim()

        if (!cleanTopic) {
            toast.error('Please enter a topic name.')
            return
        }

        const requiredTopics = needs
            .split(',')
            .map(item => item.trim())
            .filter(Boolean)

        const duplicateNeeds = requiredTopics.some(
            (item, index) =>
                requiredTopics.findIndex(
                    value => value.toLowerCase() === item.toLowerCase()
                ) !== index
        )

        if (duplicateNeeds) {
            toast.error('Duplicate topics are not allowed.')
            return
        }

        const count = Number(targetCount)

        if (!Number.isInteger(count) || count < 1 || count > 1000) {
            toast.error('Required questions must be between 1 and 1000.')
            return
        }

        try {
            setSaving(true)

            await saveSkillNode(
                editingTopic || cleanTopic,
                cleanTopic,
                requiredTopics,
                count
            )

            toast.success(
                editingTopic
                    ? 'Topic updated successfully!'
                    : 'Topic added successfully!'
            )

            handleCancelEdit()
            await fetchSkillTree()
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Failed to save the topic.'
            )
        } finally {
            setSaving(false)
        }
    }

    const completedNodes = nodes.filter(node => node.completed)
    const activeNodes = nodes.filter(node => !node.completed)

    const unlockedCount = nodes.filter(node => node.unlocked).length

    const inputStyle = {
        width: '100%',
        boxSizing: 'border-box',
        height: '48px',
        padding: '12px 15px',
        borderRadius: '10px',
        border: '1px solid rgba(184,160,232,0.25)',
        background: 'rgba(255,255,255,0.045)',
        color: '#F0EAF7',
        fontSize: '14px',
        outline: 'none'
    }

    const labelStyle = {
        display: 'block',
        marginBottom: '9px',
        color: '#D5C9E8',
        fontSize: '13px',
        fontWeight: '600'
    }

    const buttonStyle = {
        borderRadius: '9px',
        padding: '12px 21px',
        border: 'none',
        background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
        color: '#211B32',
        fontSize: '13px',
        fontWeight: '700',
        cursor: saving ? 'not-allowed' : 'pointer'
    }

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    width: '100%',
                    minWidth: 0,
                    boxSizing: 'border-box'
                }}>

                    {/* Page heading */}
                    <div style={{ marginBottom: '30px' }}>
                        <p className="dashboard-eyebrow">
                            LEARNING PROGRESS
                        </p>

                        <h1 style={{
                            fontSize: 'clamp(25px, 4vw, 32px)',
                            fontWeight: '700',
                            color: '#F0EAF7',
                            margin: '8px 0'
                        }}>
                            Skill Tree
                        </h1>

                        <p style={{
                            color: '#BDB0D0',
                            fontSize: '14px',
                            lineHeight: '1.6'
                        }}>
                            Build your learning path, track your progress
                            and unlock new topics.
                        </p>
                    </div>

                    {/* Statistics */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
                        gap: '16px',
                        marginBottom: '24px'
                    }}>
                        <div
                            className="aurora-stat-card"
                            style={{
                                minHeight: '125px',
                                '--card-accent': '#B8A0E8'
                            }}
                        >
                            <div className="stat-card-top">
                                <span className="stat-card-dot" />
                                <p>TOTAL TOPICS</p>
                            </div>
                            <h2>{nodes.length}</h2>
                            <p className="stat-description">
                                Topics in your tree
                            </p>
                        </div>

                        <div
                            className="aurora-stat-card"
                            style={{
                                minHeight: '125px',
                                '--card-accent': '#A8D8CB'
                            }}
                        >
                            <div className="stat-card-top">
                                <span className="stat-card-dot" />
                                <p>UNLOCKED</p>
                            </div>
                            <h2>{unlockedCount}</h2>
                            <p className="stat-description">
                                Available topics
                            </p>
                        </div>

                        <div
                            className="aurora-stat-card"
                            style={{
                                minHeight: '125px',
                                '--card-accent': '#D5A5CB'
                            }}
                        >
                            <div className="stat-card-top">
                                <span className="stat-card-dot" />
                                <p>COMPLETED</p>
                            </div>
                            <h2>{completedNodes.length}</h2>
                            <p className="stat-description">
                                Goals achieved
                            </p>
                        </div>
                    </div>

                    {/* Add and edit form */}
                    <section
                        ref={formRef}
                        className="aurora-panel"
                        style={{ marginBottom: '25px' }}
                    >
                        <p className="dashboard-eyebrow">
                            BUILD YOUR LEARNING PATH
                        </p>

                        <h2 style={{
                            color: '#F0EAF7',
                            fontSize: '20px',
                            margin: '8px 0 22px'
                        }}>
                            {editingTopic ? 'Edit Topic' : 'Add New Topic'}
                        </h2>

                        <form onSubmit={handleSubmit}>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                                gap: '20px'
                            }}>
                                <div>
                                    <label style={labelStyle}>
                                        Topic Name
                                    </label>

                                    <input
                                        style={inputStyle}
                                        value={topic}
                                        onChange={e => setTopic(e.target.value)}
                                        placeholder="e.g. Arrays"
                                        maxLength={100}
                                        required
                                    />

                                    {editingTopic && (
                                        <p style={{
                                            color: '#A99CB8',
                                            fontSize: '11px',
                                            marginTop: '7px'
                                        }}>
                                            You can change the topic name while editing.
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label style={labelStyle}>
                                        Required Questions
                                    </label>

                                    <input
                                        style={inputStyle}
                                        type="number"
                                        min="1"
                                        max="1000"
                                        step="1"
                                        value={targetCount}
                                        onChange={e => setTargetCount(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div style={{ marginTop: '20px' }}>
                                <label style={labelStyle}>
                                    Topics to Complete First
                                </label>

                                <input
                                    style={inputStyle}
                                    value={needs}
                                    onChange={e => setNeeds(e.target.value)}
                                    placeholder="e.g. Arrays, Strings"
                                />

                                <p style={{
                                    color: '#A99CB8',
                                    fontSize: '12px',
                                    marginTop: '8px',
                                    lineHeight: '1.5'
                                }}>
                                    Enter existing topic names separated by commas.
                                    Leave empty if this is a starting topic.
                                </p>
                            </div>

                            <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '12px',
                                marginTop: '20px'
                            }}>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    style={buttonStyle}
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editingTopic
                                            ? 'Update Topic'
                                            : '+ Save Topic'}
                                </button>

                                {editingTopic && (
                                    <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        disabled={saving}
                                        style={{
                                            ...buttonStyle,
                                            background: 'rgba(255,255,255,0.08)',
                                            border: '1px solid rgba(255,255,255,0.15)',
                                            color: '#E5DDF0'
                                        }}
                                    >
                                        Cancel Edit
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* Active learning topics */}
                    <section
                        className="aurora-panel"
                        style={{
                            marginBottom: '24px',
                            minWidth: 0
                        }}
                    >
                        <div style={{ marginBottom: '22px' }}>
                            <p className="dashboard-eyebrow">
                                YOUR PROGRESS
                            </p>

                            <h2 style={{
                                color: '#F0EAF7',
                                margin: '8px 0 0',
                                fontSize: '20px'
                            }}>
                                Learning Journey
                            </h2>
                        </div>

                        {loading && (
                            <p
                                className="aurora-loading"
                                style={{
                                    minHeight: '120px',
                                    background: 'transparent'
                                }}
                            >
                                Loading your skill tree...
                            </p>
                        )}

                        {!loading && error && (
                            <div className="dashboard-error">
                                <span>{error}</span>
                                <button type="button" onClick={fetchSkillTree}>
                                    Try Again
                                </button>
                            </div>
                        )}

                        {!loading && !error && activeNodes.length === 0 && (
                            <div className="empty-state">
                                <h3>All topics completed!</h3>
                                <p>
                                    Your completed topics are available below.
                                </p>
                            </div>
                        )}

                        {!loading && !error && activeNodes.length > 0 && (
                            <TreeLines
                                nodes={activeNodes}
                                allNodes={nodes}
                                onEdit={handleEdit}
                            />
                        )}
                    </section>

                    {/* Completed topics */}
                    {!loading && !error && completedNodes.length > 0 && (
                        <details
                            className="aurora-panel"
                            style={{ marginBottom: '25px' }}
                        >
                            <summary style={{
                                cursor: 'pointer',
                                color: '#A8D8CB',
                                fontSize: '16px',
                                fontWeight: '700',
                                padding: '5px'
                            }}>
                                View Completed Topics ({completedNodes.length})
                            </summary>

                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px',
                                marginTop: '22px',
                                width: '100%',
                                minWidth: 0
                            }}>
                                {completedNodes.map(node => (
                                    <TreeLines
                                        key={node._id}
                                        nodes={[node]}
                                        allNodes={nodes}
                                        onEdit={handleEdit}
                                    />
                                ))}
                            </div>
                        </details>
                    )}
                </div>
            </main>
        </div>
    )
}

export default SkillTreePage
