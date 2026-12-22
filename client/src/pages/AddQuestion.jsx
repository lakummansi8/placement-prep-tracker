
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import API from '../api/axios'

import Navbar from '../components/Navbar'
import QuestionForm from '../components/QuestionForm'

const AddQuestion = () => {

    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        title: '',
        link: '',
        topic: '',
        difficulty: '',
        notes: ''
    })

    const [loading, setLoading] = useState(false)

    const [error, setError] = useState('')

    const handleChange = (e) => {

        const { name, value } = e.target

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }))

    }

    const handleSubmit = async (e) => {

        e.preventDefault()

        setError('')

        if (
            !formData.title.trim() ||
            !formData.link.trim() ||
            !formData.topic.trim() ||
            !formData.difficulty
        ) {
            setError('Please fill in all required fields.')
            return
        }

        setLoading(true)

        try {

            await API.post('/questions', {
                title: formData.title.trim(),
                link: formData.link.trim(),
                topic: formData.topic.trim(),
                difficulty: formData.difficulty,
                notes: formData.notes.trim()
            })

            navigate('/questions')

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Unable to save the question. Please try again.'
            )

        } finally {

            setLoading(false)

        }
    }

    return (

        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #211B32, #30283F, #453650)',
            color: '#F1ECF8',
            fontFamily: 'Arial, sans-serif'
        }}>

            <Navbar />

            <main style={{
                maxWidth: '850px',
                margin: '0 auto',
                padding: '110px 5% 45px',
                boxSizing: 'border-box'
            }}>

                {/* Page Heading */}
                <div style={{
                    marginBottom: '28px'
                }}>

                    <h1 style={{
                        fontSize: '32px',
                        fontWeight: '700',
                        color: '#F1ECF8',
                        margin: '0 0 10px'
                    }}>
                        Add New Question
                    </h1>

                    <p style={{
                        color: '#C5B9D0',
                        fontSize: '15px',
                        lineHeight: '1.6',
                        margin: 0
                    }}>
                        Save a coding question you have solved and keep
                        track of your placement preparation.
                    </p>

                </div>

                {/* Form Card */}
                <div style={{
                    background: 'rgba(48,40,63,0.82)',
                    border: '1px solid rgba(184,160,232,0.2)',
                    borderRadius: '18px',
                    padding: 'clamp(20px, 4vw, 32px)',
                    boxShadow: '0 12px 35px rgba(0,0,0,0.15)'
                }}>

                    <QuestionForm
                        formData={formData}
                        onChange={handleChange}
                        onSubmit={handleSubmit}
                        loading={loading}
                        error={error}
                    />

                </div>

                {/* Helper Text */}
                <p style={{
                    color: '#AFA4BE',
                    fontSize: '13px',
                    textAlign: 'center',
                    marginTop: '20px'
                }}>
                    Questions you save here will appear in My Questions.
                </p>

            </main>

        </div>
    )
}

export default AddQuestion
