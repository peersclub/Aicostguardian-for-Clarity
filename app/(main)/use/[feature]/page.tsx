import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTutorial, getAllTutorialSlugs } from '@/lib/tutorials'
import TutorialPage from './TutorialPage'

interface Props {
    params: { feature: string }
}

export async function generateStaticParams() {
    const slugs = getAllTutorialSlugs()
    return slugs.map((feature) => ({ feature }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const tutorial = getTutorial(params.feature)

    if (!tutorial) {
        return { title: 'Tutorial Not Found' }
    }

    return {
        title: `${tutorial.title} - How to Use | AI Cost Guardian`,
        description: tutorial.description,
        openGraph: {
            title: tutorial.title,
            description: tutorial.description,
            type: 'article',
        },
    }
}

export default function Page({ params }: Props) {
    const tutorial = getTutorial(params.feature)

    if (!tutorial) {
        notFound()
    }

    return <TutorialPage tutorial={tutorial} />
}
