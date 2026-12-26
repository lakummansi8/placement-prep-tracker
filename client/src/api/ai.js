
import API from './axios'

export const generateFirstQuestion = (data) =>
    API.post('/ai/mock-interview/first-question', data)

export const generateMockInterview = (data) =>
    API.post('/ai/mock-interview', data)

export const saveMockInterview = (data) =>
    API.post('/ai/mock-interview/save', data)

export const getSavedMockInterview = () =>
    API.get('/ai/mock-interview/saved')

export const generateQuestionHint = (data) =>
    API.post('/ai/question-hint', data)

export const generateCompanyPlan = (data) =>
    API.post('/ai/company-plan', data)

export const saveCompanyPlan = (data) =>
    API.post('/ai/company-plan/save', data)

export const getSavedCompanyPlan = (companyId) =>
    API.get('/ai/company-plan/saved', {
        params: { companyId }
    })
