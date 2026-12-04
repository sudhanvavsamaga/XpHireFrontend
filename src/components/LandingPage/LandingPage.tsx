import './LandingPage.css'
import JobCard from '../JobCard/JobCard.tsx'
import { useEffect, useState } from 'react'

interface JobSummary {
    jobId: string;
    jobName: string;
    jobLogo: string | null;
    minExperienceYears: number | null;
    maxExperienceYears: number | null;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

function formatExperience(min: number | null, max: number | null): string {
    if (min === null && max === null) return 'Not specified'
    if (min === null) return `Up to ${max} years`
    if (max === null) return `${min}+ years`
    return `${min}–${max} years`
}

function LandingPage() {
    const [jobs, setJobs] = useState<JobSummary[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const controller = new AbortController()

        fetch(`${apiBaseUrl}/jobs`, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error('Unable to load jobs right now.')
                return response.json() as Promise<JobSummary[]>
            })
            .then(setJobs)
            .catch((fetchError: unknown) => {
                if (!controller.signal.aborted) {
                    setError(fetchError instanceof Error ? fetchError.message : 'Unable to load jobs.')
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })

        return () => controller.abort()
    }, [])

    return (
        <main className="landing-page">
            <h1 className="landing">Check out the Latest Jobs</h1>
            {loading && <p className="jobs-message">Loading jobs…</p>}
            {error && <p className="jobs-message" role="alert">{error}</p>}
            {!loading && !error && jobs.length === 0 && <p className="jobs-message">No jobs available yet.</p>}
            <div className="jobs-container">
                {jobs.map((job) => (
                    <JobCard
                        key={job.jobId}
                        name={job.jobName}
                        logo={job.jobLogo ?? ''}
                        experience={formatExperience(job.minExperienceYears, job.maxExperienceYears)}
                    />
                ))}
            </div>
        </main>
    );
}
export default LandingPage;