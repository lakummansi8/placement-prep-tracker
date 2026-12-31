
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import { useAuth } from '../context/AuthContext'
import TourStepBox from './TourStepBox'

const tourSteps = [
    {
        title: 'Your Dashboard',
        description:
            'Welcome to your Placement Prep Tracker! Your dashboard gives you an overview of your preparation progress, solved questions, revision activity and placement journey.',
        path: '/'
    },
    {
        title: 'Manage Your Questions',
        description:
            'Add coding questions, organize them by topic and difficulty, use colour tags, and keep track of questions you need to revise.',
        path: '/questions'
    },
    {
        title: 'Explore Your Skill Tree',
        description:
            'Follow your learning path topic by topic. Complete the required questions to unlock the next topics and track your progress.',
        path: '/skill-tree'
    },
    {
        title: 'Practice for Interviews',
        description:
            'Prepare for placements using AI mock interviews, company preparation plans, aptitude practice and speaking practice.',
        path: '/ai-interview'
    }
]

const WelcomeTour = () => {
    const { isWelcomeTourOpen, completeWelcomeTour } = useAuth()

    const [currentStep, setCurrentStep] = useState(0)
    const [saving, setSaving] = useState(false)

    const navigate = useNavigate()
    const location = useLocation()

    if (!isWelcomeTourOpen) {
        return null
    }

    const saveTourStatus = async (message) => {
        if (saving) return

        setSaving(true)

        try {
            await completeWelcomeTour()
            setCurrentStep(0)
            toast.success(message)
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Could not save tour status. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    const skipTour = () => {
        saveTourStatus('Welcome tour skipped.')
    }

    const finishTour = () => {
        saveTourStatus('Welcome tour completed!')
    }

    const goToStep = (index) => {
        setCurrentStep(index)

        const targetPath = tourSteps[index].path

        if (location.pathname !== targetPath) {
            navigate(targetPath)
        }
    }

    const nextStep = () => {
        if (currentStep < tourSteps.length - 1) {
            goToStep(currentStep + 1)
        }
    }

    const previousStep = () => {
        if (currentStep > 0) {
            goToStep(currentStep - 1)
        }
    }

    const step = tourSteps[currentStep]

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            boxSizing: 'border-box',
            background: 'rgba(8,6,15,0.82)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '500px',
                maxHeight: '90vh',
                overflowY: 'auto'
            }}>
                <TourStepBox
                    step={currentStep + 1}
                    totalSteps={tourSteps.length}
                    title={step.title}
                    description={step.description}
                    onNext={nextStep}
                    onPrevious={previousStep}
                    onSkip={skipTour}
                    onFinish={finishTour}
                />

                <p style={{
                    color: '#D0C8DD',
                    fontSize: '12px',
                    textAlign: 'center',
                    marginTop: '14px'
                }}>
                    {saving
                        ? 'Saving your progress...'
                        : 'You can explore the pages while following this tour.'}
                </p>
            </div>
        </div>
    )
}

export default WelcomeTour
