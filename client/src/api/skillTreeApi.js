import API from './axios'

export const getSkillTree = async () => {
    const response = await API.get('/skill-tree')
    return response.data
}

export const saveSkillNode = async (
    originalTopic,
    topic,
    needs,
    targetCount
) => {
    const response = await API.put(
        `/skill-tree/${encodeURIComponent(originalTopic)}`,
        {
            topic,
            needs,
            targetCount
        }
    )

    return response.data
}