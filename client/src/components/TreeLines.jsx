
import SkillNodeCard from './SkillNodeCard'

const TreeLines = ({ nodes, onEdit, allNodes }) => {
    if (!nodes || nodes.length === 0) {
        return null
    }

    // Use all topics to calculate levels, including completed topics.
    const topicsForLevels = allNodes || nodes

    const getLevel = (node, visited = []) => {
        if (!node.needs || node.needs.length === 0) {
            return 0
        }

        if (visited.includes(node.topic.toLowerCase())) {
            return 0
        }

        const nextVisited = [...visited, node.topic.toLowerCase()]

        const parentLevels = node.needs.map(requiredTopic => {
            const parent = topicsForLevels.find(
                item =>
                    item.topic.toLowerCase() === requiredTopic.toLowerCase()
            )

            return parent
                ? getLevel(parent, nextVisited) + 1
                : 0
        })

        return Math.max(...parentLevels)
    }

    // Group visible topics by learning level.
    const levels = {}

    nodes.forEach(node => {
        const level = getLevel(node)

        if (!levels[level]) {
            levels[level] = []
        }

        levels[level].push(node)
    })

    const sortedLevels = Object.keys(levels).sort(
        (a, b) => Number(a) - Number(b)
    )

    return (
        <div style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
        }}>
            {sortedLevels.map((level, index) => (
                <div key={level} style={{ width: '100%' }}>

                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        marginBottom: '20px'
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            padding: '9px 15px',
                            borderRadius: '12px',
                            background: 'rgba(184,160,232,0.12)',
                            border: '1px solid rgba(184,160,232,0.25)',
                            color: '#D5C0F5'
                        }}>
                            <span style={{
                                fontSize: '13px',
                                fontWeight: '800'
                            }}>
                                {String(Number(level) + 1).padStart(2, '0')}
                            </span>

                            <span style={{
                                fontSize: '11px',
                                fontWeight: '700',
                                letterSpacing: '1px'
                            }}>
                                LEARNING LEVEL
                            </span>
                        </div>

                        <div style={{
                            height: '1px',
                            flex: 1,
                            background: 'linear-gradient(90deg, rgba(184,160,232,0.35), transparent)'
                        }} />

                        <span style={{
                            color: '#A99CB8',
                            fontSize: '12px',
                            whiteSpace: 'nowrap'
                        }}>
                            {levels[level].length}{' '}
                            {levels[level].length === 1 ? 'topic' : 'topics'}
                        </span>
                    </div>

                    {/* Full-width topic cards */}
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '18px',
                        width: '100%'
                    }}>
                        {levels[level].map(node => (
                            <div
                                key={node._id}
                                style={{
                                    width: '100%',
                                    minWidth: 0
                                }}
                            >
                                <SkillNodeCard
                                    node={node}
                                    onEdit={onEdit}
                                />
                            </div>
                        ))}
                    </div>

                    {index !== sortedLevels.length - 1 && (
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            margin: '24px 0 16px'
                        }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 16px',
                                borderRadius: '30px',
                                background: 'rgba(184,160,232,0.08)',
                                border: '1px solid rgba(184,160,232,0.18)'
                            }}>
                                <span style={{
                                    color: '#CBB8F2',
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    letterSpacing: '0.7px'
                                }}>
                                    NEXT LEVEL ↓
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    )
}

export default TreeLines
