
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
    const [needs, setNeeds] = useState([])
    const [targetCount, setTargetCount] = useState('5')
    const [editingTopic, setEditingTopic] = useState(null)

    const [prerequisiteSearch, setPrerequisiteSearch] = useState('')
    const [showPrerequisiteList, setShowPrerequisiteList] = useState(false)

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
        if (node.completed) {
            toast.error('Completed topics cannot be edited.')
            return
        }

        setEditingTopic(node.topic)
        setTopic(node.topic)

        setNeeds(
            Array.isArray(node.needs)
                ? node.needs
                : []
        )

        setTargetCount(String(node.targetCount || 5))
        setPrerequisiteSearch('')
        setShowPrerequisiteList(false)

        formRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        })
    }

    // Cancel editing.
    const handleCancelEdit = () => {
        setEditingTopic(null)
        setTopic('')
        setNeeds([])
        setTargetCount('5')
        setPrerequisiteSearch('')
        setShowPrerequisiteList(false)
    }

    // Select a prerequisite from existing backend topics.
    const selectPrerequisite = (selectedTopic) => {
        setNeeds(current => {
            const alreadySelected = current.some(
                item =>
                    item.toLowerCase() === selectedTopic.toLowerCase()
            )

            if (alreadySelected) {
                return current
            }

            return [...current, selectedTopic]
        })

        setPrerequisiteSearch('')
        setShowPrerequisiteList(false)
    }

    // Remove a selected prerequisite.
    const removePrerequisite = (selectedTopic) => {
        setNeeds(current =>
            current.filter(
                item =>
                    item.toLowerCase() !== selectedTopic.toLowerCase()
            )
        )
    }

    // Increase or decrease required questions.
    const changeTargetCount = (amount) => {
        setTargetCount(current => {
            const currentNumber = Number(current) || 1

            const nextNumber = Math.min(
                1000,
                Math.max(1, currentNumber + amount)
            )

            return String(nextNumber)
        })
    }

    // Save or update a topic.
    const handleSubmit = async (e) => {
        e.preventDefault()

        const cleanTopic = topic.trim()

        if (!cleanTopic) {
            toast.error('Please enter a topic name.')
            return
        }

        const count = Number(targetCount)

        if (!Number.isInteger(count) || count < 1 || count > 1000) {
            toast.error('Required questions must be between 1 and 1000.')
            return
        }

        // Prevent editing a completed topic.
        if (editingTopic) {
            const existingNode = nodes.find(
                node =>
                    node.topic.toLowerCase() === editingTopic.toLowerCase()
            )

            if (existingNode?.completed) {
                toast.error('Completed topics cannot be edited.')
                handleCancelEdit()
                return
            }
        }

        // Prevent a topic from depending on itself.
        const invalidPrerequisite = needs.some(
            item => item.toLowerCase() === cleanTopic.toLowerCase()
        )

        if (invalidPrerequisite) {
            toast.error('A topic cannot be its own prerequisite.')
            return
        }

        try {
            setSaving(true)

            await saveSkillNode(
                editingTopic || cleanTopic,
                cleanTopic,
                needs,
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

    // Get existing topics from the backend.
    // Exclude the current topic and the original topic being edited.
    const availablePrerequisites = nodes.filter(node => {
        const nodeTopic = node.topic.toLowerCase()
        const currentTopic = topic.trim().toLowerCase()
        const originalTopic = editingTopic?.toLowerCase()

        return (
            nodeTopic !== currentTopic &&
            nodeTopic !== originalTopic
        )
    })

    // Filter suggestions according to what the user types.
    const filteredPrerequisites = availablePrerequisites.filter(node => {
        const matchesSearch = node.topic
            .toLowerCase()
            .includes(prerequisiteSearch.trim().toLowerCase())

        const alreadySelected = needs.some(
            item => item.toLowerCase() === node.topic.toLowerCase()
        )

        return matchesSearch && !alreadySelected
    })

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

    const stepButtonStyle = {
        width: '42px',
        height: '42px',
        flexShrink: 0,
        borderRadius: '10px',
        border: '1px solid rgba(184,160,232,0.28)',
        background: 'rgba(184,160,232,0.13)',
        color: '#DCCCF7',
        fontSize: '21px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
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

                                {/* Topic name */}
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

                                {/* Required questions */}
                                <div>
                                    <label style={labelStyle}>
                                        Required Questions
                                    </label>

                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '9px',
                                        width: '100%',
                                        boxSizing: 'border-box',
                                        padding: '4px',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(184,160,232,0.3)',
                                        background: 'rgba(255,255,255,0.045)'
                                    }}>
                                        <button
                                            type="button"
                                            onClick={() => changeTargetCount(-1)}
                                            disabled={Number(targetCount) <= 1}
                                            aria-label="Decrease required questions"
                                            style={{
                                                ...stepButtonStyle,
                                                opacity: Number(targetCount) <= 1 ? 0.4 : 1,
                                                cursor: Number(targetCount) <= 1
                                                    ? 'not-allowed'
                                                    : 'pointer'
                                            }}
                                        >
                                            −
                                        </button>

                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            value={targetCount}
                                            onChange={e =>
                                                setTargetCount(
                                                    e.target.value
                                                        .replace(/\D/g, '')
                                                        .slice(0, 4)
                                                )
                                            }
                                            required
                                            aria-label="Required questions count"
                                            style={{
                                                flex: 1,
                                                minWidth: 0,
                                                height: '42px',
                                                padding: '0 5px',
                                                border: 'none',
                                                outline: 'none',
                                                background: 'transparent',
                                                color: '#F0EAF7',
                                                fontSize: '18px',
                                                fontWeight: '700',
                                                textAlign: 'center',
                                                appearance: 'none',
                                                WebkitAppearance: 'none',
                                                MozAppearance: 'textfield'
                                            }}
                                        />

                                        <button
                                            type="button"
                                            onClick={() => changeTargetCount(1)}
                                            disabled={Number(targetCount) >= 1000}
                                            aria-label="Increase required questions"
                                            style={{
                                                ...stepButtonStyle,
                                                opacity: Number(targetCount) >= 1000 ? 0.4 : 1,
                                                cursor: Number(targetCount) >= 1000
                                                    ? 'not-allowed'
                                                    : 'pointer'
                                            }}
                                        >
                                            +
                                        </button>
                                    </div>

                                    <p style={{
                                        color: '#A99CB8',
                                        fontSize: '11px',
                                        marginTop: '8px'
                                    }}>
                                        Choose between 1 and 1000 questions.
                                    </p>
                                </div>
                            </div>

                            {/* Searchable prerequisites */}
                            <div style={{ marginTop: '25px' }}>
                                <label style={labelStyle}>
                                    Topics to Complete First

                                    <span style={{
                                        color: '#A99CB8',
                                        fontWeight: '400',
                                        marginLeft: '6px'
                                    }}>
                                        (Optional)
                                    </span>
                                </label>

                                <p style={{
                                    color: '#A99CB8',
                                    fontSize: '12px',
                                    marginBottom: '12px',
                                    lineHeight: '1.5'
                                }}>
                                    Search and select existing topics that should
                                    be completed before this topic.
                                </p>

                                {/* Search input and dropdown */}
                                <div style={{
                                    position: 'relative',
                                    width: '100%'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        padding: '0 15px',
                                        height: '48px',
                                        borderRadius: '10px',
                                        border: showPrerequisiteList
                                            ? '1px solid #B8A0E8'
                                            : '1px solid rgba(184,160,232,0.25)',
                                        background: 'rgba(255,255,255,0.045)',
                                        boxSizing: 'border-box'
                                    }}>
                                        <span style={{
                                            color: '#B8A0E8',
                                            fontSize: '17px'
                                        }}>
                                            ⌕
                                        </span>

                                        <input
                                            type="text"
                                            value={prerequisiteSearch}
                                            onChange={e => {
                                                setPrerequisiteSearch(e.target.value)
                                                setShowPrerequisiteList(true)
                                            }}
                                            onFocus={() => setShowPrerequisiteList(true)}
                                            onKeyDown={e => {
                                                if (e.key === 'Escape') {
                                                    setShowPrerequisiteList(false)
                                                }
                                            }}
                                            placeholder="Search existing topics..."
                                            autoComplete="off"
                                            style={{
                                                flex: 1,
                                                minWidth: 0,
                                                height: '100%',
                                                border: 'none',
                                                outline: 'none',
                                                background: 'transparent',
                                                color: '#F0EAF7',
                                                fontSize: '14px'
                                            }}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPrerequisiteList(current => !current)
                                            }
                                            aria-label="Toggle prerequisite suggestions"
                                            style={{
                                                border: 'none',
                                                background: 'transparent',
                                                color: '#A99CB8',
                                                cursor: 'pointer',
                                                fontSize: '12px'
                                            }}
                                        >
                                            {showPrerequisiteList ? '▲' : '▼'}
                                        </button>
                                    </div>

                                    {/* Suggestions from backend data */}
                                    {showPrerequisiteList && (
                                        <div style={{
                                            position: 'absolute',
                                            top: 'calc(100% + 6px)',
                                            left: 0,
                                            right: 0,
                                            zIndex: 20,
                                            maxHeight: '220px',
                                            overflowY: 'auto',
                                            borderRadius: '12px',
                                            border: '1px solid rgba(184,160,232,0.3)',
                                            background: '#30283F',
                                            boxShadow: '0 12px 30px rgba(0,0,0,0.3)'
                                        }}>
                                            {filteredPrerequisites.length > 0 ? (
                                                filteredPrerequisites.map(node => (
                                                    <button
                                                        key={node._id}
                                                        type="button"
                                                        onClick={() =>
                                                            selectPrerequisite(node.topic)
                                                        }
                                                        style={{
                                                            width: '100%',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between',
                                                            padding: '13px 16px',
                                                            border: 'none',
                                                            borderBottom: '1px solid rgba(184,160,232,0.1)',
                                                            background: 'transparent',
                                                            color: '#F0EAF7',
                                                            textAlign: 'left',
                                                            fontSize: '13px',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        <span>{node.topic}</span>

                                                        <span style={{
                                                            color: '#A8D8CB',
                                                            fontWeight: '700'
                                                        }}>
                                                            + Select
                                                        </span>
                                                    </button>
                                                ))
                                            ) : (
                                                <p style={{
                                                    padding: '14px 16px',
                                                    margin: 0,
                                                    color: '#A99CB8',
                                                    fontSize: '12px'
                                                }}>
                                                    {availablePrerequisites.length === 0
                                                        ? 'No other saved topics available yet.'
                                                        : 'No matching topics found.'}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Selected prerequisite chips */}
                                {needs.length > 0 && (
                                    <div style={{ marginTop: '15px' }}>
                                        <p style={{
                                            color: '#D5C9E8',
                                            fontSize: '12px',
                                            fontWeight: '600',
                                            marginBottom: '10px'
                                        }}>
                                            Selected prerequisites ({needs.length})
                                        </p>

                                        <div style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '9px'
                                        }}>
                                            {needs.map(item => (
                                                <div
                                                    key={item}
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '9px',
                                                        padding: '8px 12px',
                                                        borderRadius: '20px',
                                                        background: 'rgba(168,216,203,0.12)',
                                                        border: '1px solid rgba(168,216,203,0.3)',
                                                        color: '#A8D8CB',
                                                        fontSize: '12px',
                                                        fontWeight: '600'
                                                    }}
                                                >
                                                    {item}

                                                    <button
                                                        type="button"
                                                        onClick={() => removePrerequisite(item)}
                                                        aria-label={`Remove ${item}`}
                                                        style={{
                                                            border: 'none',
                                                            background: 'transparent',
                                                            color: '#A8D8CB',
                                                            cursor: 'pointer',
                                                            fontSize: '15px',
                                                            padding: 0
                                                        }}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {needs.length === 0 && (
                                    <p style={{
                                        color: '#A99CB8',
                                        fontSize: '11px',
                                        marginTop: '10px'
                                    }}>
                                        No prerequisites selected. This topic can be a starting topic.
                                    </p>
                                )}
                            </div>

                            {/* Form buttons */}
                            <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '12px',
                                marginTop: '22px'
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

                                <button
                                    type="button"
                                    onClick={fetchSkillTree}
                                >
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
                                ✓ View Completed Topics ({completedNodes.length})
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
