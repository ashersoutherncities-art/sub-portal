import { ProjectDetailClient } from '@/components/projects/ProjectDetailClient'

export const metadata = {
  title: 'Project Details | Sub Portal',
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ProjectDetailClient assignmentId={id} />
}
